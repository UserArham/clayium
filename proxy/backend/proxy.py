
import socket
import ipaddress
from urllib.parse import urlparse

import requests
from flask import Flask, jsonify, request
from flask_cors import CORS

app = Flask(__name__)
CORS(app, resources={r"/api/*": {"origins": "*"}})

MAX_BYTES = 2 * 1024 * 1024
TIMEOUT = 12


def validate_url(url):
    if not isinstance(url, str) or len(url) > 2048:
        raise ValueError("Invalid URL")

    parsed = urlparse(url)

    if parsed.scheme != "https":
        raise ValueError("HTTPS required")

    if not parsed.hostname:
        raise ValueError("Missing hostname")

    if parsed.username or parsed.password:
        raise ValueError("URL credentials are prohibited")

    if parsed.port not in (None, 443):
        raise ValueError("Custom ports are prohibited")

    hostname = parsed.hostname.lower().rstrip(".")

    if hostname == "localhost" or hostname.endswith(
        (".localhost", ".local")
    ):
        raise ValueError("Local domains are blocked")

    try:
        addresses = socket.getaddrinfo(
            hostname, 443, type=socket.SOCK_STREAM
        )
    except socket.gaierror:
        raise ValueError("DNS resolution failed")

    if not addresses:
        raise ValueError("No addresses found")

    for address in addresses:
        ip = ipaddress.ip_address(address[4][0])

        if not ip.is_global:
            raise ValueError("Private IP addresses are blocked")

    return url


@app.route("/api/health")
def health():
    return jsonify({
        "status": "online",
        "name": "Nova Proxy",
        "version": "2.0"
    })


@app.route("/api/fetch", methods=["POST"])
def fetch():
    data = request.get_json(silent=True) or {}

    try:
        url = validate_url(data.get("url", ""))

        # Revalidate redirects rather than following them automatically.
        with requests.Session() as session:
            session.trust_env = False

            response = session.get(
                url,
                timeout=TIMEOUT,
                allow_redirects=False,
                stream=True,
                headers={
                    "User-Agent": "NovaProxy/2.0",
                    "Accept": "text/html,text/plain,application/json"
                }
            )

            if 300 <= response.status_code < 400:
                response.close()
                return jsonify({
                    "error": "Redirects are disabled."
                }), 400

            response.raise_for_status()

            content_type = response.headers.get(
                "Content-Type", ""
            ).split(";")[0].lower()

            allowed = {
                "text/html",
                "text/plain",
                "application/json",
                "application/xml",
                "text/xml"
            }

            if content_type not in allowed:
                response.close()
                return jsonify({
                    "error": "Unsupported content type."
                }), 415

            chunks = []
            total = 0

            for chunk in response.iter_content(16384):
                if not chunk:
                    continue

                total += len(chunk)

                if total > MAX_BYTES:
                    response.close()
                    return jsonify({
                        "error": "Response too large."
                    }), 413

                chunks.append(chunk)

            content = b"".join(chunks).decode(
                response.encoding or "utf-8",
                errors="replace"
            )

            status = response.status_code
            response.close()

        return jsonify({
            "url": url,
            "status": status,
            "content_type": content_type,
            "size": total,
            "content": content
        })

    except ValueError as error:
        return jsonify({"error": str(error)}), 400

    except requests.RequestException:
        return jsonify({
            "error": "Unable to reach website."
        }), 502

    except Exception:
        app.logger.exception("Proxy error")
        return jsonify({
            "error": "Internal server error."
        }), 500


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=8080)
