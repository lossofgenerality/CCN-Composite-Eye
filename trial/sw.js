// CCN Composite Eye has moved one folder up, where its own service worker serves it. This one takes the place of the former and withdraws itself.
// It keeps nothing and removes no photograph: photographs wait in the browser's store "ccn-handoff", which it does not touch.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => { e.waitUntil(self.registration.unregister()); });
