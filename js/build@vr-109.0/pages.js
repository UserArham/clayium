/* PAGE TITLE */

function fallbackTitle(url) {
    try {
        const host = new URL(url).hostname.toLowerCase();

        const names = {
            "google.com": "Google",
            "www.google.com": "Google",
            "youtube.com": "YouTube",
            "www.youtube.com": "YouTube",
            "github.com": "GitHub",
            "www.github.com": "GitHub",
            "wikipedia.org": "Wikipedia",
            "www.wikipedia.org": "Wikipedia",
            "scratch.mit.edu": "Scratch"
        };

        return names[host] || host.replace(/^www\./, "");
    } catch {
        return "New Tab";
    }
}

function updatePageTitle(tab) {
    let title = "";

    try {
        title = tab.frame.contentDocument.title.trim();
    } catch {
        // Cross-origin iframe security prevents reading the full title.
    }

    tab.title = title || fallbackTitle(tab.url);

    renderTabs();

    if (activeId === tab.id) {
        setStatus(
            (tab.isIncognito ? "Incognito: " : "Loaded: ") + tab.title
        );

        refreshBookmarkStar();
        updateIncognitoUI();
    }
}
