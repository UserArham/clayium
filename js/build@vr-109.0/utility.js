let tabs = [];
let activeId = null;
let nextId = 1;

let historyData = load("clayium_history", []);
let bookmarks = load("clayium_bookmarks", []);
let downloads = load("clayium_downloads", []);

let settings = {
    engine: "Google",
    homepage: GOOGLE_HOME,
    autoVPN: false,
    ...load("clayium_settings", {})
};
