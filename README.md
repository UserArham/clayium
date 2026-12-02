# Clayium - An web browser running in a web browser

<img width="1364" height="767" alt="image" src="https://github.com/user-attachments/assets/fbf45e1a-ee21-4ff6-89a9-bb3fbccfc3b4" />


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
- **Clayium flags** - Type `clayium://flags` in the address bar to turn experimental features on or off, then relaunch Clayium to apply them

And so much more!

## Credits

Credits © 2023-2026 Chromium.

Wisp is a protocol by [MercuryWorkshop](https://github.com/MercuryWorkshop). Encrypted connections through the Wisp server are made with [epoxy-tls](https://github.com/MercuryWorkshop/epoxy-tls) 2.1.20-1 (AGPL-3.0, see `wisp/LICENSE.epoxy-tls`), which ships in the `wisp/` folder.

## Version

Version: 112.7.3320.0002
