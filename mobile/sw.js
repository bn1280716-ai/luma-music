const cacheName="luma-expo-130-c286";
const files=["./index.html","./manifest.webmanifest","./_expo/static/js/web/index-c28635c1d9f9f02403788c65799b1c68.js","./apple-touch-icon.png","./icon-512.png"];
self.addEventListener("install",e=>e.waitUntil((async()=>{await (await caches.open(cacheName)).addAll(files);await self.skipWaiting()})()));
self.addEventListener("activate",e=>e.waitUntil((async()=>{for(const key of await caches.keys())if(key==="luma-expo-130-4a7b"||/^luma-mobile-v\d+$/.test(key))await caches.delete(key);await self.clients.claim()})()));
self.addEventListener("fetch",e=>{
 const r=e.request,url=new URL(r.url);
 if(r.method!=="GET"||!r.url.startsWith(self.registration.scope)||r.headers.has("range"))return;
 const rel=url.pathname.slice(new URL(self.registration.scope).pathname.length);
 const nav=r.mode==="navigate"&&(!rel||rel==="index.html");
 if(!nav&&!rel.startsWith("assets/")&&!rel.startsWith("_expo/")&&!files.includes("./"+rel))return;
 e.respondWith((async()=>{const cache=await caches.open(cacheName),key=nav?"./index.html":r;
 try{const res=await fetch(r);if(res.status===200)await cache.put(key,res.clone()).catch(()=>{});return res}
 catch{return await cache.match(key)||Response.error()}})());
});
