const V = "folha-v2";
const SHELL = ["./", "index.html", "css/style.css", "js/app.js", "manifest.webmanifest",
  "icons/icon.svg", "icons/icon-180.png", "icons/icon-192.png", "icons/icon-512.png", "icons/icon-maskable-512.png"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(V).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

// Responde logo com a cache e atualiza em segundo plano (stale-while-revalidate).
const swr = r => caches.match(r, { ignoreSearch: true }).then(hit => {
  const net = fetch(r).then(res => {
    if (res.ok || res.type === "opaque") { const copy = res.clone(); caches.open(V).then(c => c.put(r, copy)); }
    return res;
  }).catch(() => hit || (r.mode === "navigate" ? caches.match("index.html") : Response.error()));
  return hit || net;
});

self.addEventListener("fetch", e => {
  const r = e.request;
  if (r.method !== "GET") return;
  const u = new URL(r.url);
  if (u.origin === location.origin || /(^|\.)(googleapis|gstatic)\.com$/.test(u.hostname)) e.respondWith(swr(r));
});
