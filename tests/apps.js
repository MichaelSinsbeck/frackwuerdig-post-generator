import {testDeko} from "./deko.js";
import {testEffects} from "./effects.js";
import {announcementBlock,arrangeEvents,localDay} from "../apps/post-generator/announcement.js";
import {testFreePost} from "./free-post.js";
const output=document.querySelector("pre");
const mobile=document.getElementById("mobile");
const g=id=>mobile.contentDocument.getElementById(id);
let count=0;
function check(value,msg){
  if(!value) throw Error(msg);
  count++;
}
function checkPanels(area){
  const win=mobile.contentWindow,preview=g("previewArea"),footer=g("toExport").parentElement;
  const top=preview.getBoundingClientRect().bottom,bottom=footer.getBoundingClientRect().top;
  const scroll=area.scrollTop;
  area.scrollTop=area.scrollHeight;
  const upper=win.getComputedStyle(preview,"::before"),lower=win.getComputedStyle(footer);
  check(area.scrollTop>0 && preview.getBoundingClientRect().bottom===top && footer.getBoundingClientRect().top===bottom &&
    upper.backgroundColor===lower.backgroundColor && upper.boxShadow==="none" && lower.boxShadow==="none" &&
    win.getComputedStyle(g("designTabs")).boxShadow==="none",
    "Feste Flächen ohne Schatten am Ende der Optionen · "+area.id);
  area.scrollTop=scroll;
}
async function wait(condition,label){
  for(let i=0;i<120;i++){
    if(condition()) return;
    await new Promise(resolve=>setTimeout(resolve,50));
  }
  throw Error(label+" · "+g("message")?.textContent);
}
function set(el,value,event="change"){
  el.value=value;el.dispatchEvent(new Event(event,{bubbles:true}));
}
function upload(input,file){
  const files=new DataTransfer();
  files.items.add(file);
  input.files=files.files;
  input.dispatchEvent(new Event("change"));
}
const addField=key=>g("elements").querySelector('[aria-controls="'+key+'"]').click();
async function testAnnouncements(){
  const ctx=mobile.contentDocument.createElement("canvas").getContext("2d");
  let initialSize;
  for(const title of ["Impro","Bühne\nVorhang","Überraschung\nfür die Bühne\nmit Pinguin\nund Frack"]){
    const rows=announcementBlock(ctx,title,"1. September 2027");
    const sizes=rows.map(row=>row.font.match(/[\d.]+px/)[0]);
    check(new Set(sizes).size===1,"Gekoppelte Schriftgrößen");
    initialSize??=parseFloat(sizes[0]);
    if(rows.length===5) check(parseFloat(sizes[0])<initialSize,"Mehrzeiliger Block wird verkleinert");
    const bounds=rows.map(row=>{
      ctx.font=row.font;
      const m=ctx.measureText(row.text);
      return {top:row.baseline-m.actualBoundingBoxAscent,bottom:row.baseline+m.actualBoundingBoxDescent};
    });
    check(Math.abs(bounds[0].top+bounds.at(-1).bottom-461)<.1 && bounds[0].top>=56,"Zentrierung über dem Pinguin");
    const step=parseFloat(sizes[0])*1.14;
    check(rows.slice(1).every((row,i)=>Math.abs(row.baseline-rows[i].baseline-step-(row.isDate?24:0))<.1),"Grundlinienabstände");
  }
  const december=announcementBlock(ctx,"Komme später, fangt schon mal an!","2. Dezember 2027");
  check(december.length===3 && december[2].baseline-december[1].baseline >
    december[1].baseline-december[0].baseline,"Dezemberplakat mit größerem Abstand vor dem Datum");
  g("announcement").click();
  const data=await (await fetch("../public/data/auftritte.json")).json();
  await wait(()=>g("eventList").querySelectorAll("button").length===data.length,"JSON-Termine");
  const steps=mobile.contentDocument.querySelectorAll(".steps button:not([hidden])");
  check(steps.length===3 && steps[0].textContent==="Termin" && steps[1].textContent==="Anpassen" && steps[2].textContent==="Export","Drei Schritte");
  const footer=mobile.contentDocument.querySelector("footer");
  check(footer.contains(g("manual")) && !g("manual").hidden && g("choose").hidden && steps[1].disabled && steps[2].disabled,"Manuelle Eingabe in Fußleiste");
  const preview=()=>g("preview").toDataURL();
  const sample=document.createElement("div");
  for(const date of ["2026-03-01","2026-01-01","2026-04-01","2026-02-01"]){
    const card=document.createElement("button");
    card.className="eventCard";
    card.dataset.date=date;
    card.append(document.createElement("span"));
    sample.append(card);
  }
  arrangeEvents(sample,"2026-03-01");
  check([...sample.querySelectorAll("h2,button")].map(c=>c.dataset.date||c.textContent).join()==="Nächster Auftritt,2026-03-01,Weitere Auftritte,2026-04-01,Vergangene Auftritte,2026-02-01,2026-01-01","Gruppen und Reihenfolge");
  check(sample.querySelectorAll(".nextEvent button").length===1,"Nur heute hervorgehoben");
  check(sample.querySelectorAll(".eventRows").length===3 && sample.querySelectorAll(".pastEvents .eventRows > button").length===2,"Eine gemeinsame Karte je Termingruppe");
  arrangeEvents(sample,"2026-04-01");
  check(!sample.querySelector(".moreEvents") && sample.querySelector(".nextEvent button").dataset.date==="2026-04-01","Letzter kommender Termin");
  arrangeEvents(sample,"2027-01-01");
  check(sample.children.length===1 && sample.querySelector(".pastEvents"),"Nur vergangene Termine");
  arrangeEvents(sample,"2025-01-01");
  check(!sample.querySelector(".pastEvents") && sample.querySelector("button").dataset.date==="2026-01-01","Nur künftige Termine");
  const today=localDay();
  const events=[...data.filter(e=>e.datum>=today).sort((a,b)=>a.datum.localeCompare(b.datum)),
    ...data.filter(e=>e.datum<today).sort((a,b)=>b.datum.localeCompare(a.datum))];
  if(events.length){
    g("eventList").querySelector("button").click();
    await wait(()=>!g("png").hidden,"Standardtermin");
    g("homeBack").click();
    check(g("resumeArea").hidden,"Listenauswahl allein bleibt ohne Entwurf");
    g("announcement").click();
  }
  g("manual").click();
  await wait(()=>!g("eventForm").hidden,"Manuelle Eingabe vor Export");
  set(g("eventTitle"),"Noch nicht exportiert","input");
  g("homeBack").click();
  check(g("resumeArea").hidden && !g("eventTitle").value,"Keine Karte vor dem ersten Ankündigungsexport");
  g("announcement").click();
  for(const [i,card] of [...g("eventList").querySelectorAll("button")].entries()){
    g("events").scrollTop=card.offsetTop;
    const scroll=g("events").scrollTop;
    card.click();
    await wait(()=>!g("png").hidden,"Listentermin direkt im Export");
    check(g("eventForm").hidden && !g("editEvent").hidden && !steps[1].disabled,"Bearbeiten optional");
    if(!i) check(g("finish").scrollHeight<=g("finish").clientHeight && g("preview").clientHeight>mobile.clientHeight*.47,"Große Exportvorschau mit Bearbeiten-Button");
    steps[2].click();
    g("back").click();
    check(!g("events").hidden && g("events").scrollTop===scroll && mobile.contentDocument.activeElement===card,"Direkt zurück zur Liste");
    card.click();
    await wait(()=>!g("editEvent").hidden,"Listentermin erneut öffnen");
    (i%2 ? steps[1] : g("editEvent")).click();
    check(!g("eventForm").hidden && g("editEvent").hidden,"Bearbeiten über Button oder Stepper");
    check(g("eventTitle").value===events[i].titel && g("eventDate").value===events[i].datum &&
      g("eventType").value===events[i].typ && !g("toExport").disabled,"Vorbelegung");
    (i%2 ? steps[2] : g("toExport")).click();
    check(!g("png").hidden && g("eventForm").hidden && card.textContent.includes(g("description").textContent.split(" · ")[0]),"Datum und Export");
    g("back").click();
    check(!g("eventForm").hidden,"Zurück zu Anpassen");
    if(i===0){
      check(g("finishTitle").hidden && !g("expandPreview").offsetWidth &&
        Math.abs(g("preview").clientHeight-mobile.clientHeight*.30)<2,"Anpassen mit kompakter Vorschau ohne Titel und Zoom");
      const initial=preview();
      set(g("eventTitle"),"Abend\nmit Impro","input");
      const edited=preview();
      check(edited!==initial,"Live-Umbruch");
      set(g("eventScale"),85,"input");
      check(preview()!==edited && g("eventPercent").textContent==="85 %","Schriftgröße");
      set(g("eventTitle"),"X".repeat(100),"input");
      check(steps[2].disabled && g("toExport").disabled && g("eventTitleError").textContent,"Überlauf");
      set(g("eventTitle"),"Abend\nmit Impro","input");
    }
    g("back").click();
    check(!g("events").hidden && g("events").scrollTop===scroll && mobile.contentDocument.activeElement===card,"Scrollposition und Fokus erhalten");
  }
  g("events").scrollTop=0;
  g("manual").click();
  mobile.width=320;
  await wait(()=>!g("eventForm").hidden,"Auftritt selbst eingeben");
  mobile.height=480;
  checkPanels(g("eventForm"));
  mobile.height=844;
  check(g("eventForm").scrollWidth<=320 && g("eventDate").value && g("eventType").value==="Improshow","Vorgaben und schmale Ansicht");
  check(!footer.hidden && g("toExport").disabled && steps[2].disabled && !g("preview").hidden,"Vorschau ohne Titel, Export gesperrt");
  set(g("eventTitle"),"  ","input");
  check(g("toExport").disabled && steps[2].disabled,"Leerzeichen reichen nicht");
  set(g("eventTitle"),"","input");
  check(g("eventTitleError").textContent,"Fehlender Titel direkt am Feld");
  set(g("eventDate"),"");
  set(g("eventTitle"),"Frack / Bühne");
  check(g("toExport").disabled && steps[2].disabled,"Datum erforderlich");
  check(g("eventDateError").textContent && !g("eventTitleError").textContent,"Fehlendes Datum direkt am Feld");
  set(g("eventDate"),"2028-02-29");
  set(g("eventType"),"Improlangform");
  check(!g("toExport").disabled && !steps[2].disabled,"Gültige manuelle Angaben");
  const manualPreview=preview();
  steps[2].click();
  check(!g("png").hidden && g("editEvent").hidden && preview()===manualPreview,"Manueller Export");
  check(g("description").textContent.startsWith("29. Februar 2028"),"Deutscher Schalttag");
  const labelPixels=g("preview").getContext("2d").getImageData(750,500,330,130).data;
  const hasOrange=(start,end)=>labelPixels.subarray(start*330*4,end*330*4).some((v,i)=>i%4===0 && v>200);
  check(hasOrange(0,60) && hasOrange(65,130),"Improvisierte Langform in zwei Zeilen");
  check(!labelPixels.some((v,i)=>i%4===0 && (i/4)%330>=290 && v>200),"Mindestens 40 px rechter Rand bei Langform");
  const link=mobile.contentWindow.HTMLAnchorElement.prototype,original=link.click;
  let url,name;
  link.click=function(){url=this.href;name=this.download;};
  try{
    g("png").click();
    await wait(()=>url,"Ankündigung als PNG");
    check(name==="2028_02_29_Frack___Bühne.png","Dateiname nach Python-Vorlage");
    const file=await (await fetch(url)).blob();
    const image=await createImageBitmap(file);
    check(image.width===1080 && image.height===1350,"Postergröße");
    image.close();
    const png=new DataView(await file.arrayBuffer());
    let pos=8;
    while(pos<png.byteLength && png.getUint32(pos+4)!==0x70485973) pos+=png.getUint32(pos)+12;
    check(pos<png.byteLength && png.getUint32(pos+8)===11811 && png.getUint32(pos+12)===11811,"300 dpi");
  }finally{link.click=original;}
  g("homeBack").click();
  check(!g("resumeArea").hidden && g("resumeTitle").textContent==="Frack / Bühne","Ankündigung nach Download fortsetzbar");
  g("resume").click();
  check(!g("png").hidden && preview()===manualPreview,"Manuellen Export unverändert fortsetzen");
  g("back").click();
  check(!g("eventForm").hidden && g("eventType").value==="Improlangform","Manuelle Angaben erhalten");
  if(events.length){
    steps[0].click();
    g("eventList").querySelector("button").click();
    await wait(()=>!g("editEvent").hidden,"Termin wieder öffnen");
    g("editEvent").click();
    check(g("eventTitle").value==="Abend\nmit Impro" && g("eventScale").value==="85","Entwürfe je Termin");
    g("toExport").click();
    g("homeBack").click();
    check(g("resumeTitle").textContent==="Abend\nmit Impro","Individuell bearbeiteter Termin");
    const thumb=g("resumePreview").toDataURL();
    g("resume").click();
    g("back").click();
    set(g("eventTitle"),"","input");
    g("homeBack").click();
    check(!g("resumeArea").hidden && g("resumePreview").toDataURL()===thumb,"Letzte gültige Ankündigung als Miniatur");
    g("resume").click();
    check(!g("eventForm").hidden && !g("eventTitle").value && g("toExport").disabled,"Leeren Titel fortsetzen");
    g("back").click();
    g("eventList").querySelector("button").click();
    await wait(()=>!g("eventForm").hidden,"Unvollständiger Entwurf");
    check(g("toExport").disabled && steps[2].disabled,"Ungültigen Entwurf vor Export bearbeiten");
  }
  g("homeBack").click();
  check(!g("resumeArea").hidden,"Ankündigung bis zum Neustart behalten");
  mobile.width=390;
}

