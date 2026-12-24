/* Keeps a full copy of Shoulder Check on the phone, so it opens without internet. When a new version is posted, this file
   changes, the browser notices, and the new copy is fetched in the background. Progress is stored separately and never touched. */
const V = '1ac1084bb747', C = 'shoulder-check-' + V, HOME = new URL('./', self.location).href, REST = ["manifest.webmanifest", "icons/icon-192.png", "icons/apple-180.png"];
self.addEventListener('install', e => e.waitUntil((async () => {
  const c = await caches.open(C), r = await fetch(HOME + '?v=' + V, { cache: 'no-store' }), t = await r.text();
  if (!r.ok || !t.includes('data-build="' + V + '"')) throw new Error('The new page is not up yet'); /* the browser tries again later */
  await c.put(HOME, new Response(t, { headers: { 'content-type': 'text/html; charset=utf-8' } }));
  await Promise.all(REST.map(async f => { const u = HOME + f, x = await fetch(u + '?v=' + V, { cache: 'no-store' }); if (x.ok) await c.put(u, x); }));
})()));
self.addEventListener('activate', e => e.waitUntil((async () => { for (const k of await caches.keys()) if (k.startsWith('shoulder-check-') && k !== C) await caches.delete(k); await self.clients.claim(); })()));
self.addEventListener('message', e => { if (e.data === 'go') self.skipWaiting(); });
self.addEventListener('fetch', e => {
  const q = e.request, u = new URL(q.url); if (q.method !== 'GET' || !u.href.startsWith(HOME)) return;
  const page = q.mode === 'navigate' && [HOME, HOME + 'index.html'].includes(u.origin + u.pathname); if (!page && !REST.includes(u.href.slice(HOME.length).split(/[?#]/)[0])) return;
  e.respondWith((async () => { const c = await caches.open(C), hit = await c.match(page ? HOME : u.origin + u.pathname); return hit || fetch(q); })());
});
