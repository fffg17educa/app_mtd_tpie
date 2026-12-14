/* ============================================================================
 * Service Worker · Asistente MTD y CIE CLM (PWA con rutas relativas ./)
 * Actualización limpia al publicar nuevas versiones v0.1.0-alpha.x en GitHub
 * ========================================================================== */

const CACHE_VERSION = "v0.1.0-alpha.7";
const CACHE_PREFIX = "mtd-clm-cache-";
const CACHE_NAME = CACHE_PREFIX + CACHE_VERSION;

const CORE_ASSETS = [
  "./",
  "./index.html",
  "./styles.css",
  "./rebt_data.js",
  "./unifilar.js",
  "./app.js",
  "./manifest.webmanifest",
  "./icons/icon.svg",
  "./icons/icon-192.png",
  "./icons/icon-192-maskable.png",
  "./icons/icon-512.png",
  "./icons/icon-512-maskable.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return Promise.all(
        CORE_ASSETS.map((url) =>
          cache.add(new Request(url, { cache: "reload" })).catch(() => null)
        )
      );
    })
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key.startsWith(CACHE_PREFIX) && key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      )
    ).then(() => self.clients.claim())
  );
});

self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "SKIP_WAITING") {
    self.skipWaiting();
  }
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  const isDocumentOrCode =
    request.mode === "navigate" ||
    url.pathname.endsWith("/") ||
    /\.(html|js|css|webmanifest)$/i.test(url.pathname);

  if (isDocumentOrCode) {
    // Network-First: siempre entrega la última versión publicada en GitHub si hay red
    event.respondWith(
      fetch(request, { cache: "no-cache" })
        .then((response) => {
          if (response && response.ok) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(() =>
          caches.match(request).then((cached) => {
            if (cached) return cached;
            if (request.mode === "navigate") return caches.match("./index.html");
            return new Response("Sin conexión", { status: 503, statusText: "Offline" });
          })
        )
    );
    return;
  }

  // Cache-First con actualización en segundo plano para iconos y estáticos gráficos
  event.respondWith(
    caches.match(request).then((cached) => {
      const networkFetch = fetch(request)
        .then((response) => {
          if (response && response.ok) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(() => cached);

      return cached || networkFetch;
    })
  );
});
