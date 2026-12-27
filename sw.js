const CACHE = "hub-v1.12";
const BESTANDEN = ["./", "index.html", "style.css?v=13", "app.js?v=13", "manifest.json", "icon-192.png?v=1", "icon-512.png?v=1"];
self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(BESTANDEN)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((sleutels) => Promise.all(sleutels.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  const url = new URL(e.request.url);
  // Alleen de hub zelf cachen, niet de andere apps
  if (url.origin !== location.origin) return;
  const basis = new URL(self.registration.scope).pathname;
  if (!BESTANDEN.some((b) => url.pathname === basis + b.replace("./", "").split("?")[0])) return;
  e.respondWith(
    fetch(e.request)
      .then((antwoord) => {
        const kopie = antwoord.clone();
        caches.open(CACHE).then((c) => c.put(e.request, kopie));
        return antwoord;
      })
      .catch(() => caches.match(e.request))
  );
});
