/* Service worker: офлайн-режим для Portable Web Application.
   Стратегии:
   — навигация: network-first, при отсутствии сети — кэш приложения, затем /offline.html
   — /assets/* (хэш-имённые бандлы): cache-first, они неизменяемы
   — /img/* и шрифты: stale-while-revalidate
*/

const VERSION = 'restika-mx1pggyp'
const SHELL = `restika-shell-${VERSION}`
const RUNTIME = `restika-runtime-${VERSION}`
const PRECACHE = ['/', '/offline.html', '/manifest.webmanifest', '/icons/icon.svg', '/icons/icon-192.png', '/icons/icon-512.png']

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(SHELL)
      .then((cache) => cache.addAll(PRECACHE))
      .then(() => self.skipWaiting()),
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((k) => k !== SHELL && k !== RUNTIME).map((k) => caches.delete(k))),
      )
      .then(() => self.clients.claim()),
  )
})

// новая сборка = новый id в sw.js → браузер сам ставит обновление,
// а пользователь видит плашку «Сайт обновился» (useBuildCheck) и перезагрузку
self.addEventListener('message', (event) => {
  if (event.data === 'SKIP_WAITING') self.skipWaiting()
})

function isAsset(url) {
  return url.pathname.startsWith('/assets/')
}
function isMedia(url) {
  return url.pathname.startsWith('/img/') || url.pathname.startsWith('/fonts/')
}

self.addEventListener('fetch', (event) => {
  const { request } = event
  if (request.method !== 'GET') return

  const url = new URL(request.url)
  if (url.origin !== self.location.origin) return

  // навигация
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          const copy = response.clone()
          caches.open(SHELL).then((cache) => cache.put('/', copy))
          return response
        })
        .catch(async () => {
          const cached = await caches.match('/')
          return cached || caches.match('/offline.html')
        }),
    )
    return
  }

  // неизменяемые бандлы
  if (isAsset(url)) {
    event.respondWith(
      caches.match(request).then(
        (cached) =>
          cached ||
          fetch(request).then((response) => {
            const copy = response.clone()
            caches.open(RUNTIME).then((cache) => cache.put(request, copy))
            return response
          }),
      ),
    )
    return
  }

  // картинки, шрифты, манифест — актуально сначала, из кэша при офлайне
  if (isMedia(url) || url.pathname.endsWith('.webmanifest')) {
    event.respondWith(
      caches.match(request).then((cached) => {
        const network = fetch(request)
          .then((response) => {
            const copy = response.clone()
            caches.open(RUNTIME).then((cache) => cache.put(request, copy))
            return response
          })
          .catch(() => cached)
        return cached || network
      }),
    )
  }
})
