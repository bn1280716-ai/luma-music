const CACHE='luma-mobile-v33';
const ASSETS=['./index.html','./styles.css?v=33','./app.js?v=33','./manifest.webmanifest',
  ...['cassette','mochy','cat','eclipse','eq','headphones','prism','red'].map(n=>'./assets/icons/luma-'+n+'.png'),
  './assets/icons/luma-icon.svg'];
const urls=new Set(ASSETS.map(p=>new URL(p,self.registration.scope).href));
self.addEventListener('install',event=>event.waitUntil((async()=>{
  await (await caches.open(CACHE)).addAll(ASSETS);
  await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  const old=(await caches.keys()).filter(k=>/^luma-mobile-v\d+$/.test(k)&&k!==CACHE);
  await Promise.all(old.map(k=>caches.delete(k)));
  await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
  const req=event.request;
  if(req.method!=='GET'||req.headers.has('range'))return;
  const nav=req.mode==='navigate'&&req.url.startsWith(self.registration.scope);
  if(!urls.has(req.url)&&!nav)return;
  event.respondWith((async()=>{
    const cache=await caches.open(CACHE);
    try{
      const response=await fetch(req);
      if(response.status===200&&urls.has(req.url))await cache.put(req,response.clone()).catch(()=>{});
      return response;
    }catch{
      return await cache.match(nav?'./index.html':req)||Response.error();
    }
  })());
});
