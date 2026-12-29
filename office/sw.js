const shell='rozhman-office-shell-v25-full'
const root=new URL('./',self.location.href).href
const urls=['./','./install.html','./app.webmanifest','../assets/tgr-logo.png'].map(p=>new URL(p,root).href)
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const c=await caches.open(shell)
 await c.addAll(urls.map(url=>new Request(url,{cache:'reload'})))
 await self.skipWaiting()
})()))
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()))
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url)
 if(e.request.method!=='GET'||u.origin!==location.origin)return
 const path=u.origin+u.pathname
 const key=path===root+'index.html'?root:path
 if(!urls.includes(key))return
 e.respondWith((async()=>{
  const c=await caches.open(shell)
  const saved=await c.match(key)
  if(saved)return saved
  const res=await fetch(key)
  if(res.ok)await c.put(key,res.clone())
  return res
 })())
})
