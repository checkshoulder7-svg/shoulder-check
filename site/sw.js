const C = 'corner-lot-6db9fc39ce4d', F = ['./', 'manifest.webmanifest', 'icon-192.png', 'icon-180.png']
addEventListener('install', e => e.waitUntil(caches.open(C).then(c => Promise.all(F.map(f => fetch(new Request(f, { cache: 'reload' })).then(r => { if (!r.ok) throw 0; return c.put(f, r) })))).then(() => skipWaiting())))
addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('corner-lot-') && x !== C).map(x => caches.delete(x)))).then(() => clients.claim())))
addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin || /\.(apk|json)$/.test(u.pathname)) return
  e.respondWith((async () => { const c = await caches.open(C); if (e.request.mode === 'navigate') return (await c.match('./')) || fetch(e.request); return (await c.match(e.request, { ignoreSearch: true })) || fetch(e.request) })())
})