function testInstallation(){
  const win=mobile.contentWindow;
  const install=g("installApp");
  const offer=()=>{
    const event=new win.Event("beforeinstallprompt",{cancelable:true});
    event.prompt=async()=>{calls++;return {outcome:"dismissed"};};
    win.dispatchEvent(event);
    return event.defaultPrevented && !install.hidden;
  };
  let calls=0;
  check(install.hidden,"Kein Installationsangebot im eingebetteten Browser");
  Object.defineProperty(win.navigator,"standalone",{value:true,configurable:true});
  try{
    check(!offer() && g("installHint").hidden,"Keine Installation in der gestarteten iOS-App");
  }finally{
    delete win.navigator.standalone;
  }
  check(offer(),"Installation im Infodialog verfügbar");
  install.click();
  install.click();
  check(calls===1 && install.hidden,"Einmalige Installationseinladung nach Abbruch verbraucht");
  check(offer(),"Neues Angebot nach Abbruch");
  win.dispatchEvent(new win.Event("appinstalled"));
  check(install.hidden && g("installHint").hidden,"Keine Installationsoption nach Installation");
}

async function test(){
  await wait(()=>g("choose")&&!g("choose").disabled,"Start");
  await testFreePost(check);
  check(await testEffects()===270,"Alle Kombinationen der Fotoeffekte");
  check(!g("home").hidden && g("editor").hidden && !g("announcement").disabled,"Moduswahl beim Start");
  check(g("home").querySelector("img").naturalWidth>0,"Logo auf Startseite");
  for(const width of [320,390,430,1024]){
    mobile.width=width;
    for(const card of g("home").querySelectorAll(".modes > .modeCard")){
      check(card.scrollWidth<=card.clientWidth && (width<=430 ? card.offsetHeight<144 : card.offsetHeight>=144),
        "Kartenhöhe und verfügbare Breite für "+card.id+" bei "+width);
    }
    check(g("home").querySelector(".modes").scrollWidth<=width,"Moduswahl ohne Überbreite bei "+width);
  }
  mobile.width=390;
  g("info").click();
  testInstallation();
  check(g("about").open && g("version").textContent && g("released").dateTime,"Release-Information");
  if("serviceWorker" in mobile.contentWindow.navigator){
    await wait(()=>!g("checkUpdate").disabled,"Updateprüfung verfügbar");
    g("checkUpdate").click();
    await wait(()=>!g("checkUpdate").disabled,"Updateprüfung abgeschlossen");
    check(g("updateStatus").textContent==="Die App ist aktuell.","Manuelle Updateprüfung");
  }
  g("closeInfo").click();
  let prompts=0;
  mobile.contentWindow.confirm=()=>{prompts++;return false;};
  await testAnnouncements();
  check(prompts===0,"Haus ohne Rückfrage");
  g("freePost").click();
  const restart=g("restartDialog"),cancelRestart=restart.querySelector("[autofocus]");
  check(prompts===0 && restart.open && mobile.contentDocument.activeElement===cancelRestart &&
    g("restartPost").textContent===g("resumeTitle").textContent,"Neustart mit Titel und Fokus auf Abbrechen");
  cancelRestart.click();
  check(!restart.open && !g("home").hidden && !g("resumeArea").hidden,"Moduswechsel abgebrochen");
  g("freePost").click();
  g("restartApply").click();
  check(g("homeBack").parentElement.offsetHeight<=52,"Kompakte Navigation ohne Modustitel");
  check(["ueberschrift","unterueberschrift","kommentar","eventTitle"].every(id=>!g(id).placeholder && !g(id).value),
    "Textfelder starten leer und ohne Platzhalter");
  g("choose").click();
  check(g("ueberschriftError").textContent && mobile.contentDocument.activeElement===g("ueberschrift"),"Hinweis und Fokus bei fehlendem Text");
  set(g("ueberschrift"),"Verwerfen","input");
  check(!g("ueberschriftError").textContent,"Hinweis nach Eingabe entfernt");
  mobile.contentWindow.confirm=()=>false;
  g("homeBack").click();
  check(!g("home").hidden && g("resumeArea").hidden,"Inhalte allein ohne Entwurf");
  mobile.contentWindow.confirm=()=>true;
  check(!g("home").hidden && g("editor").hidden,"Zurück zur Moduswahl");
  g("freePost").click();
  check(!g("ueberschrift").value && !g("editor").hidden,"Eingaben verworfen");
  check(mobile.contentDocument.documentElement.scrollWidth<=390,"Überbreite Eingabe");
  const defaults=()=>!g("elements").querySelector("input[type=checkbox]") && g("ueberschrift").required
    && g("unterueberschrift").hidden && g("kommentar").hidden && !g("upload").hidden;
  check(defaults(),"Nur Überschrift und Foto beim Start");
  // Nach einem PWA-Update kann die sichtbare Höhe kleiner als 100dvh sein.
  const win=mobile.contentWindow, view=win.visualViewport;
  if(view){
    const footer=mobile.contentDocument.querySelector("footer");
    try{
      Object.defineProperty(view,"height",{configurable:true,value:mobile.clientHeight-64});
      win.dispatchEvent(new Event("pageshow"));
      await new Promise(resolve=>win.requestAnimationFrame(resolve));
      check(footer.getBoundingClientRect().bottom<=view.height,"Fußnavigation nach Update im sichtbaren Bereich");
    }finally{
      delete view.height;
      view.dispatchEvent(new Event("resize"));
    }
    check(Math.abs(footer.getBoundingClientRect().bottom-mobile.clientHeight)<1,"Volle Höhe nach Größenwechsel");
  }
  const textButton=(key,value)=>g("textOptions").querySelector('[data-option="'+key+'"] [value="'+value+'"]');
  const textSelected=(key,value)=>textButton(key,value)?.getAttribute("aria-pressed")==="true";
  const draft=key=>g("textFields").querySelector('[name="'+key+'"]');
  function checkEditor(id){
    const dialog=g(id),r=dialog.getBoundingClientRect();
    const [cancel,apply]=dialog.querySelectorAll(".bar button");
    check(dialog.matches(":modal") && r.left>0 && r.right<mobile.clientWidth && r.top>0 &&
      r.bottom<mobile.clientHeight && Math.abs(cancel.offsetWidth-apply.offsetWidth)<=1,
      "Modal mit Rand und gleich breiten Aktionen · "+dialog.querySelector("h2").textContent);
  }
  const closeText=async id=>{
    const closed=new Promise(resolve=>g("textDialog").addEventListener("close",resolve,{once:true}));
    g(id).click();
    await closed;
  };
  g("ueberschrift").value="Impro";
  g("choose").click();
  check(g("photoTab").hidden && g("layoutTab").getAttribute("aria-selected")==="true","Textpost startet mit Layout ohne Foto-Tab");
  g("layoutTab").dispatchEvent(new KeyboardEvent("keydown",{key:"ArrowRight"}));
  check(!g("textSettings").hidden && mobile.contentDocument.activeElement===g("textTab"),"Pfeiltaste überspringt Foto");
  check(textSelected("align","left") && !textButton("position","start"),"Textpost links ohne Vollbildoptionen");
  g("textTab").click();
  g("editTexts").click();
  mobile.width=320;mobile.height=420;
  checkEditor("textDialog");
  check(g("textDialog").scrollWidth<=g("textDialog").clientWidth && g("applyTexts").getBoundingClientRect().bottom<=mobile.clientHeight &&
    g("textPreview").clientHeight>40,"Textdialog auf kleiner Fläche");
  mobile.width=390;mobile.height=844;
  check(g("textDialog").open && draft("ueberschrift") && !draft("kommentar") && !draft("unterueberschrift"),"Nur aktive Texte bearbeiten");
  const livePreview=g("textPreview"),beforeClear=livePreview.toDataURL();
  const fieldTop=draft("ueberschrift").getBoundingClientRect().top;
  set(draft("ueberschrift"),"  ","input");
  check(g("applyTexts").disabled,"Leere Überschrift gesperrt");
  await wait(()=>livePreview.toDataURL()!==beforeClear,"Vorschau ohne Überschrift");
  check(!livePreview.hidden && !g("textWarning").textContent && g("applyTexts").disabled &&
    draft("ueberschrift").getBoundingClientRect().top===fieldTop,"Leere Überschrift ohne Warnung und Layoutsprung");
  const emptyPreview=livePreview.toDataURL();
  set(draft("ueberschrift"),"Zeile\n".repeat(40),"input");
  await wait(()=>g("applyTexts").disabled && g("textWarning").textContent,"Zeilenüberlauf im Dialog");
  check(!livePreview.hidden && livePreview.toDataURL()===emptyPreview,"Überlauf erhält letzte Vorschau");
  await closeText("cancelTexts");
  g("back").click();
  for(const key of ["unterueberschrift","kommentar"]){
    addField(key);
    const field=g(key),remove=field.labels[0].parentElement.querySelector("button");
    check(!field.hidden && mobile.contentDocument.activeElement===field,"Optionales Feld aktiv "+key);
    field.value="Test";
    mobile.contentWindow.confirm=()=>false;
    remove.click();
    check(!field.hidden && field.value==="Test","Text behalten "+key);
    mobile.contentWindow.confirm=()=>true;
    remove.click();
    check(field.hidden && !field.value,"Text entfernt "+key);
    addField(key);
  }
  mobile.width=320;mobile.height=480;
  const footerVisible=id=>g(id).getBoundingClientRect().bottom<=mobile.clientHeight && g(id).offsetHeight>0;
  g("entry").scrollTop=800;
  check(g("entry").scrollTop>0 && footerVisible("choose") && mobile.contentDocument.querySelector(".steps").getBoundingClientRect().top>=0,"Navigation bei 320 × 480");
  mobile.width=390;mobile.height=844;
  g("entry").scrollTop=0;
  const fixture={
    "ueberschrift": "Frack an, Bühne frei!",
    "unterueberschrift": "Nächster Halt: Improvisation",
    "kommentar": "Was passiert, wenn der letzte Zug plötzlich rückwärts fährt? Ihr gebt uns die Ideen."
  };

  g("ueberschrift").value="frackwürdig Improvisationstheater";
  g("unterueberschrift").value="Frack an, Bühne frei!";
  const standard=[
    "Bei uns ist nichts geplant und alles möglich. Begleitet uns durch",
    "die kleinen und großen Geschichten des Lebens, lasst euch vom",
    "Unerwarteten überraschen und erlebt einen Abend, den es so",
    "nur einmal gibt.",
    "Improvisationstheater mit echten Menschen, offenen Armen",
    "und Platz für alle."
  ];
  for(const separator of ["\n"," "]){
    g("kommentar").value=standard.join(separator);
    g("choose").click();
    g("layoutTab").click();
    check(!g("choice").hidden && g("photoLayout").hidden,"Standardtext mit "+(separator===" "?"automatischem":"manuellem")+" Umbruch");
    g("back").click();
  }
  const nav=mobile.contentDocument.querySelectorAll(".steps button");
  const select=(key,value)=>{
    if(key==="postType") nav[0].click();
    else g("layoutTab").click();
    g(key).querySelector('[value="'+value+'"]').click();
    if(key==="postType") g("choose").click();
  };
  const png=()=>g(g("toolDialog").open?"toolPreview":"preview").toDataURL();
  g("ueberschrift").value="  ";
  g("kommentar").value="Fließtext";
  nav[2].click();
  check(!g("entry").hidden && g("ueberschriftError").textContent,"Kein Export ohne Überschrift");
  g("ueberschrift").value="Impro";
  nav[2].click();
  check(!g("png").hidden && g("photoSettings").hidden,"Direktexport ohne Foto");
  g("homeBack").click();
  check(!g("resumeArea").hidden && g("resumeTitle").textContent==="Impro","Direktexport fortsetzbar");
  g("resume").click();
  check(nav[0].getBoundingClientRect().left-g("homeBack").getBoundingClientRect().right>=24,"Abstand zwischen Haus und Schritten");
  check([...nav].every(button=>Math.abs(button.clientWidth-nav[0].clientWidth)<=1),"Gleich breite Schritte");
  check(nav.length===3 && nav[1].textContent==="Gestalten","Drei Schritte für freie Posts");
  g("back").click();
  check(!g("entry").hidden && g("entry").contains(g("postType")),"Zurück zu Inhalte mit Posttyp");
  g("choose").click();
  {
    const index=1;
    check(nav[index].hasAttribute("aria-current") && footerVisible("toExport") &&
      g("adjustments").contains(g("toDeko")),"Gestalten mit Deko und direktem Export");
    for(const width of [320,390,540]){
      mobile.width=width;
      const footer=g("toExport").parentElement;
      check(footer.scrollWidth<=footer.clientWidth && [...nav,...footer.querySelectorAll("button:not([hidden])")].every(
        b=>b.scrollWidth<=b.clientWidth+1),"Navigation passt bei "+width+" px in Schritt "+(index+1));
    }
    mobile.width=390;
    for(const button of [g("toExport"),nav[2]]){
      button.click();
      check(!g("png").hidden,"Export erreicht");
      nav[2].click();
      g("back").click();
      check(nav[index].hasAttribute("aria-current"),"Export merkt Einstieg "+(index+1));
    }
  }
  nav[1].click();
  g("layoutTab").click();
  const logoLabels=()=>[...g("logoMode").children].filter(b=>!b.hidden).map(b=>b.textContent).join();
  check(logoLabels()==="Ohne Logo,Mit Logo","Logo beim Textpost");
  check(g("photoLayout").hidden && g("photoSettings").hidden && g("choice").offsetHeight>0,"Textpost ohne Fotosteuerung");
  const centeredText=png();
  check(g("balance").offsetWidth>0 && g("balanceLabel").textContent==="Textposition" &&
    g("balance").valueAsNumber===.5 && g("balanceEnds").textContent==="ObenUnten","Textpost mit Positionsregler");
  g("balance").dispatchEvent(new PointerEvent("pointerdown"));
  set(g("balance"),0,"input");
  const topText=png();
  check(!g("guide").hidden && topText!==centeredText,"Textpost oben mit Hilfslinie");
  set(g("balance"),1,"input");
  g("balance").dispatchEvent(new PointerEvent("pointerup"));
  check(g("guide").hidden && png()!==topText && png()!==centeredText,"Textpost unten");
  g("resetBalance").click();
  check(png()===centeredText && g("balance").valueAsNumber===.5,"Textpost wieder mittig");
  set(g("balance"),.23,"input");
  check(g("postType").querySelector('[aria-pressed=true]').value==="feed","Feed als Vorgabe");
  select("postType","story");
  check(g("preview").width===1080 && g("preview").height===1920,"Story ohne Foto");
  g("expandPreview").click();
  check(g("largePreview").toDataURL()===png() && g("largePreview").clientHeight>mobile.clientHeight*.6 && g("previewDialog").clientHeight<mobile.clientHeight*.9,"Story mit sichtbarem Rand");
  mobile.width=640;mobile.height=320;
  check(g("largePreview").clientHeight<=320 && g("largePreview").getBoundingClientRect().right<=g("closePreview").getBoundingClientRect().left,"Großansicht im Querformat mit separater Schaltfläche");
  g("largePreview").click();
  check(!g("previewDialog").open,"Klick auf den Post schließt die Vorschau");
  g("expandPreview").click();
  g("previewDialog").click();
  check(!g("previewDialog").open,"Klick auf die Dialogfläche schließt die Vorschau");
  mobile.width=390;mobile.height=844;
  select("postType","feed");
  nav[0].click();
  for(const key of ["ueberschrift","unterueberschrift","kommentar"]) g(key).value=fixture[key];
  upload(g("file"),new File([await (await fetch("fixtures/testbild.svg")).blob()],"foto.svg",{type:"image/svg+xml"}));
  await wait(()=>!g("thumb").hidden,"Bildübernahme");
  check(!g("crop").open,"Foto direkt übernehmen");
  const closeCrop=async id=>{
    const closed=new Promise(resolve=>g("crop").addEventListener("close",resolve,{once:true}));
    g(id).click();
    await closed;
  };
  g("cropAgain").click();
  checkEditor("crop");
  check(!g("ratios").children.length && g("ratios").textContent==="Seitenverhältnis frei","Freier Grundzuschnitt");
  const selection=g("selection");
  function dragCrop(from,to,vertical=false){
    const rect=selection.getBoundingClientRect();
    selection.setPointerCapture=()=>{};
    for(const type of ["pointerdown","pointermove","pointerup"]) {
      const coordinate=type==="pointerdown"?from:to;
      selection.dispatchEvent(new PointerEvent(type,{
        clientX:rect.left+rect.width*(vertical ? .5 : coordinate),clientY:rect.top+rect.height*(vertical ? coordinate : .5)
      }));
    }
    delete selection.setPointerCapture;
  }
  const before=selection.toDataURL();
  dragCrop(0,.2);
  check(selection.toDataURL()!==before,"Rahmen direkt an der Kante ändern");
  await closeCrop("cancel");
  g("choose").click();

  check(g("finishTitle").hidden && Math.abs(g("preview").clientHeight-mobile.clientHeight*.30)<2,"Kompakte Vorschau ohne Überschrift");
  check(!g("photoTab").hidden && g("designTabs").children.length===4,"Vier Werkzeuge mit Foto");
  check(g("choice").offsetHeight>0,"Layout sichtbar "+g("message").textContent);
  const layoutPositions=()=>["logoMode","balance"].map(id=>g(id).getBoundingClientRect().top).join();
  const initialPositions=layoutPositions();
  for(const mode of ["classic","edge","full"]){
    select("photoMode",mode);
    check(layoutPositions()===initialPositions,"Logo und Regler bleiben an Ort und Stelle · "+mode);
    check(g("editEffects").hidden===(mode==="full"),"Fotoeffekte außer im Vollbild · "+mode);
    check(!!textButton("background","normal")===(mode==="full"),"Hinterlegung nur bei Vollbild · "+mode);
    check(logoLabels()===(mode==="classic"?"Ohne Logo,Mit Logo":"Ohne Logo,Mit Logo,Logo + Balken"),"Logooptionen "+mode);
    check(g("textPosition").hidden===(mode==="full"),"Positionsauswahl "+mode);
    check(g("balance").valueAsNumber===(mode==="full"?1:.5),"Standardwert "+mode);
    const guide=g("guide");
    g("balance").dispatchEvent(new PointerEvent("pointerdown"));
    if(mode==="full"){
      check(guide.hidden,"Keine Hilfslinie im Vollbild");
    }else{
      // Auch eine verdeckte Linie hat eine Position. Die oberste Ebene am Mittelpunkt prüfen.
      const {x,y,width,height}=guide.getBoundingClientRect();
      guide.style.pointerEvents="auto";
      const top=guide.ownerDocument.elementFromPoint(x+width/2,y+height/2);
      guide.style.removeProperty("pointer-events");
      check(top===guide,"Hilfslinie über der Vorschau · "+mode);
    }
    g("balance").dispatchEvent(new PointerEvent("pointerup"));
    for(const pos of mode==="full"?["bottom"]:["top","bottom"]){
      if(mode!=="full") select("textPosition",pos);
      for(const logo of mode==="classic"?["on","off"]:["on","backed","off"]){
        select("logoMode",logo);
        for(const value of [0,.5,1]){
          set(g("balance"),value,"input");
          check(!g("message").textContent && g("balance").valueAsNumber===value,mode+" "+pos+" "+logo+" "+value);
        }
      }
    }
    g("resetBalance").click();
    check(g("balance").valueAsNumber===(mode==="full"?1:.5),"Zurücksetzen "+mode);
  }
  select("logoMode","backed");
  select("photoMode","classic");
  check(g("logoMode").querySelector('[aria-pressed="true"]').textContent==="Mit Logo","Logo + Balken wird bei Klassisch als Mit Logo angezeigt");
  select("photoMode","full");
  check(g("logoMode").querySelector('[aria-pressed="true"]').value==="backed","Hinterlegung erhalten");
  select("logoMode","on");
  select("photoMode","classic");
  select("textPosition","top");
  g("balance").dispatchEvent(new PointerEvent("pointerdown"));
  const start=g("guide").getBoundingClientRect().top;
  set(g("balance"),.3,"input");
  check(!g("guide").hidden && g("guide").getBoundingClientRect().top>start,"Trennlinie bewegt sich");
  const withGuide=png();
  g("balance").dispatchEvent(new PointerEvent("pointerup"));
  check(g("guide").hidden && png()===withGuide,"Linie außerhalb der Exportfläche");

  g("photoTab").click();
  g("recrop").click();
  check(!g("ratios").children.length && g("ratios").textContent==="Seitenverhältnis frei","Klassisch mit freiem Zuschnitt");
  dragCrop(0,.15);
  const freeCrop=selection.toDataURL();
  await closeCrop("apply");
  g("photoTab").click();
  g("recrop").click();
  check(selection.toDataURL()===freeCrop,"Klassisches Format erhalten");
  await closeCrop("cancel");
  g("textTab").click();
  const beforeScale=png();
  set(g("scale"),85,"input");
  check(png()!==beforeScale,"Schriftgröße");
  set(g("scale"),100,"input");
  const firstCrop=png();
  check(firstCrop===beforeScale,"Schriftgröße zurücksetzen");
  mobile.width=640;mobile.height=320;
  check(footerVisible("toExport") && g("preview").clientHeight>50 && g("adjustments").clientHeight>50,"Vorschau und Einstellungen im Querformat");
  g("layoutTab").click();
  mobile.width=320;mobile.height=480;
  checkPanels(g("adjustments"));
  const previewTop=g("preview").getBoundingClientRect().top;
  g("adjustments").scrollTop=500;
  check(g("adjustments").scrollTop>0 && g("preview").getBoundingClientRect().top===previewTop,"Vorschau bleibt beim Scrollen sichtbar");
  check(g("toExport").getBoundingClientRect().bottom<=mobile.clientHeight,"Weiter sichtbar");
  const scroll=g("adjustments").scrollTop;
  g("homeBack").click();
  g("resume").click();
  check(!g("choice").hidden && g("adjustments").scrollTop===scroll && png()===firstCrop,"Layout mit Scrollposition und Foto fortgesetzt");
  const tabsTop=g("designTabs").getBoundingClientRect().top;
  g("dekoTab").click();
  check(!g("dekoSettings").hidden && g("toDeko").offsetWidth && !g("toolDialog").open && !g("adjustments").scrollTop,"Deko zeigt Zugang ohne direkten Dialog");
  check(g("toSpace").textContent.trim()==="Freiräume bearbeiten","Einzeiliger Freiraum-Einstieg");
  g("toSpace").click();
  check(g("toolDialog").open && !g("spaceControls").hidden && g("spacePosition").value==="between","Extras öffnet Freiraum");
  check(g("spacePosition").selectedOptions[0].text==="Zwischen Bild und Text" && !g("spaceControls").querySelector("output"),"Freiraumposition ohne Prozentanzeige");
  await wait(()=>g("spaceMap").clientWidth>0,"Freiraumvorschau");
  const arrow=g("spaceMap").querySelector('[data-key="textLeft"] span').getBoundingClientRect();
  check(mobile.contentDocument.elementFromPoint(arrow.x+arrow.width/2,arrow.y+arrow.height/2)?.closest("button")?.dataset.key==="textLeft","Freiraum per Pfeil erreichbar");
  const map=g("spaceMap");
  function tapSpace(x,y){
    mobile.contentDocument.elementFromPoint(x,y).dispatchEvent(new MouseEvent("click",{
      bubbles:true,detail:1,clientX:x,clientY:y
    }));
  }
  for(const marker of map.children){
    const box=marker.getBoundingClientRect(),icon=marker.firstElementChild.getBoundingClientRect();
    const glyph=marker.querySelector("path").getBoundingClientRect();
    check(Math.abs(glyph.top+glyph.height/2-icon.top-icon.height/2)<.5 &&
      Math.abs(glyph.left+glyph.width/2-icon.left-icon.width/2)<.5,"Doppelpfeil im Kreis zentriert für "+marker.dataset.key);
    check(Math.abs(icon.left+icon.width/2-box.left-box.width/2)<1,"Pfeil mittig für "+marker.dataset.key);
  }
  // Eine später gezeichnete Fläche über dem seitlichen Pfeil simulieren.
  const overlap=map.lastElementChild;
  const previousStyle=overlap.style.cssText;
  Object.assign(overlap.style,{left:"0",top:"0",width:"100%",height:"100%"});
  tapSpace(arrow.left+arrow.width/2+17,arrow.top+arrow.height/2);
  check(g("spacePosition").value==="textLeft","Pfeil hat Vorrang vor überlappender Fläche");
  overlap.style.cssText=previousStyle;
  const line=map.querySelector('[data-key="between"]').getBoundingClientRect();
  tapSpace(line.left+line.width*.3,line.top+10);
  check(g("spacePosition").value==="between","Linie abseits des Pfeils auswählbar");
  g("spaceMap").querySelector('[data-key="textLeft"]').click();
  check(g("spacePosition").value==="textLeft" && g("toolPreview").toDataURL()===firstCrop,"Auswahl verändert den Post nicht");
  g("spaceSize").value=5;
  g("spaceSize").dispatchEvent(new Event("input"));
  const spaced=g("toolPreview").toDataURL();
  check(spaced!==firstCrop,"Freiraum in der Live-Vorschau");
  g("applyTool").click();
  check(png()===spaced && !g("dekoSettings").hidden,"Freiraum übernommen");
  g("toSpace").click();
  g("resetSpaces").click();
  check(g("toolPreview").toDataURL()===firstCrop,"Alle Freiräume zurückgesetzt");
  g("cancelTool").click();
  check(png()===spaced,"Abbrechen verwirft Zurücksetzen");
  g("toSpace").click();
  g("resetSpaces").click();
  g("applyTool").click();
  g("layoutTab").click();
  check(g("adjustments").scrollTop===scroll && g("designTabs").getBoundingClientRect().top===tabsTop && png()===firstCrop,"Werkzeugwechsel erhält Position und Post");
  g("toExport").click();
  check(g("designTabs").hidden,"Keine Werkzeugleiste im Export");
  g("back").click();
  check(g("adjustments").scrollTop===scroll && !g("choice").hidden,"Zurück mit Scrollposition");
  g("expandPreview").click();
  check(g("previewDialog").open && g("largePreview").toDataURL()===firstCrop,"Großansicht zeigt den vollständigen Post");
  g("closePreview").click();
  check(!g("previewDialog").open && nav[1].hasAttribute("aria-current") && png()===firstCrop &&
    g("adjustments").scrollTop===scroll,"Großansicht erhält Schritt, Post und Scrollposition");
  g("photoTab").click();
  mobile.width=390;mobile.height=844;
  const photoScroll=g("adjustments").scrollTop;
  g("editEffects").click();
  checkEditor("toolDialog");
  const effect=(key,value)=>g("effects").querySelector('[data-key="'+key+'"][data-value="'+value+'"]');
  check(g("effects").querySelectorAll("button").length===20,"Alle drei Gruppen der Fotogestaltung");
  effect("mount","tape").click();
  check(png()!==firstCrop,"Tape im Generator");
  g("cancelTool").click();
  check(png()===firstCrop && !g("photoSettings").hidden && g("adjustments").scrollTop===photoScroll,"Effekte verwerfen und Position erhalten");
  g("photoTab").click();
  g("editEffects").click();
  effect("mount","tape").click();
  effect("mount","none").click();
  check(png()===firstCrop,"Befestigung entfernen");
  effect("edge","torn").click();
  effect("mount","clip").click();
  effect("position","left5").click();
  const combined=png();

  g("applyTool").click();
  check(png()===combined && g("effectSummary").textContent.includes("Gerissen"),"Effekte übernehmen");
  g("photoTab").click();
  g("editEffects").click();
  effect("edge","none").click();
  g("cancelTool").click();
  check(png()===combined,"Abbrechen erhält zuvor übernommene Effekte");
  check(combined!==firstCrop,"Kante, Befestigung und Drehung zusammen");
  g("textTab").click();
  g("editTexts").click();
  set(draft("ueberschrift")," ","input");
  check(g("applyTexts").disabled,"Überschrift trotz optionaler Texte erforderlich");
  set(draft("ueberschrift"),"Eins\nZwei\nDrei","input");
  await closeText("applyTexts");
  check(g("ueberschrift").value==="Eins\nZwei\nDrei" && png()!==combined,"Text übernehmen");
  nav[0].click();
  g("ueberschrift").value=fixture.ueberschrift;
  g("choose").click();
  check(png()===combined && g("balance").value==="0.3","Einstellungen erhalten");
  select("photoMode","edge");
  check(g("effectSummary").textContent==="Gerissen","Nur gemeinsame Kante übernehmen");
  const torn=png();
  g("photoTab").click();
  g("editEffects").click();
  check(g("effects").querySelectorAll("button").length===7,"Randlos hat sieben Optionen");
  const edges=new Set();
  for(const key of ["none","rise","fall","cut","sketch","double","torn"]){
    effect("edge",key).click();
    edges.add(png());
  }
  check(edges.size===7 && png()===torn,"Sieben unterschiedliche, reproduzierbare Vorschauen");
  effect("edge","rise").click();
  g("cancelTool").click();
  check(png()===torn,"Randlose Kante verwerfen");
  select("photoMode","classic");
  check(png()===combined,"Klassische Befestigung und Drehung erhalten");
  select("photoMode","edge");
  g("photoTab").click();
  g("editEffects").click();
  effect("edge","fall").click();
  g("applyTool").click();
  select("photoMode","classic");
  check(!g("effectSummary").textContent.includes("Gerissen"),"Nicht verfügbare Schräge abwählen");
  select("photoMode","edge");
  check(g("effectSummary").hidden,"Keine Schräge nach Rückwechsel");
  select("photoMode","full");

  g("textTab").click();
  check(textSelected("background","normal") && !textButton("position","end"),"Vollbild mit Hinterlegung");
  const plain=png();
  check(!textButton("align","right"),"Keine rechtsbündige Textausrichtung");
  textButton("align","center").click();
  check(textSelected("align","center") && png()!==plain,"Zentrierter Text");
  textButton("background","off").click();
  const colors=new Set();
  for(const color of ["normal","inverse","black","white"]){
    textButton("color",color).click();
    colors.add(png());
  }
  check(colors.size===4,"Vier Farbvarianten ohne Hinterlegung");
  textButton("align","left").click();
  textButton("background","normal").click();
  check(!textButton("color","white").offsetWidth && png()===plain,"Hinterlegung stellt Standardfarben wieder her");
  textButton("background","strong").click();
  check(png()!==plain,"Starke Hinterlegung");
  const coverBefore=png();
  g("photoTab").click();
  g("recrop").click();
  check(!g("ratios").children.length && g("ratios").textContent==="Seitenverhältnis fest","Vollbild mit festem Format");
  dragCrop(.5,.6);
  await closeCrop("apply");
  const coverAfter=g("preview").toDataURL();
  check(coverAfter!==coverBefore,"Vollbild verschieben");

  g("toExport").click();
  check(!g("png").hidden && g("adjustments").hidden && png()===coverAfter,"Exportschritt");
  const download=mobile.contentWindow.HTMLAnchorElement.prototype;
  const originalClick=download.click;
  let url;
  download.click=function(){url=this.href;};
  try{
    g("png").click();
    await wait(()=>url,"PNG-Link");
    check(g("message").textContent==="Download gestartet.","Download bestätigt");
    const result=await (await fetch(url)).blob();
    const decoded=await createImageBitmap(result);
    check(result.type==="image/png" && decoded.width===1080 && decoded.height===1350,"PNG-Datei");
    const compare=document.createElement("canvas");
    compare.width=1080;compare.height=1350;
    compare.getContext("2d").drawImage(decoded,0,0);
    check(compare.toDataURL()===coverAfter,"Exportierte Auswahl");
    decoded.close();
    nav[1].click();
    check(!g("photoSettings").hidden,"Foto nach Export wieder aktiv");
    select("photoMode","edge");
    select("textPosition","bottom");
    select("logoMode","backed");
    g("photoTab").click();
    g("editEffects").click();
    effect("edge","double").click();
    const lines=png();
    g("applyTool").click();
    g("toExport").click();
    url=null;
    g("png").click();
    await wait(()=>url,"Randlos-PNG");
    const exported=await createImageBitmap(await (await fetch(url)).blob());
    compare.getContext("2d").drawImage(exported,0,0);
    check(compare.toDataURL()===lines,"Randlos mit zwei Doppellinien im PNG wie im Dialog");
    exported.close();
    nav[1].click();
    select("logoMode","on");
    select("textPosition","top");
    select("postType","story");
    for(const mode of ["classic","edge","full"]){
      select("photoMode",mode);
      check(!g("message").textContent && g("preview").height===1920,"Story mit "+mode);
    }

    g("photoTab").click();
    g("recrop").click();
    check(g("ratios").textContent==="Seitenverhältnis fest","Vollbildzuschnitt für Story");
    dragCrop(.5,.4);
    await closeCrop("apply");
    const story=png();
    g("toExport").click();
    check(g("description").textContent.includes("1080 × 1920"),"Story-Exportmaß");
    url=null;
    g("png").click();
    await wait(()=>url,"Story-PNG");
    const image=await createImageBitmap(await (await fetch(url)).blob());
    check(image.width===1080 && image.height===1920,"Story-PNG in 9:16");
    compare.height=image.height;
    compare.getContext("2d").drawImage(image,0,0);
    check(compare.toDataURL()===story,"Story-PNG entspricht Vorschau");
    image.close();
    nav[1].click();
    select("postType","feed");
    check(png()===coverAfter,"Feed-Zuschnitt erhalten");
    select("postType","story");
    check(png()===story,"Story-Zuschnitt erhalten");
    select("postType","feed");
  }finally{download.click=originalClick;}

  nav[0].click();
  g("ueberschrift").value="X".repeat(90);
  nav[2].click();
  check(!g("entry").hidden && g("message").textContent.includes("passt nicht"),"Überlauf");
  g("ueberschrift").value=fixture.ueberschrift;
  if("serviceWorker" in mobile.contentWindow.navigator){
    await wait(()=>g("offline").textContent.includes("Offline verfügbar"),"Service Worker");
    check(g("build").textContent==="lokal","Lokale Build-Anzeige");
    const cache=await caches.open((await caches.keys()).find(key=>key.startsWith("frack-post-")));
    check(await cache.match("../apps/post-generator/deko.js") && await cache.match("../packages/renderer/motifs.js") && await cache.match("../public/assets/fonts/CaveatBrush-Regular.ttf") && await cache.match("../public/data/auftritte.json") && await cache.match("../public/assets/backgrounds/background.png") && await cache.match("../apps/post-generator/announcement.js") && await cache.match("../apps/post-generator/") && await cache.match("../packages/layout-engine/free-post.js") &&
      await cache.match("../public/assets/decorations/torn-edge.svg") && await cache.match("../packages/renderer/decorations.js"),"Offline-Cache");
  }
  g("choose").click();
  g("dekoTab").click();
  g("toDeko").click();
  checkEditor("toolDialog");
  await testDeko(mobile,check);
  check(g("preview").clientHeight>mobile.clientHeight*.47 && g("finish").scrollHeight<=g("finish").clientHeight,"Story nutzt die verfügbare Exporthöhe");
  g("homeBack").click();
  check(!g("home").hidden && g("editor").hidden,"Haus im Export führt zur Moduswahl");
  check(g("resumePreview").width/g("resumePreview").height<.57,"Story-Miniatur");
  const storyPost=png();
  g("freePost").click();
  check(restart.open,"Neustart desselben Modus wartet auf Bestätigung");
  cancelRestart.click();
  check(!g("home").hidden && !g("resumeArea").hidden,"Neustart desselben Modus abbrechen");
  g("resume").click();
  check(!g("png").hidden && png()===storyPost,"Story mit Deko fortgesetzt");
  g("homeBack").click();
  g("announcement").click();
  check(restart.open,"Neue Ankündigung wartet auf Bestätigung");
  cancelRestart.click();
  g("freePost").click();
  g("restartApply").click();
  check(!g("entry").hidden && !g("ueberschrift").value && g("thumb").hidden,"Neuer Post");
  check(defaults(),"Vorauswahl für neuen Post");
  upload(g("file"),new File([await (await fetch("fixtures/testbild.svg")).blob()],"foto.svg",{type:"image/svg+xml"}));
  await wait(()=>!g("thumb").hidden,"Neues Foto");
  g("ueberschrift").value="Test";
  g("choose").click();
  check(!g("choice").hidden,"Neuer Post beginnt mit Layout");
  g("photoTab").click();
  g("back").click();
  g("removePhoto").click();
  check(g("thumb").hidden && g("pick").offsetWidth && !g("elements").querySelector('[data-field="foto"]'),"Fotoauswahl nach Entfernen sichtbar");
  g("choose").click();
  check(g("photoTab").hidden && !g("choice").hidden,"Nach Fotoentfernung zurück zum Layout");
  g("back").click();
  set(g("ueberschrift"),"","input");
  g("homeBack").click();
  check(!g("resumeArea").hidden && g("resumeTitle").textContent==="Test","Letzte gültige Überschrift");
  g("resume").click();
  check(!g("entry").hidden && !g("ueberschrift").value,"Aktueller unvollständiger Inhalt");
  set(g("ueberschrift"),"Korrigiert","input");
  g("homeBack").click();
  check(g("resumeTitle").textContent==="Korrigiert","Aktualisierte Miniatur nach Korrektur");
  g("resume").click();
  set(g("ueberschrift"),"X".repeat(90),"input");
  g("homeBack").click();
  check(g("resumeTitle").textContent==="Korrigiert","Überlauf behält letzte gültige Miniatur");
  g("resume").click();
  check(g("ueberschrift").value.length===90,"Überlanger Text bleibt bearbeitbar");
  g("homeBack").click();
  g("announcement").click();
  g("restartApply").click();
  check(!g("events").hidden && g("resumeArea").hidden,"Bestätigter Wechsel zur Terminliste");
  g("homeBack").click();
  g("freePost").click();
  upload(g("file"),new File([await (await fetch("fixtures/testbild.svg")).blob()],"foto.svg",{type:"image/svg+xml"}));
  await wait(()=>!g("thumb").hidden,"Foto ohne Text");
  g("homeBack").click();
  check(g("resumeArea").hidden && g("thumb").hidden,"Foto allein reicht nicht");
  output.textContent="OK · "+count+" Prüfungen";
}
test().catch(error=>{output.textContent="Fehler: "+error.message+" "+error.stack;});
