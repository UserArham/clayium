/* Clayium Scramjet 3 service-worker entry point.
   Keep this file classic: Scramjet's generated controller bundle is loaded
   with importScripts and installs its own lifecycle handlers. */
importScripts("./public/scramjet/controller.sw.js");

const scramjetController = self.$scramjetController;
if (
    !scramjetController
    || typeof scramjetController.shouldRoute !== "function"
    || typeof scramjetController.route !== "function"
) {
    throw new Error("Scramjet 3 service-worker runtime failed to initialize.");
}

self.addEventListener("fetch", (event) => {
    if (scramjetController.shouldRoute(event)) {
        event.respondWith(scramjetController.route(event));
    }
});
