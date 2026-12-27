// Only the game's own static assets belong here. Save slots live separately
// in localStorage. The relative scope supports both / and /fancy-farm/dist/.
importScripts('./offline.js')
const scope=self.registration.scope
const prefix='dinh-an-yen:'+scope+':'
const cacheName=prefix+release
const resources=new Set(files.map(path=>new URL(path,scope).href))

self.addEventListener('install',event=>{
 // addAll commits the complete release atomically. A failed download leaves
 // the previous worker in control with its own, untouched cache.
 event.waitUntil(caches.open(cacheName).then(cache=>
   cache.addAll([...resources].map(url=>new Request(url,{cache:'reload',redirect:'error'})))))
})
self.addEventListener('activate',event=>{
 event.waitUntil((async()=>{
   const names=await caches.keys()
   await Promise.all(names.filter(n=>n.startsWith(prefix)&&n!==cacheName).map(n=>caches.delete(n)))
   await self.clients.claim()
 })())
})
self.addEventListener('message',event=>{
 if(event.data==='activate')event.waitUntil(self.skipWaiting())
})
self.addEventListener('fetch',event=>{
 const req=event.request
 if(req.method!=='GET')return
 const url=new URL(req.url)
 if(req.mode==='navigate'){
   url.search=''
   if(url.href===scope+'index.html')url.href=scope
 }
 if(!resources.has(url.href))return
 event.respondWith(caches.match(url.href,{cacheName}).then(hit=>hit||fetch(req)))
})
