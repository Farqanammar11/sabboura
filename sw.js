// يخزّن الصبورة على الجهاز ثم يخدمها منه دائماً. لا يتصل بالشبكة إلا عند التثبيت أو ضغط زر التحديث.
const C = 'sabboura', F = ['./', 'manifest.json', 'icon.png'];
const load = async () => {   // كل الملفات أو لا شيء: انقطاع النت لا يفسد النسخة المخزنة
  const r = await Promise.all(F.map(f => fetch(new Request(f, { cache: 'reload', credentials: 'omit' })))); if (r.some(x => !x.ok)) throw new Error('download');
  const b = await Promise.all(r.map(async x => new Response(await x.blob(), { headers: { 'Content-Type': x.headers.get('Content-Type') } }))), c = await caches.open(C); await Promise.all(F.map((f, i) => c.put(f, b[i])));
};
self.addEventListener('install', e => e.waitUntil(load().then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('message', e => { if (e.data === 'update') e.waitUntil(load().then(() => e.ports[0].postMessage('ok'), () => e.ports[0].postMessage('fail'))); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url), nav = e.request.mode === 'navigate';
  e.respondWith((async () => { const c = await caches.open(C), m = await c.match(nav ? './' : e.request, { ignoreSearch: true }); return m || (nav && u.origin === location.origin ? fetch(e.request) : Response.error()); })());
});
