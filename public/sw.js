const CACHE_NAME = "hustler-tools-v5";

self.addEventListener("install", () => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET" || event.request.mode !== "navigate") return;

  event.respondWith(
    fetch(event.request).catch(
      () =>
        new Response(
          "<!doctype html><html><head><meta name='viewport' content='width=device-width,initial-scale=1'><title>Hustler Tools</title></head><body style='font-family:sans-serif;padding:32px;text-align:center'><h2>Connection Lost</h2><p>Please check your network and tap Retry.</p><button onclick='location.reload()' style='padding:12px 24px;background:#059669;color:#fff;border:0;border-radius:10px;font-weight:bold'>Retry</button></body></html>",
          { status: 503, headers: { "Content-Type": "text/html; charset=utf-8" } }
        )
    )
  );
});