/* TAB MANAGEMENT */

function createTab(
    url = settings.homepage || GOOGLE_HOME,
    options = {}
) {
    const tab = {
        id: nextId++,
        url: "",
        title: options.incognito ? "New Incognito Tab" : "New Tab",
        isIncognito: options.incognito === true,
        navigation: [],
        index: -1,
        favicon: GLOBE,
        iconStatus: "No site loaded",
        iconToken: 0,
        frame: null,
        article: null
    };

    tabs.push(tab);
    createFrame(tab);

    activeId = tab.id;

    navigate(url, true, tab);

    renderTabs();
    activateTab();

    updateTabCount();

    return tab;
}

function renderTabs() {
    const menu = $("tab-menu");

    menu.innerHTML = "";

    tabs.forEach(tab => {
        const button = document.createElement("button");

        button.type = "button";
        button.setAttribute("role", "tab");
        button.setAttribute("aria-controls", "page-" + tab.id);
        button.setAttribute(
            "aria-selected",
            String(tab.id === activeId)
        );

        button.dataset.tabId = tab.id;

        if (tab.id === activeId) button.classList.add("active");
        if (tab.isIncognito) button.classList.add("private-tab");

        const icon = document.createElement("img");

        icon.className = "tab-icon";
        icon.src = tab.favicon || GLOBE;
        icon.alt = "";

        const title = document.createElement("span");

        title.className = "tab-title";
        title.textContent = tab.title;

        if (tab.isIncognito) {
            const badge = document.createElement("span");

            badge.className = "tab-private-badge";
            badge.textContent = "◉";
            badge.title = "Incognito tab";

            button.append(icon, badge, title);
        } else {
            button.append(icon, title);
        }

        const close = document.createElement("span");

        close.className = "tab-x";
        close.textContent = "×";
        close.title = "Close tab";

        close.onclick = event => {
            event.stopPropagation();
            closeTab(tab.id);
        };

        button.appendChild(close);

        button.onclick = () => {
            activeId = tab.id;
            renderTabs();
            activateTab();
        };

        menu.appendChild(button);
    });

    const add = document.createElement("button");

    add.id = "new-tab";
    add.type = "button";
    add.textContent = "+";
    add.title = "New tab";
    add.onclick = () => createTab();

    menu.appendChild(add);
}

function activateTab() {
    const tab = activeTab();

    if (!tab) return;

    tabs.forEach(item => {
        item.article.hidden = item.id !== activeId;
    });

    $("address").value = tab.url;

    updateAddressIcon(tab);
    refreshBookmarkStar();
    updateIncognitoUI();

    setStatus(
        (tab.isIncognito ? "Incognito: " : "Ready: ") + tab.title
    );

    updateTabCount();
}

function closeTab(id) {
    const index = tabs.findIndex(tab => tab.id === id);

    if (index === -1) return;

    const wasActive = activeId === id;

    tabs[index].iconToken++;
    tabs[index].article.remove();

    tabs.splice(index, 1);

    if (!tabs.length) {
        activeId = null;
        createTab(settings.homepage || GOOGLE_HOME);
        return;
    }

    if (wasActive) {
        const normalTab = tabs.find(tab => !tab.isIncognito);

        activeId = normalTab
            ? normalTab.id
            : tabs[Math.min(index, tabs.length - 1)].id;
    }

    renderTabs();
    activateTab();
}
