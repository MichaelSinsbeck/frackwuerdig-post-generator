// Das Packskript ersetzt die lokale Kennung durch den Hash der Pages-Ausgabe.
const build="lokal";
const pause=30*60*1000;

export function setupUpdates(status,hasWork){
  const workers=navigator.serviceWorker;
  const show=text=>{
    const version=document.createElement("small");
    version.textContent="Build "+build;
    status.replaceChildren(text,document.createElement("br"),version);
  };
  if(!workers){
    show("Offline-Speicherung nicht verfügbar");
    return ()=>{};
  }

  let registration,hiddenAt=document.hidden ? Date.now() : null;
  let controller=workers.controller;
  let reloadPending=false;
  function apply(){
    if(hasWork() || document.hidden) return;
    if(reloadPending){
      location.reload();
      return;
    }
    registration?.waiting?.postMessage("activate");
  }

  workers.addEventListener("controllerchange",()=>{
    // Bei der Erstinstallation gibt es noch keine alte Fassung zu ersetzen.
    if(controller && workers.controller!==controller) reloadPending=true;
    controller=workers.controller;
    apply();
  });

  function watch(worker){
    if(!worker) return;
    worker.addEventListener("statechange",()=>{
      if(worker.state==="installed") apply();
    });
  }
  function check(){
    apply();
    if(registration && navigator.onLine && !registration.installing){
      registration.update().catch(()=>{}); // Offline bleibt der aktive Cache nutzbar.
    }
  }
  document.addEventListener("visibilitychange",()=>{
    if(document.hidden){
      hiddenAt=Date.now();
      return;
    }
    if(hiddenAt!==null && Date.now()-hiddenAt>=pause) check();
    else apply();
    hiddenAt=null;
  });
  window.addEventListener("online",check);

  workers.register("./sw.js",{updateViaCache:"none"}).then(reg=>{
    registration=reg;
    reg.addEventListener("updatefound",()=>watch(reg.installing));
    watch(reg.installing);
    if(reg.active) check();
    return workers.ready;
  }).then(()=>show("Offline verfügbar"))
    .catch(()=>show("Offline-Speicherung nicht verfügbar"));
  return apply;
}
