// Das Packskript ersetzt die lokale Kennung durch den Hash der Pages-Ausgabe.
const build="lokal";
const pause=30*60*1000;

function setupInstallation(){
  const button=document.getElementById("installApp");
  const hint=document.getElementById("installHint");
  const error=document.getElementById("installError");
  const standalone=matchMedia("(display-mode: standalone)");
  // iPadOS kann sich im Desktopmodus als Mac melden.
  const ios=/iPhone|iPad|iPod/.test(navigator.userAgent) ||
    (navigator.platform==="MacIntel" && navigator.maxTouchPoints>1);
  let pending,installed=false;
  function refresh(){
    const inApp=installed || standalone.matches || navigator.standalone===true;
    button.hidden=inApp || !pending;
    hint.hidden=inApp || !ios || !!pending;
    error.textContent="";
  }
  window.addEventListener("beforeinstallprompt",event=>{
    event.preventDefault();
    pending=event;
    refresh();
  });
  window.addEventListener("appinstalled",()=>{
    installed=true;
    pending=null;
    refresh();
  });
  button.onclick=async()=>{
    if(!pending || button.hidden) return;
    // Der Browser erlaubt pro Ereignis nur einen Aufruf, auch bei Abbruch.
    const request=pending;
    pending=null;
    refresh();
    try{
      await request.prompt();
    }catch{
      error.textContent="Installation konnte nicht gestartet werden. Versuche es über das Browsermenü.";
    }
  };
  standalone.addEventListener("change",refresh);
  window.addEventListener("pageshow",refresh);
  refresh();
}

export function setupUpdates(hasWork){
  setupInstallation();
  const workers=navigator.serviceWorker;
  const button=document.getElementById("checkUpdate");
  const status=document.getElementById("offline");
  const feedback=document.getElementById("updateStatus");
  document.getElementById("build").textContent=build;
  const released=document.getElementById("released");
  released.textContent=new Intl.DateTimeFormat("de-DE",{dateStyle:"long",timeZone:"UTC"})
    .format(new Date(released.dateTime));
  const show=text=>{status.textContent=text;};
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
      if(worker.state==="installed"){
        if(registration.active) feedback.textContent="Update bereit. Schließe ggf. weitere Fenster der App.";
        apply();
      }
      if(worker.state==="redundant" && worker!==registration.active){
        feedback.textContent="Update konnte nicht geladen werden.";
      }
    });
  }
  function check(){
    apply();
    if(registration && navigator.onLine && !registration.installing){
      registration.update().catch(()=>{}); // Offline bleibt der aktive Cache nutzbar.
    }
  }
  button.onclick=async()=>{
    button.disabled=true;
    feedback.textContent="Suche nach Updates …";
    try{
      if(!navigator.onLine){
        feedback.textContent="Für die Suche brauchst du eine Internetverbindung.";
        return;
      }
      await registration.update();
      if(registration.waiting){
        feedback.textContent="Update bereit. Schließe ggf. weitere Fenster der App.";
        apply();
      }else{
        feedback.textContent=registration.installing ? "Update wird geladen …" : "Die App ist aktuell.";
      }
    }catch{
      feedback.textContent="Die Updateprüfung ist fehlgeschlagen. Versuche es später erneut.";
    }finally{
      button.disabled=false;
    }
  };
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
  }).then(()=>{
    show("Offline verfügbar");
    button.disabled=false;
  })
    .catch(()=>show("Offline-Speicherung nicht verfügbar"));
  return apply;
}
