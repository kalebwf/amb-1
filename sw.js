// AMB-1 for iPhone: works offline. The cache is named after the build (build.sh fills it in), so a new build
// replaces the old files the next time the app is opened online.
const PREFIX = "amb1-";
const V = PREFIX + "89593dc2db";
const FILES = ["./", "index.html", "worklet.js", "amb.wasm", "manifest.webmanifest", "icon-180.png", "icon-512.png"];
self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(V).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  // other apps on this address share the same storage: only clear our own old builds
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith(PREFIX) && k !== V).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== location.origin) return;
  const key = req.mode === "navigate" ? "index.html" : req;
  // the cached copy first (it is this build's); the network only for what is not cached
  e.respondWith(caches.open(V).then(async (c) => (await c.match(key, { ignoreSearch: true })) || fetch(req)));
});
