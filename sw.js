/* ============================================================= */
/* Amigo Invisible Live · sw.js (Service Worker)                */
/* Da soporte offline e instalabilidad a la PWA.                */
/* ============================================================= */

// Cambia este número cuando modifiques archivos para forzar
// que los usuarios reciban la nueva versión.
const CACHE_VERSION = "amigo-invisible-v6";

// Recursos propios de la app (rutas relativas → funcionan en subcarpeta)
const APP_ASSETS = [
  "./",
  "./index.html",
  "./styles.css",
  "./app.js",
  "./manifest.json",
  "./icon-192.png",
  "./icon-512.png",
  "./icon-192-maskable.png",
  "./icon-512-maskable.png",
  "./apple-touch-icon.png",
];

// Recursos externos opcionales (fuentes). Si fallan, NO rompen la instalación.
const CDN_ASSETS = [
  "https://fonts.googleapis.com/css2?family=Mountains+of+Christmas:wght@700&family=Nunito:wght@400;600;800&display=swap",
];

/* ------------------------------------------------------------- */
/* 1. Instalación: precargamos la caché                         */
/* ------------------------------------------------------------- */
self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE_VERSION);

      // Cacheamos primero los archivos propios (críticos)
      await cache.addAll(APP_ASSETS);

      // Las fuentes externas se intentan sin bloquear la instalación
      await Promise.all(
        CDN_ASSETS.map((url) =>
          cache.add(url).catch(() => {
            /* Ignoramos fallos externos para no bloquear la instalación */
          })
        )
      );

      // Activamos el nuevo service worker de inmediato
      await self.skipWaiting();
    })()
  );
});

/* ------------------------------------------------------------- */
/* 2. Activación: limpiamos cachés antiguas                     */
/* ------------------------------------------------------------- */
self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(
        keys
          .filter((key) => key !== CACHE_VERSION)
          .map((key) => caches.delete(key))
      );
      // Tomamos el control de las pestañas abiertas sin recargar
      await self.clients.claim();
    })()
  );
});

/* ------------------------------------------------------------- */
/* 3. Fetch: estrategia de respuesta                             */
/* ------------------------------------------------------------- */
self.addEventListener("fetch", (event) => {
  const { request } = event;

  // Solo gestionamos peticiones GET (las demás van a la red)
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  const isSameOrigin = url.origin === self.location.origin;
  const cacheKey = isSameOrigin ? `${url.origin}${url.pathname}` : request;

  event.respondWith(
    (async () => {
      const cache = await caches.open(CACHE_VERSION);

      // 1) Cache-first: si está en caché, servimos al instante
      const cached = await cache.match(cacheKey);
      if (cached) {
        // Actualizamos en segundo plano (stale-while-revalidate) para
        // los archivos propios usando event.waitUntil para no cortarlo.
        if (isSameOrigin) {
          event.waitUntil(
            fetch(request)
              .then((resp) => {
                if (resp && resp.ok) {
                  return cache.put(cacheKey, resp.clone());
                }
              })
              .catch(() => {})
          );
        }
        return cached;
      }

      // 2) Si no está en caché, vamos a la red
      try {
        const networkResp = await fetch(request);

        // Guardamos una copia de respuestas válidas (mismo origen o CORS)
        if (
          networkResp &&
          networkResp.ok &&
          (networkResp.type === "basic" || networkResp.type === "cors")
        ) {
          event.waitUntil(cache.put(cacheKey, networkResp.clone()));
        }
        return networkResp;
      } catch (err) {
        // 3) Sin red y sin caché: para navegaciones, servimos el index
        if (request.mode === "navigate") {
          const fallback = await cache.match("./index.html");
          if (fallback) return fallback;
        }
        // Si es una imagen, devolvemos un icono cacheado como último recurso
        if (request.destination === "image") {
          const icon = await cache.match("./icon-192.png");
          if (icon) return icon;
        }
        // Sin solución: propagamos el error
        throw err;
      }
    })()
  );
});
