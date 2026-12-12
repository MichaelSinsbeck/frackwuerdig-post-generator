const cacheName="frack-post-v9";
const templates="../../public/templates/";
const paths=["./","index.html","style.css","main.js","effects.js","drafts.js","app.webmanifest","icon-192.png","icon-512.png",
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
self.onfetch=e=>{
  if(e.request.method==="GET" && new URL(e.request.url).origin===location.origin)
    e.respondWith(caches.open(cacheName).then(async cache=>(await cache.match(e.request)) ?? fetch(e.request)));
};
