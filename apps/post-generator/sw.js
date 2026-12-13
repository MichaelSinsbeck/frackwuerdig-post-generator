const cacheName="frack-post-v22";
const templates="../../public/templates/";
const paths=["./","index.html","style.css","main.js","effects.js","text.js","app.webmanifest","icon-192.png","icon-512.png",
  ...["base.css","studio.js","crop.js","modifiers.js"].map(p=>"../../packages/shared/"+p),
  "../../packages/layout-engine/layout.js","../../packages/renderer/canvas.js","../../packages/renderer/decorations.js",
  ...["torn-edge","notebook-tear","notebook-tear-02","notebook-tear-03","paperclip-front","paperclip-back","photo-corner","tape-02","tape-03"].map(n=>"../../public/assets/decorations/"+n+".svg"),
  "../../public/data/ci.json",templates+"manifest.json",
  ...["logos/logo_header.svg","decorations/tape.svg","fonts/Lexend-Regular.ttf","fonts/Lexend-Bold.ttf","fonts/CaveatBrush-Regular.ttf"].map(p=>"../../public/assets/"+p)];
self.oninstall=e=>e.waitUntil((async()=>{
  const cache=await caches.open(cacheName);
  const manifest=await fetch(templates+"manifest.json",{cache:"reload"});
  const files=await manifest.json();
  await cache.addAll([...paths,...files.map(f=>templates+f)].map(p=>new Request(new URL(p,self.location),{cache:"reload"})));
})());
self.onactivate=e=>e.waitUntil((async()=>{
  for(const key of await caches.keys()) if(key.startsWith("frack-post-") && key!==cacheName) await caches.delete(key);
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
