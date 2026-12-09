// Web-All — main entry point
// Tab switching and global initialization for the four bundled technologies.

import("./webrtc.js").then(() => console.log("[main] webrtc module loaded"));
import("./webgl.js").then(() => console.log("[main] webgl module loaded"));
import("./webgpu.js").then(() => console.log("[main] webgpu module loaded"));
import("./wasmgc.js").then(() => console.log("[main] wasmgc module loaded"));

const tabs = document.querySelectorAll(".tab");
const panels = document.querySelectorAll(".panel");

function showTab(name) {
  tabs.forEach((t) => t.classList.toggle("active", t.dataset.tab === name));
  panels.forEach((p) => p.classList.toggle("active", p.id === `${name}-panel`));
}

tabs.forEach((tab) => {
  tab.addEventListener("click", () => showTab(tab.dataset.tab));
});

// Show the first tab by default
document.addEventListener("DOMContentLoaded", () => {
  const first = tabs[0];
  if (first) showTab(first.dataset.tab);
});
