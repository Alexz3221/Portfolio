// One cache per version. Never touch the rest of the portfolio's caches.
const root=self.registration.scope
const prefix='retro-sim:'+root+':'
const cacheName=prefix+'bcacfdee29b31daa51'
const files=["./","./league.bin","./index.html","./unlock.js","./game.js","./app.css","./roster.css","./live.css","./coaching.css","./legacy.css","./app.webmanifest","./assets/icon.svg","./assets/icon-192.png","./assets/icon-512.png","./assets/stadium.png","./assets/barlow-Barlow-Bold.ttf","./assets/barlow-Barlow-Medium.ttf","./assets/barlow-Barlow-SemiBold.ttf","./assets/jersey10-Jersey10-Regular.ttf","./assets/barlow-OFL.txt","./assets/jersey10-OFL.txt"]
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(cacheName)
 await cache.addAll(files.map(file=>new Request(new URL(file,root),{cache:'reload'})))
 await self.skipWaiting()
})()))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const name of await caches.keys())if(name.startsWith(prefix)&&name!==cacheName)await caches.delete(name)
 await self.clients.claim()
})()))
self.addEventListener('fetch',event=>{
 const req=event.request
 if(req.method!=='GET'||!req.url.startsWith(root))return
 event.respondWith((async()=>{
  const cache=await caches.open(cacheName)
  const stored=await cache.match(req,{ignoreSearch:true})
  if(stored)return stored
  try{return await fetch(req)}catch{
   if(req.mode==='navigate')return await cache.match(new URL('./index.html',root))
   return Response.error()
  }
 })())
})
