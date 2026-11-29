$("minimize").onclick = () => {
    $("browser").hidden = true;
    $("minimized").hidden = false;
};

$("minimized").onclick = () => {
    $("browser").hidden = false;
    $("minimized").hidden = true;
};

$("maximize").onclick = async () => {
    try {
        if (!document.fullscreenElement) {
            await document.documentElement.requestFullscreen();
        } else {
            await document.exitFullscreen();
        }
    } catch {
        setStatus("Fullscreen is unavailable.");
    }
};

$("close-app").onclick = () => {
    clearIncognitoTabs();

    $("browser").hidden = true;
    $("minimized").hidden = true;
    $("closed-screen").hidden = false;
};

$("reopen-browser").onclick = () => {
    $("closed-screen").hidden = true;
    $("browser").hidden = false;

    if (!tabs.length) {
        createTab(settings.homepage || GOOGLE_HOME);
    }
};

/* KEYBOARD SHORTCUTS */

document.addEventListener("keydown", event => {
    if (event.ctrlKey && event.key.toLowerCase() === "t") {
        event.preventDefault();
        createTab();
    }

    if (
        event.ctrlKey &&
        event.shiftKey &&
        event.key.toLowerCase() === "n"
    ) {
        event.preventDefault();
        createIncognitoTab();
    }

    if (event.ctrlKey && event.key.toLowerCase() === "w") {
        event.preventDefault();

        const tab = activeTab();
        if (tab) closeTab(tab.id);
    }

    if (event.ctrlKey && event.key.toLowerCase() === "l") {
        event.preventDefault();
        $("address").focus();
        $("address").select();
    }

    if (event.ctrlKey && event.key.toLowerCase() === "r") {
        event.preventDefault();
        reloadPage();
    }

    if (event.altKey && event.key === "ArrowLeft") {
        event.preventDefault();
        moveHistory(-1);
    }

    if (event.altKey && event.key === "ArrowRight") {
        event.preventDefault();
        moveHistory(1);
    }

    if (event.ctrlKey && event.key === "Tab") {
        event.preventDefault();

        if (tabs.length > 1) {
            const index = tabs.findIndex(tab => tab.id === activeId);
            activeId = tabs[(index + 1) % tabs.length].id;

            renderTabs();
            activateTab();
        }
    }

    if (event.key === "Escape") {
        closePanel();
        closeModal();
    }
});
