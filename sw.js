// CCN Composite Eye · service worker: keeps the app itself available offline.
// © Computational Classnotes · CC BY-NC-SA 4.0
// Only the app's own files are cached, the camera and the code reader among them. Photos and readings
// are never kept here: they go to and come from CCN's website.
const BUILD = "2026.12.27-1656";
const CACHE = "ccn-composite-eye-" + BUILD, OURS = ["ccn-composite-eye-", "ccn-ceye-trial-"];      // the second: what the page kept at its former address
const SHELL = [
  "./", "index.html", "manifest.webmanifest",
  ...["camera/ccn-camera.js", "camera/ccn-camera.css", "camera/ccn-codes.js", "camera/ccn-progress.js", "camera/ccn-reader.js", "camera/ccn-pass-key.js", "camera/ccn-sign-in.js"].map((f) => f + "?b=" + BUILD),   // with the build, so a new page never meets an old camera
  "vendor/zxing-reader-3.1.9.js", "vendor/zxing-reader-3.1.9.wasm", "vendor/jsQR-1.4.0.min.js",
  "fonts/ibm-plex-sans-latin-400-normal.woff2", "fonts/ibm-plex-sans-latin-500-normal.woff2",
  "fonts/ibm-plex-sans-latin-600-normal.woff2", "fonts/bricolage-grotesque-latin-700-normal.woff2",
  "icons/icon.svg", "icons/icon-small.svg", "icons/icon-192.png", "icons/icon-512.png", "icons/apple-touch-icon.png", "icons/favicon-32.png",
];
self.addEventListener("install", (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => OURS.some((o) => k.startsWith(o)) && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== self.location.origin) return;
  if (url.search.includes("u=")) return;                       // the page's own check for a newer version
  if (e.request.mode === "navigate") { e.respondWith(fetch(e.request).catch(() => url.pathname.endsWith("/trial/") ? Response.redirect("./") : caches.match("index.html"))); return; }
  e.respondWith(caches.match(e.request).then((hit) => hit || fetch(e.request).then((res) => {
    if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy)); }
    return res;
  })));
});
