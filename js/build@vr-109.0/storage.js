/* STORAGE */

function load(key, fallback) {
    try {
        const value = localStorage.getItem(key);
        return value === null ? fallback : JSON.parse(value);
    } catch {
        return fallback;
    }
}

function save(key, value) {
    try {
        localStorage.setItem(key, JSON.stringify(value));
        return true;
    } catch {
        setStatus("Storage unavailable or full.");
        return false;
    }
}

function esc(value) {
    return String(value ?? "").replace(/[&<>"']/g, c => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[c]);
}

function setStatus(message) {
    $("status-left").textContent = message;
}

function updateTabCount() {
    $("status-tabs").textContent =
        tabs.length + (tabs.length === 1 ? " tab" : " tabs");
}

function activeTab() {
    return tabs.find(tab => tab.id === activeId);
}

function validWebURL(value) {
    try {
        const url = new URL(value);
        return ["http:", "https:"].includes(url.protocol)
            ? url.href : null;
    } catch {
        return null;
    }
}
