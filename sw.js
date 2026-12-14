// Offline cache for the Agadir web app. Bump VERSION when any file changes.
const VERSION = "agadir-v4";
const FILES = ["./", "index.html", "style.css", "data.js", "app.js", "manifest.json", "icon-180.png", "icon-192.png", "icon-512.png", "namaz-agadir.ics"];

self.addEventListener("install", (e) => {
  // cache: "reload" skips the browser HTTP cache, so a new VERSION always stores fresh files.
  e.waitUntil(caches.open(VERSION)
    .then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: "reload" }))))
    .then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

// Cache first, then network; new versions are picked up when VERSION changes.
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then((hit) => hit || fetch(e.request)));
});
