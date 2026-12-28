// build.py pins the shell and film revisions in runtime.js. Never force activation mid-trial.
importScripts('./runtime.js')
const root=self.registration.scope, prefix='niroogah:'+new URL(root).pathname+':',shell=prefix+'shell-'+runtime.version,media=prefix+'films'
const url=name=>new URL(name,root).href
const asset=name=>url(name)+'?revision='+runtime.movies[name].version
const known=name=>Object.hasOwn(runtime.movies,name)
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const cache=await caches.open(shell)
 await cache.addAll(runtime.files.map(f=>new Request(url(f),{cache:'reload'})))
})()))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith(prefix+'shell-')&&key!==shell)await caches.delete(key)
 const cache=await caches.open(media)
 // Preserve explicitly downloaded movies across shell updates, invalidate changed cuts.
 const valid=Object.keys(runtime.movies).map(asset)
 for(const request of await cache.keys())if(!valid.includes(request.url))await cache.delete(request)
 await self.clients.claim()
})()))
async function movieResponse(req,name){
 const file=await (await caches.open(media)).match(asset(name))
 if(!file)return fetch(req).catch(()=>new Response('',{status:503}))
 const range=req.headers.get('Range')
 if(!range)return file
 const blob=await file.blob(),size=blob.size
 const match=/^bytes=(\d*)-(\d*)$/.exec(range)
 const start=match?.[1]?Number(match[1]):Math.max(0,size-Number(match?.[2]))
 const end=match?.[1]&&match[2]?Math.min(size-1,Number(match[2])):size-1
 if(!match||start>end||start>=size)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+size}})
 return new Response(blob.slice(start,end+1),{status:206,headers:{'Content-Type':'video/mp4','Accept-Ranges':'bytes','Content-Length':String(end-start+1),'Content-Range':'bytes '+start+'-'+end+'/'+size}})
}
self.addEventListener('fetch',e=>{
 const req=e.request
 if(req.method!=='GET'||!req.url.startsWith(root))return
 const name=req.url.slice(root.length).split(/[?#]/)[0]||'index.html'
 if(known(name))e.respondWith(movieResponse(req,name))
 else if(runtime.files.includes(name))e.respondWith(caches.open(shell).then(async c=>(await c.match(url(name)))||fetch(req)))
})
self.addEventListener('message',e=>{
 const {action,name}=e.data||{},port=e.ports[0]
 if(!port)return
 e.waitUntil((async()=>{
  const cache=await caches.open(media)
  if(known(name)&&action==='save'){
   const res=await fetch(url(name),{cache:'no-store'})
   if(res.status!==200||!res.headers.get('content-type')?.startsWith('video/mp4'))throw Error()
   const blob=await res.blob()
   if(blob.size!==runtime.movies[name].bytes)throw Error()
   await cache.put(asset(name),new Response(blob,{headers:{'Content-Type':'video/mp4','Content-Length':String(blob.size),'Accept-Ranges':'bytes'}}))
  }
  if(known(name)&&action==='remove')await cache.delete(asset(name))
  const files=await (await caches.open(shell)).keys()
  const saved=(await cache.keys()).map(r=>r.url)
  port.postMessage({ready:runtime.files.every(f=>files.some(r=>r.url===url(f))),version:runtime.version,
   movies:Object.entries(runtime.movies).map(([key,m])=>({name:key,bytes:m.bytes,saved:saved.includes(asset(key))}))})
 })().catch(()=>port.postMessage({error:true})))
})
