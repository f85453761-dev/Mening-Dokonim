// Service worker — saytni telefonda ilova kabi ishlatish va internetsiz ochish uchun.
// Qoidalar:
//   • sahifalar (HTML)       — avval internetdan, bo'lmasa keshdan (yangilanishlar darhol keladi)
//   • /assets/ (JS, CSS)     — avval keshdan (fayl nomida xesh bor, o'zgarmaydi)
//   • mahsulotlar va rasmlar — keshdan darhol, orqada internetdan yangilanadi
//   • /api/ (buyurtma)       — hech qachon keshlanmaydi

const VERSION = 'v1'
const STATIC = `static-${VERSION}`
const DATA = `data-${VERSION}`
const IMAGES = `images-${VERSION}`
const MAX_IMAGES = 250

const PRECACHE = ['/', '/manifest.webmanifest', '/icon-192.png', '/icon-512.png', '/favicon.svg']

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(STATIC).then((c) => c.addAll(PRECACHE)).then(() => self.skipWaiting()))
})

self.addEventListener('activate', (event) => {
  const keep = [STATIC, DATA, IMAGES]
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => !keep.includes(k)).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  )
})

// Rasm keshi juda kattalashib ketmasligi uchun eng eskilarini o'chiramiz
async function trim(cacheName, max) {
  const cache = await caches.open(cacheName)
  const keys = await cache.keys()
  for (let i = 0; i < keys.length - max; i++) await cache.delete(keys[i])
}

async function networkFirstPage(request) {
  const cache = await caches.open(STATIC)
  try {
    const res = await fetch(request)
    if (res.ok) cache.put('/', res.clone())
    return res
  } catch {
    return (await cache.match('/')) || Response.error()
  }
}

async function cacheFirst(request) {
  const cache = await caches.open(STATIC)
  const hit = await cache.match(request)
  if (hit) return hit
  const res = await fetch(request)
  if (res.ok) cache.put(request, res.clone())
  return res
}

async function staleWhileRevalidate(request, cacheName, fetchRequest = request) {
  const cache = await caches.open(cacheName)
  const hit = await cache.match(request.url)
  const update = fetch(fetchRequest)
    .then((res) => {
      if (res.ok) {
        cache.put(request.url, res.clone())
        if (cacheName === IMAGES) trim(IMAGES, MAX_IMAGES)
      }
      return res
    })
    .catch(() => hit || Response.error())
  return hit || update
}

self.addEventListener('fetch', (event) => {
  const { request } = event
  if (request.method !== 'GET') return
  const url = new URL(request.url)

  if (url.origin === self.location.origin) {
    if (url.pathname.startsWith('/api/')) return
    if (request.mode === 'navigate') return event.respondWith(networkFirstPage(request))
    if (url.pathname.startsWith('/assets/')) return event.respondWith(cacheFirst(request))
    return
  }

  if (url.hostname === 'dummyjson.com') return event.respondWith(staleWhileRevalidate(request, DATA))
  if (url.hostname === 'cdn.dummyjson.com') {
    // <img> so'rovini CORS bilan qayta yuboramiz — shunda keshda ortiqcha joy egallamaydi
    return event.respondWith(staleWhileRevalidate(request, IMAGES, new Request(request.url, { mode: 'cors' })))
  }
})
