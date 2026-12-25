// CCN page frame: keeps a page's own files on the device, so that it opens without a connection.
// © Computational Classnotes · All rights reserved. No copying or cloning without written permission.
// The page's sw.js, written by frame/ccn_frame.py, sets BUILD, STORE and SHELL and then loads this file. Photographs, readings,
// sign-ins and every answer from another address are never kept here.
const CACHE = STORE + BUILD, HOME = new URL("./", self.location).href;
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => Promise.all(SHELL.map(u => fetch(new Request(u, {cache:"reload"})).then(r => { if(!r.ok) throw new Error(u+" "+r.status); return c.put(u, r); })))).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith(STORE) && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  const q = e.request; if(q.method !== "GET" || !q.url.startsWith(HOME) || q.cache === "no-store" || q.cache === "reload") return;
  if(q.mode === "navigate"){ e.respondWith(fetch(q).catch(() => caches.open(CACHE).then(c => c.match("index.html")))); return; }
  e.respondWith(caches.open(CACHE).then(c => c.match(q)).then(hit => hit || fetch(q)));      // a page's scripts are asked for with its build, so a new page never meets an old part
});
