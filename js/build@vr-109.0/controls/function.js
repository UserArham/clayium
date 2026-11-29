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
