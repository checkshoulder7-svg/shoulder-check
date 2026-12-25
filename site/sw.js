const C = 'corner-lot-c122ea040faa', F = ['./', 'manifest.webmanifest', 'icon-192.png', 'icon-180.png']
addEventListener('install', e => e.waitUntil(caches.open(C).then(c => Promise.all(F.map(f => fetch(new Request(f, { cache: 'reload' })).then(r => { if (!r.ok) throw 0; return c.put(f, r) })))).then(() => skipWaiting())))
addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('corner-lot-') && x !== C).map(x => caches.delete(x)))).then(() => clients.claim())))
addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin || /\.(apk|json)$/.test(u.pathname)) return
  e.respondWith((async () => { const c = await caches.open(C); if (e.request.mode === 'navigate') return (await c.match('./')) || fetch(e.request); return (await c.match(e.request, { ignoreSearch: true })) || fetch(e.request) })())
})
// notifications: show it, and when it is tapped go to that game, in the window that's already open if there is one
addEventListener('push', e => { let m = {}; try { m = e.data.json() } catch {} e.waitUntil(registration.showNotification(m.t || 'It\u2019s your turn', { body: m.b || '', icon: 'icon-192.png', tag: m.c || 'game', renotify: true, vibrate: [60, 60, 60], data: { c: m.c } })) })
addEventListener('notificationclick', e => {
  e.notification.close(); const c = (e.notification.data || {}).c
  e.waitUntil(clients.matchAll({ type: 'window', includeUncontrolled: true }).then(L => { const w = L[0]; if (w) { w.postMessage({ open: c }); return w.focus() } return clients.openWindow(c ? './?g=' + c : './') }))
})
