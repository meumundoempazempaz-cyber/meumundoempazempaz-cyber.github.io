const V='mm-v4';
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>{e.waitUntil((async()=>{const ks=await caches.keys();await Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)));await self.clients.claim();})())});
self.addEventListener('fetch',e=>{
const req=e.request;
if(req.method!=='GET')return;
const u=new URL(req.url);
if(u.origin!==location.origin)return;
const html=req.mode==='navigate'||u.pathname.endsWith('.html')||u.pathname==='/';
e.respondWith((async()=>{
const cache=await caches.open(V);
if(html){
try{const fresh=await fetch(req,{cache:'no-store'});if(fresh.ok)cache.put(req,fresh.clone()).catch(()=>{});return fresh;}
catch(err){const old=await cache.match(req,{ignoreSearch:true});if(old)return old;throw err;}
}
const cached=await cache.match(req,{ignoreSearch:true});
const net=fetch(req).then(r=>{if(r.ok)cache.put(req,r.clone()).catch(()=>{});return r}).catch(()=>cached);
return cached||net;
})());
});
