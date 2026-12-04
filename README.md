# Clayium - An web browser running in a web browser

<img width="1364" height="767" alt="image" src="https://github.com/user-attachments/assets/82395e62-2aa0-4be7-909b-73207f472027" />
<img width="1364" height="767" alt="image" src="https://github.com/UserArham/clayium/blob/main/photos/Screenshot%202026-12-04%20at%2012.52.21.png" />


---


An **web UI** inspired by Windows 7's last Chrome software update **Chrome 109** and inspired with Frutiger Aero from **Windows Vista**, **Windows Server 2008**, and **Windows 7**.

## Inspirations

Clayium inspires multiple products, including:

- **Chromium** - an open-source web browser project
- **Chrome** - an web browser owned by Google and is built using Chromium
- **Windows Vista** - the first operating system by Microsoft to have Aero
- **Windows 7** - an refined, stable look of Windows Vista
- **Windows Server 2008** - Windows Vista for workstation servers

---

## Features

- **Incognito Windows** - Includes Incognito mode for browsing privately
- **Windows Aero** - Uses Windows Aero using the 7.css framework
- **Tabbed browsing** - Includes tabs for tabbed browsing
- **Wisp URL support** - Websites are loaded through a Wisp server and shown inside Clayium, so websites that refuse to be embedded still work. It is enabled by default and set to `wss://anura.pro`; the server can be changed and tested under Settings → Network, and `clayium://wisp` shows a step-by-step report of the Wisp connection
- **Clayium flags** - Type `clayium://flags` in the address bar to turn experiments on or off on a Windows XP-style page: startup, tabs, privacy, appearance and the desktop joke (16 experiments, each one wired to real behaviour), then relaunch Clayium to apply them
- **Windows 7 desktop joke** - Minimizing or closing Clayium shows a Windows 7 desktop whose Start menu has no programs in it; Clayium opens again from the taskbar, the Start menu or its desktop icon. Can be turned off in `clayium://flags`

And so much more!

## Credits

Credits © 2024-2026 Clayium. Chromium and epoxy-tls retain their respective upstream copyrights.

Wisp is a protocol by [MercuryWorkshop](https://github.com/MercuryWorkshop). Encrypted connections through the Wisp server are made with [epoxy-tls](https://github.com/MercuryWorkshop/epoxy-tls) 2.1.20-1 (AGPL-3.0, see `wisp/LICENSE.epoxy-tls`), which ships in the `wisp/` folder.

## Version

Version: 125.14.1423.1022


## HTTP/2 proxy backend

The separate `proxy/` app is a server-side HTTPS fetcher. Its Python backend uses
`httpx[http2]` with HTTP/2 enabled and **requires the destination to negotiate
HTTP/2**; destinations that only support HTTP/1.1 are rejected instead of silently
downgrading. Redirect targets are revalidated, response bodies are size-limited,
and only public HTTPS destinations on port 443 are accepted.

Install dependencies from `proxy/backend/requirements.txt` and run the backend
with a WSGI server such as:

```sh
gunicorn --chdir proxy/backend --bind 0.0.0.0:8080 proxy:app
```

The frontend can use a separately hosted backend by opening it with
`?api=https://your-backend.example`. Configure HTTPS and CORS at the deployment
edge. HTTP/2 for inbound browser-to-backend traffic must be enabled by the
TLS-terminating reverse proxy; the Python app enforces HTTP/2 on outbound
backend-to-destination requests.

The browser's Wisp transport is separate from this fetcher. Clayium uses the
bundled `wisp/epoxy-bundled.js` client for Wisp/TLS requests and retries one
transient HTTP/2 stream/protocol failure with a fresh Wisp connection.
