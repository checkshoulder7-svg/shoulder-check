/* keeps the whole app on the device, so it opens without the internet. Progress and videos always go to the network */
const V='guitar-__V__',FILES="__FILES__";
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('guitar-')&&x!=V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!='GET'||u.origin!=location.origin||/^\/(api|\.well-known)\//.test(u.pathname))return;
  if(e.request.mode=='navigate')return e.respondWith(Promise.race([fetch('/',{cache:'no-cache'}).then(r=>r.ok?r:Promise.reject()),new Promise((a,b)=>setTimeout(b,4000))]).catch(()=>caches.match('/').then(r=>r||fetch('/'))));
  e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request)))});
