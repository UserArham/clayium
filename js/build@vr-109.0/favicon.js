
function isGitHub(url) {
    try {
        const host = new URL(url).hostname.toLowerCase();

        return host === "github.com" ||
            host.endsWith(".github.com");
    } catch {
        return false;
    }
}

function fallbackFavicon(url) {
    try {
        return "https://www.google.com/s2/favicons?domain_url="
            + encodeURIComponent(new URL(url).origin)
            + "&sz=64";
    } catch {
        return GLOBE;
    }
}

function iconForURL(url) {
    if (isGitHub(url)) return GITHUB_ICON;

    try {
        const origin = new URL(url).origin;
        const cached = iconCache.get(origin);

        return cached?.url || fallbackFavicon(url);
    } catch {
        return GLOBE;
    }
}

function probeImage(url, timeout = 2200) {
    return new Promise(resolve => {
        const img = new Image();

        let finished = false;

        const timer = setTimeout(() => finish(null), timeout);

        function finish(value) {
            if (finished) return;

            finished = true;
            clearTimeout(timer);
            resolve(value);
        }

        img.onload = () => finish(
            img.naturalWidth > 0 ? url : null
        );

        img.onerror = () => finish(null);

        img.src = url;
    });
}

function updateAddressIcon(tab) {
    if (activeId !== tab.id) return;

    $("site-icon").src = tab.favicon || GLOBE;
    $("site-icon").title = tab.iconStatus || "Site icon detector";
}

function updateTabIcon(tab) {
    const image = document.querySelector(
        `[data-tab-id="${tab.id}"] .tab-icon`
    );

    if (image) image.src = tab.favicon || GLOBE;
}

async function detectSiteIcon(tab, url) {
    const token = ++tab.iconToken;

    if (isGitHub(url)) {
        tab.favicon = GITHUB_ICON;
        tab.iconStatus = "Custom GitHub ICO";
        updateAddressIcon(tab);
        updateTabIcon(tab);
        return;
    }

    let origin;

    try {
        origin = new URL(url).origin;
    } catch {
        return;
    }

    if (iconCache.has(origin)) {
        const cached = iconCache.get(origin);

        tab.favicon = cached.url || GLOBE;
        tab.iconStatus = cached.status;

        updateAddressIcon(tab);
        updateTabIcon(tab);
        return;
    }

    tab.favicon = GLOBE;
    tab.iconStatus = "Detecting website ICO...";

    updateAddressIcon(tab);
    updateTabIcon(tab);

    const candidates = [
        origin + "/favicon.ico",
        origin + "/favicon.png",
        origin + "/favicon.svg",
        origin + "/apple-touch-icon.png"
    ];

    const results = await Promise.all(
        candidates.map(url => probeImage(url))
    );

    if (tab.iconToken !== token) return;

    const found = results.find(Boolean);

    if (found) {
        tab.favicon = found;
        tab.iconStatus = "Site icon detected";

        iconCache.set(origin, {
            url: found,
            status: "Site icon detected"
        });
    } else {
        const service = await probeImage(fallbackFavicon(url));

        if (tab.iconToken !== token) return;

        tab.favicon = service || GLOBE;

        tab.iconStatus = service
            ? "Favicon service fallback"
            : "No site icon found";

        iconCache.set(origin, {
            url: service,
            status: tab.iconStatus
        });
    }

    updateAddressIcon(tab);
    updateTabIcon(tab);
}
