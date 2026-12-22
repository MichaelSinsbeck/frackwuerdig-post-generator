const build="lokal";
const integrity=null;
const prefix="frack-post-"+self.registration.scope+"-";
const cacheName=prefix+(integrity ? build : "local-v57");

const paths=["./","index.html","style.css","../../frackwuerdig-ui/segments.css","main.js","pwa.js","effects.js","deko.js","text.js","announcement.js","app.webmanifest","pinguin-180.png","pinguin-192.png","pinguin-512.png","pinguin-1024.png",
  ...["base.css","studio.js","crop.js","modifiers.js"].map(p=>"../../packages/shared/"+p),
  "../../packages/layout-engine/layout.js","../../packages/layout-engine/free-post.js","../../packages/renderer/canvas.js","../../packages/renderer/motifs.js","../../packages/renderer/decorations.js",
  ...["torn-edge","notebook-tear","notebook-tear-02","notebook-tear-03","paperclip-front","paperclip-back","photo-corner","tape-02","tape-03"].map(n=>"../../public/assets/decorations/"+n+".svg"),
  "../../public/data/ci.json","../../public/data/auftritte.json","../../public/assets/backgrounds/background.png",
  ...["bildmarke.svg", "wortmarke.svg", "wortbildmarke nebeneinander.svg", "wortbildmarke uebereinander.svg"].map(file=>"../../public/assets/logos/"+file),
  ...["logos/logo_header.svg","decorations/tape.svg","fonts/CaveatBrush-Regular.ttf","fonts/Lexend-Regular.ttf","fonts/Lexend-Bold.ttf"].map(p=>"../../public/assets/"+p)];
self.oninstall=e=>e.waitUntil((async()=>{
  const cache=await caches.open(cacheName);
  if(integrity){
    // Nur eine vollständige, zum Build passende Ausgabe installieren.
    await cache.addAll(Object.entries(integrity).map(([path,hash])=>
      new Request(new URL(path,self.location),{cache:"reload",integrity:hash})));
    return;
  }
  await cache.addAll(paths.map(p=>new Request(new URL(p,self.location),{cache:"reload"})));
})());
self.onmessage=e=>{
  if(e.data!=="activate") return;
  e.waitUntil((async()=>{
    // Bei mehreren offenen Generatorfenstern die reguläre Aktivierung abwarten.
    const windows=await self.clients.matchAll({type:"window",includeUncontrolled:true});
    const others=windows.some(w=>w.id!==e.source.id && w.url.startsWith(self.registration.scope));
    if(!others) await self.skipWaiting();
  })());
};
self.onactivate=e=>e.waitUntil((async()=>{
  for(const key of await caches.keys()) if((key.startsWith(prefix) || key==="frack-post-v22") && key!==cacheName) await caches.delete(key);
  await self.clients.claim();
})());
const start=new URL("./",self.location);
self.onfetch=e=>{
  const request=e.request;
  const url=new URL(request.url);
  if(request.method!=="GET" || url.origin!==start.origin) return;
  const entry=request.mode==="navigate" &&
    (url.pathname===start.pathname || url.pathname===start.pathname+"index.html");
  e.respondWith((async()=>{
    const cache=await caches.open(cacheName);
    // Die statischen Dateien sind unabhängig von der angeforderten Kompression.
    const options={ignoreVary:true};
    const hit=await cache.match(entry ? start.href : request,options);
    if(hit) return hit;
    if(entry){
      const backup=await cache.match(new URL("index.html",start).href,options);
      if(backup) return backup;
    }
    return fetch(request);
  })());
};
