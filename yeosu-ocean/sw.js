/* 처음 열 때 파일을 모두 저장한다. 인터넷이 되면 새 파일을, 안 되거나 3초 넘게 걸리면 저장한 파일을 쓴다. */
const NAME = "yeosu-ocean-1";
const FILES = ["./", "index.html", "manifest.webmanifest", "lib/aframe-v1.7.1.min.js", "lib/Pretendard-Bold.subset.woff2", "js/engine.js?v=1", "js/models.js?v=1", "js/items.js?v=1", "js/game.js?v=1", "icons/icon-192.png", "icons/icon-512.png"];
self.addEventListener("install", e => e.waitUntil(caches.open(NAME).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith("yeosu-ocean-") && n !== NAME).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url); if (e.request.method !== "GET" || u.origin !== location.origin || !u.href.startsWith(self.registration.scope)) return;
  e.respondWith((async () => {
    const c = await caches.open(NAME), old = await c.match(e.request, { ignoreSearch: e.request.mode === "navigate" });
    const net = fetch(e.request).then(r => { if (r.ok) c.put(e.request.mode === "navigate" ? "./" : e.request, r.clone()); return r; });
    if (!old) return net;
    e.waitUntil(net.catch(() => 0));
    return Promise.race([net.catch(() => old), new Promise(r => setTimeout(() => r(old), 3000))]).then(r => r.ok ? r : old);
  })());
});
