
const API = "https://YOUR-BACKEND-DOMAIN";

const address = document.getElementById("address");
const viewer = document.getElementById("viewer");
const status = document.getElementById("status");
const current = document.getElementById("current");
const connection = document.getElementById("connection");

let history = [];
let historyIndex = -1;
let currentURL = "";
let requestId = 0;

async function checkServer() {
    try {
        const response = await fetch(API + "/api/health");
        if (!response.ok) throw new Error();

        const data = await response.json();
        connection.textContent = "● " + data.status.toUpperCase();
    } catch {
        connection.textContent = "● SERVER OFFLINE";
    }
}

function normalizeURL(value) {
    let url = value.trim();

    if (!url) throw new Error("Enter a website.");

    if (!/^https:\/\//i.test(url)) {
        url = "https://" + url;
    }

    const parsed = new URL(url);

    if (parsed.protocol !== "https:") {
        throw new Error("HTTPS required.");
    }

    return parsed.href;
}

async function navigate(addHistory = true) {
    let url;

    try {
        url = normalizeURL(address.value);
    } catch (error) {
        showError(error.message);
        return;
    }

    if (addHistory) {
        history = history.slice(0, historyIndex + 1);
        history.push(url);
        historyIndex++;
    }

    currentURL = url;
    updateButtons();

    await fetchWebsite(url);
}

async function fetchWebsite(url) {
    const id = ++requestId;

    status.textContent = "CONNECTING...";
    current.textContent = url;

    viewer.replaceChildren();

    const loading = document.createElement("h2");
    loading.textContent = "Loading...";
    viewer.appendChild(loading);

    try {
        const response = await fetch(API + "/api/fetch", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({url})
        });

        const data = await response.json();

        if (id !== requestId) return;

        if (!response.ok) {
            throw new Error(data.error || "Request failed.");
        }

        status.textContent = "HTTP " + data.status;

        const result = document.createElement("section");
        result.className = "result";

        const title = document.createElement("h2");
        title.textContent = "Website Response";

        const details = document.createElement("p");
        details.textContent =
            data.content_type + " · " +
            data.size.toLocaleString() + " bytes";

        const output = document.createElement("pre");
        output.textContent = data.content;

        result.append(title, details, output);
        viewer.replaceChildren(result);

        address.value = data.url;
        current.textContent = data.url;

    } catch (error) {
        if (id !== requestId) return;
        showError(error.message);
    }
}

function showError(message) {
    status.textContent = "ERROR";

    const error = document.createElement("div");
    error.className = "error";
    error.textContent = message;

    viewer.replaceChildren(error);
}

function updateButtons() {
    document.getElementById("back").disabled =
        historyIndex <= 0;

    document.getElementById("forward").disabled =
        historyIndex >= history.length - 1;
}

function navigateHistory(direction) {
    const next = historyIndex + direction;

    if (next < 0 || next >= history.length) return;

    historyIndex = next;

    const url = history[historyIndex];
    address.value = url;
    currentURL = url;

    updateButtons();
    fetchWebsite(url);
}

function reloadPage() {
    if (currentURL) fetchWebsite(currentURL);
}

function goHome() {
    requestId++;
    currentURL = "";
    address.value = "";

    status.textContent = "READY";
    current.textContent = "Nova Proxy Home";

    const welcome = document.createElement("section");
    welcome.className = "welcome";

    const title = document.createElement("h1");
    title.textContent = "Welcome to Nova.";

    const description = document.createElement("p");
    description.textContent = "Your server-powered web fetcher.";

    welcome.append(title, description);
    viewer.replaceChildren(welcome);
}

document.getElementById("go").addEventListener("click", () => navigate());

document.getElementById("back").addEventListener("click", () => {
    navigateHistory(-1);
});

document.getElementById("forward").addEventListener("click", () => {
    navigateHistory(1);
});

document.getElementById("reload").addEventListener("click", reloadPage);
document.getElementById("home").addEventListener("click", goHome);

address.addEventListener("keydown", event => {
    if (event.key === "Enter") navigate();
});

checkServer();
