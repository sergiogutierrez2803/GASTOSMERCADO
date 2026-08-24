/**
 * Control de Mercado — service-worker.js
 * Estrategia: Cache First para assets estáticos,
 * Network First para peticiones de red.
 *
 * Permite que la aplicación funcione sin conexión.
 */

'use strict';

// ── Versión del caché ─────────────────────────────────────
// Incrementa este número cada vez que publiques una nueva versión
// para que el SW limpie el caché anterior automáticamente.
const CACHE_NAME    = 'control-mercado-v1';
const CACHE_VERSION = 'v1.0.0';

// ── Archivos a precargar en el caché ──────────────────────
// Todos los assets críticos para que la app funcione offline.
const ARCHIVOS_A_CACHEAR = [
  './',
  './index.html',
  './styles.css',
  './app.js',
  './manifest.json',
  './icons/icon-192.svg',
  './icons/icon-512.svg'
];

// ============================================================
// EVENTO: install
// Se activa cuando el SW se instala por primera vez.
// Precachea todos los archivos estáticos.
// ============================================================
self.addEventListener('install', (event) => {
  console.log(`[SW] Instalando ${CACHE_NAME}...`);

  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => {
        console.log('[SW] Precacheando archivos...');
        return cache.addAll(ARCHIVOS_A_CACHEAR);
      })
      .then(() => {
        // Activar el nuevo SW inmediatamente sin esperar
        // que se cierren las pestañas abiertas
        return self.skipWaiting();
      })
      .catch(err => {
        console.error('[SW] Error al precargar archivos:', err);
      })
  );
});

// ============================================================
// EVENTO: activate
// Se activa cuando el SW toma control de la página.
// Limpia cachés de versiones anteriores.
// ============================================================
self.addEventListener('activate', (event) => {
  console.log(`[SW] Activando ${CACHE_NAME}...`);

  event.waitUntil(
    caches.keys()
      .then(cachesExistentes => {
        return Promise.all(
          cachesExistentes
            .filter(cache => cache !== CACHE_NAME)
            .map(cacheAntiguo => {
              console.log(`[SW] Eliminando caché antiguo: ${cacheAntiguo}`);
              return caches.delete(cacheAntiguo);
            })
        );
      })
      .then(() => {
        // Tomar control de todas las pestañas sin recargar
        return self.clients.claim();
      })
  );
});

// ============================================================
// EVENTO: fetch
// Intercepta todas las peticiones de red.
// Estrategia: Cache First — sirve desde caché si está disponible,
// de lo contrario hace la petición a la red y guarda la respuesta.
// ============================================================
self.addEventListener('fetch', (event) => {
  // Solo cachear peticiones GET
  if (event.request.method !== 'GET') return;

  // No cachear peticiones de extensiones del navegador
  const url = new URL(event.request.url);
  if (url.protocol === 'chrome-extension:') return;

  event.respondWith(
    caches.match(event.request)
      .then(respuestaEnCache => {
        // ① Si está en caché, devolverlo inmediatamente
        if (respuestaEnCache) {
          // En segundo plano, actualizar el caché con la versión de red
          actualizarCacheEnSegundoPlano(event.request);
          return respuestaEnCache;
        }

        // ② Si no está en caché, buscar en red
        return fetch(event.request.clone())
          .then(respuestaRed => {
            // Solo cachear respuestas válidas
            if (
              !respuestaRed ||
              respuestaRed.status !== 200 ||
              respuestaRed.type === 'opaque'
            ) {
              return respuestaRed;
            }

            // Guardar en caché para la próxima vez
            const respuestaParaCache = respuestaRed.clone();
            caches.open(CACHE_NAME).then(cache => {
              cache.put(event.request, respuestaParaCache);
            });

            return respuestaRed;
          })
          .catch(() => {
            // Si falla la red y no está en caché,
            // devolver la página principal como fallback
            return caches.match('./index.html');
          });
      })
  );
});

// ============================================================
// HELPER: Actualizar caché en segundo plano (Stale-While-Revalidate)
// ============================================================
function actualizarCacheEnSegundoPlano(request) {
  fetch(request.clone())
    .then(respuesta => {
      if (respuesta && respuesta.status === 200) {
        caches.open(CACHE_NAME).then(cache => {
          cache.put(request, respuesta);
        });
      }
    })
    .catch(() => {
      // Silenciar errores de red en segundo plano
    });
}

// ============================================================
// EVENTO: message
// Permite comunicarse con el SW desde la app principal.
// Uso: enviar { action: 'skipWaiting' } para forzar actualización.
// ============================================================
self.addEventListener('message', (event) => {
  if (event.data && event.data.action === 'skipWaiting') {
    self.skipWaiting();
  }
});
