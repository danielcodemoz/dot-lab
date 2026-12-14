const VERSION='ekumi-b708d67342ba',FILES=["./","./big.png","./game.js","./icon.png","./ilha.webp","./index.html","./manifest.webmanifest","./style.css","./THREE-LICENSE.txt","./three.min.js"];
self.addEventListener('install',e=>e.waitUntil(caches.open(VERSION).then(c=>c.addAll(FILES))))
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(names=>Promise.all(names.filter(n=>n.startsWith('ekumi-')&&n!==VERSION).map(n=>caches.delete(n)))).then(()=>self.clients.claim())))
self.addEventListener('fetch',e=>{
 if(e.request.method==='GET'&&new URL(e.request.url).origin===location.origin)
 e.respondWith(caches.open(VERSION).then(async c=>(await c.match(e.request,{ignoreSearch:true}))||fetch(e.request)))
})
