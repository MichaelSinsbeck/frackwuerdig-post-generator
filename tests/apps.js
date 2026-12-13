const output=document.querySelector("pre");
const mobile=document.getElementById("mobile"),desktop=document.getElementById("desktop");
const g=id=>mobile.contentDocument.getElementById(id);
const e=id=>desktop.contentDocument.getElementById(id);
let count=0;
function check(value,msg){
  if(!value) throw Error(msg);
  count++;
}
async function wait(condition,label){
  for(let i=0;i<120;i++){
    if(condition()) return;
    await new Promise(resolve=>setTimeout(resolve,50));
  }
  throw Error(label+" · "+g("message")?.textContent+" / "+e("notice")?.textContent+" / "+e("status")?.textContent);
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
const clickNode=id=>e("tree").querySelector('[data-node="'+id+'"]').click();
const clickField=key=>g("elements").querySelector('[data-field="'+key+'"]').click();
async function test(){
  await wait(()=>g("choose")&&!g("choose").disabled&&e("export")&&!e("export").disabled,"Start");
  check(!g("home").hidden && g("editor").hidden && g("announcement").disabled,"Moduswahl beim Start");
  check(g("home").querySelector("img").naturalWidth>0,"Logo auf Startseite");
  for(const width of [320,390,430]){
    mobile.width=width;
    check(g("home").querySelector(".modes").scrollWidth<=width,"Moduswahl ohne Überbreite bei "+width);
  }
  mobile.width=390;
  g("info").click();
  check(g("about").open && g("version").textContent && g("released").dateTime,"Release-Information");
  if("serviceWorker" in mobile.contentWindow.navigator){
    await wait(()=>!g("checkUpdate").disabled,"Updateprüfung verfügbar");
    g("checkUpdate").click();
    await wait(()=>!g("checkUpdate").disabled,"Updateprüfung abgeschlossen");
    check(g("updateStatus").textContent==="Die App ist aktuell.","Manuelle Updateprüfung");
  }
  g("closeInfo").click();
  g("freePost").click();
  g("ueberschrift").value="Verwerfen";
  clickField("foto");
  g("homeBack").click();
  check(!g("home").hidden && g("editor").hidden,"Zurück zur Moduswahl");
  g("freePost").click();
  check(!g("ueberschrift").value && !g("editor").hidden,"Eingaben verworfen");
  check(mobile.contentDocument.documentElement.scrollWidth<=390,"Überbreite Eingabe");
  const defaults=()=>Array.from(g("elements").querySelectorAll("input:checked"),el=>el.dataset.field).join() === "ueberschrift,foto"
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
  const closeText=async id=>{
    const closed=new Promise(resolve=>g("textDialog").addEventListener("close",resolve,{once:true}));
    g(id).click();
    await closed;
  };
  clickField("foto");
  g("ueberschrift").value="Impro";
  g("choose").click();g("adjust").click();
  check(textSelected("align","left") && !textButton("position","start"),"Textpost links ohne Vollbildoptionen");
  g("editTexts").click();
  mobile.width=320;mobile.height=420;
  check(g("textDialog").scrollWidth<=g("textDialog").clientWidth && g("applyTexts").getBoundingClientRect().bottom<=mobile.clientHeight &&
    g("textPreview").clientHeight>40,"Textdialog auf kleiner Fläche");
  mobile.width=390;mobile.height=844;
  check(g("textDialog").open && draft("ueberschrift") && !draft("kommentar") && !draft("unterueberschrift"),"Nur aktive Texte bearbeiten");
  set(draft("ueberschrift"),"  ","input");
  check(g("applyTexts").disabled,"Leere Überschrift gesperrt");
  set(draft("ueberschrift"),"a\nb\nc\nd","input");
  await wait(()=>g("applyTexts").disabled && g("textWarning").textContent,"Zeilenüberlauf im Dialog");
  await closeText("cancelTexts");
  g("back").click();g("back").click();clickField("foto");
  for(const key of ["unterueberschrift","kommentar"]) clickField(key);
  mobile.width=320;mobile.height=480;
  const footerVisible=id=>g(id).getBoundingClientRect().bottom<=mobile.clientHeight && g(id).offsetHeight>0;
  g("entry").scrollTop=800;
  check(g("entry").scrollTop>0 && footerVisible("choose") && mobile.contentDocument.querySelector(".steps").getBoundingClientRect().top>=0,"Navigation bei 320 × 480");
  mobile.width=390;mobile.height=844;
  g("entry").scrollTop=0;
  check(desktop.contentDocument.documentElement.scrollWidth<=1320,"Überbreite Editor");
  const original=e("post").toDataURL();
  const fixture=await (await fetch("fixtures/fotopost.json")).json();
  check(g("elements").querySelectorAll("input:checked").length===4 && !g("elements").querySelector('[data-field="logo"]'),"Vier Inhaltsfelder ohne Logo");
  clickField("kommentar");
  check(g("kommentar").hidden,"Fließtext ausblenden");
  clickField("kommentar");
  clickField("foto");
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
    check(!g("choice").hidden && g("layoutName").textContent==="Nur Text","Standardtext mit "+(separator===" "?"automatischem":"manuellem")+" Umbruch");
    g("back").click();
  }
  for(const key of ["ueberschrift","unterueberschrift","kommentar"]) g(key).value=fixture.content[key];
  g("choose").click();
  check(g("carousel").children.length===1 && !g("choice").hidden && g("layoutName").textContent==="Nur Text","Nur Text");
  const logo=value=>g("logoMode").querySelector('[value="'+value+'"]');
  const selected=value=>logo(value).getAttribute("aria-pressed")==="true";
  g("adjust").click();
  check(selected("on") && logo("backed").hidden && g("photoSettings").hidden,"Textpost mit Logo ohne Fotogruppe");
  g("back").click();g("back").click();clickField("foto");
  upload(g("file"),new File([await (await fetch("fixtures/testbild.svg")).blob()],"foto.svg",{type:"image/svg+xml"}));
  await wait(()=>!g("thumb").hidden,"Bildübernahme");
  check(!g("crop").open,"Foto direkt übernehmen");
  const closeCrop=async id=>{
    const closed=new Promise(resolve=>g("crop").addEventListener("close",resolve,{once:true}));
    g(id).click();
    await closed;
  };
  g("cropAgain").click();
  check(g("ratios").children.length===6 && g("ratios").firstChild.textContent==="Frei","Grundzuschnitt mit Formatwahl");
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
  check(g("carousel").children.length===6,"Sechs Bildlayouts: "+g("message").textContent);
  check(mobile.contentDocument.documentElement.scrollWidth<=390,"Überbreite Carousel");
  const png=()=>g("carousel").querySelector("canvas").toDataURL();
  check(png()===original,"Identischer Post in Editor und Generator");
  check(g("finish").hidden && g("png").hidden,"Nur Layoutauswahl");
  const strip=g("carousel");
  const names=["Foto unten · Klassisch","Foto unten · Randlos","Foto oben · Klassisch","Foto oben · Randlos","Vollbild · Textblock","Vollbild · Textstreifen"];
  check(names.every((name,i)=>strip.children[i].getAttribute("aria-label")===name),"Namen und Reihenfolge der Fotolayouts");
  for(const index of [1,3]){
    const name=names[index];
    strip.children[index].click();g("adjust").click();
    set(e("templates"),String(index));
    check(e("post").toDataURL()===g("preview").toDataURL(),name+" · Editor und Generator");
    clickNode("kopfzeile");
    check(!!e("fields").querySelector('[data-key="overlayFirstPhoto"]')===(index===3),name+" · Überlagerung im Editor");
    check(g("layoutName").textContent===name && g("effects").hidden && !g("photoSettings").hidden &&
      logo("backed").hidden===(index===1),name+" · Freigaben");
    g("recrop").click();
    check(!g("ratios").children.length && g("ratios").textContent.includes("16:9"),name+" · Zuschnitt");
    const initial=g("preview").toDataURL();
    dragCrop(.5,.6,true);
    await closeCrop("apply");
    const withLogo=g("preview").toDataURL();
    check(initial!==withLogo,name+" · Ausschnitt verschieben");
    logo("off").click();
    check(g("preview").toDataURL()!==withLogo,name+" · Logo sichtbar");
    if(index===3){
      logo("backed").click();
      check(g("preview").toDataURL()!==withLogo,"Hinterlegung verschiebt das obere Foto");
    }
    logo("on").click();
    check(g("preview").toDataURL()===withLogo,name+" · Zuschnitt bleibt erhalten");
    g("back").click();
  }
  set(e("templates"),"0");
  strip.children[0].click();
  strip.scrollLeft=strip.children[1].offsetLeft-strip.children[0].offsetLeft+20;
  const scroll=strip.scrollLeft;
  await wait(()=>g("layoutName").textContent===names[1],"Auswahl durch Scrollen");
  check(strip.scrollLeft===scroll,"Kein Einrasten");
  strip.setPointerCapture=()=>{};
  const pointer=(type,x)=>strip.dispatchEvent(new PointerEvent(type,{pointerType:"mouse",pointerId:1,clientX:x,buttons:1}));
  pointer("pointerdown",215);
  pointer("pointermove",155);
  pointer("pointerup",155);
  delete strip.setPointerCapture;
  check(Math.abs(strip.scrollLeft-scroll-60)<1,"Freies Ziehen mit der Maus");
  strip.children[0].click();
  g("adjust").click();
  check(!g("adjustments").hidden&&g("choice").hidden&&g("png").hidden,"Anpassen als eigener Schritt");
  g("recrop").click();
  g("ratios").children[1].click();
  await closeCrop("apply");
  const firstCrop=png();
  check(firstCrop!==original,"Quadratischer Layoutzuschnitt");
  g("recrop").click();
  check(g("ratios").children[1].getAttribute("aria-pressed")==="true","Format bleibt ausgewählt");
  await closeCrop("cancel");
  mobile.width=640;mobile.height=320;
  check(footerVisible("toExport") && g("preview").clientHeight>50 && g("adjustments").clientHeight>50,"Vorschau und Einstellungen im Querformat");
  mobile.width=390;mobile.height=844;
  const previewTop=g("preview").getBoundingClientRect().top;
  g("adjustments").scrollTop=500;
  check(g("adjustments").scrollTop>0 && g("preview").getBoundingClientRect().top===previewTop,"Vorschau bleibt beim Scrollen sichtbar");
  check(g("toExport").getBoundingClientRect().bottom<=mobile.clientHeight,"Weiter sichtbar");
  const effect=(key,value)=>g("effects").querySelector('[data-key="'+key+'"][data-value="'+value+'"]');
  check(g("effects").querySelectorAll("button").length===20,"Alle drei Gruppen der Fotogestaltung");
  effect("mount","tape").click();
  check(png()!==firstCrop,"Tape im Generator");
  effect("mount","none").click();
  check(png()===firstCrop,"Befestigung entfernen");
  effect("edge","torn").click();
  effect("mount","clip").click();
  effect("position","left5").click();
  const combined=png();
  g("editTexts").click();
  set(draft("ueberschrift"),"Eins\nZwei\nDrei","input");
  set(draft("unterueberschrift"),"A\nB","input");
  set(draft("kommentar"),"a\nb\nc","input");
  await wait(()=>names.slice(1).some(name=>g("textWarning").textContent.includes(name)),"Alternatives Layout im Dialog");
  check(!g("applyTexts").disabled && !g("textPreview").hidden,"Langer Text mit passender Alternative");
  await closeText("cancelTexts");
  check(combined!==firstCrop && combined===g("preview").toDataURL(),"Kante, Befestigung und Drehung zusammen");
  check(g("effects").querySelectorAll('[aria-pressed="true"]').length===3 &&
    mobile.contentDocument.documentElement.scrollWidth<=390,"Eine Auswahl pro Gruppe ohne Überbreite");
  g("back").click();
  for(let i=0;i<4;i++) g("next").click();
  g("adjust").click();
  check(!logo("backed").hidden && !g("photoSettings").hidden,"Vollbild mit Hinterlegung und Zuschnitt");
  const plain=g("preview").toDataURL();
  const post=()=>g("preview").toDataURL();
  check(textSelected("position","end") && textSelected("background","normal"),"Vollbild mit bisherigen Vorgaben");
  textButton("align","center").click();
  const centered=post();
  textButton("position","start").click();
  const top=post();
  textButton("position","center").click();
  check(centered!==plain && top!==centered && post()!==top,"Ausrichtung und vertikale Position");
  textButton("background","off").click();
  const normal=post();
  textButton("color","inverse").click();
  const inverse=post();
  check(inverse!==normal && !g("textOptions").querySelector('[data-option="color"]').hidden,"Inverse Textfarbe");
  textButton("background","strong").click();
  check(g("textOptions").querySelector('[data-option="color"]').hidden && post()!==inverse,"Stark blendet Invers aus");
  textButton("background","normal").click();
  textButton("position","end").click();
  textButton("align","left").click();
  check(post()===plain,"Normale Hinterlegung stellt Farben wieder her");
  g("back").click();strip.children[5].click();g("adjust").click();
  textButton("background","off").click();
  textButton("align","center").click();
  textButton("position","start").click();
  textButton("color","inverse").click();
  const accents=post();
  g("back").click();strip.children[4].click();g("adjust").click();
  check(post()===plain && textSelected("align","left"),"Textstil je Layout");
  g("back").click();strip.children[5].click();g("adjust").click();
  check(post()===accents && textSelected("color","inverse"),"Einzeltexte behalten Gestaltung");
  g("back").click();strip.children[4].click();g("adjust").click();
  logo("off").click();
  check(selected("off") && png()!==combined && g("preview").toDataURL()!==plain,"Logo global ausblenden");
  logo("backed").click();
  check(selected("backed") && png()===combined && g("preview").toDataURL()!==plain,"Logo hinterlegen");
  g("back").click();strip.children[0].click();g("adjust").click();
  check(selected("on") && logo("backed").hidden && g("photoSettings").contains(g("recrop")) && g("photoSettings").contains(g("effects")),"Logo und Fotogruppe im Fotopost");
  g("back").click();strip.children[4].click();g("adjust").click();
  check(selected("backed"),"Hinterlegung beim Layoutwechsel behalten");
  logo("on").click();
  const coverBefore=g("preview").toDataURL();
  g("recrop").click();
  check(!g("ratios").children.length && g("ratios").textContent.includes("4:5"),"Vollbild mit festem Format");
  dragCrop(.5,.6);
  await closeCrop("apply");
  const coverAfter=g("preview").toDataURL();
  check(coverAfter!==coverBefore,"Vollbild verschieben");
  check(png()===combined && g("effects").hidden,"Anderes Layout behält eigenen Ausschnitt");
  g("toExport").click();
  check(!g("png").hidden && g("adjustments").hidden && g("preview").toDataURL()===strip.children[4].firstChild.toDataURL(),"Exportschritt");
  const download=mobile.contentWindow.HTMLAnchorElement.prototype;
  const originalClick=download.click;
  let url;
  download.click=function(){url=this.href;};
  try{
    g("png").click();
    await wait(()=>url,"PNG-Link");
    const result=await (await fetch(url)).blob();
    const decoded=await createImageBitmap(result);
    check(result.type==="image/png" && decoded.width===1080 && decoded.height===1350,"PNG-Datei");
    const compare=document.createElement("canvas");
    compare.width=1080;compare.height=1350;
    compare.getContext("2d").drawImage(decoded,0,0);
    check(compare.toDataURL()===g("carousel").querySelectorAll("canvas")[4].toDataURL(),"Exportierte Auswahl");
    decoded.close();
  }finally{download.click=originalClick;}
  g("back").click();
  g("editTexts").click();
  const draftTitle="Auf\ndie Bühne!";
  set(draft("ueberschrift"),draftTitle,"input");
  await wait(()=>g("textPreview").toDataURL()!==coverAfter,"Live-Vorschau");
  check(g("ueberschrift").value===fixture.content.ueberschrift && post()===coverAfter,"Entwurf getrennt vom Post");
  await closeText("cancelTexts");
  check(post()===coverAfter && g("ueberschrift").value===fixture.content.ueberschrift,"Textänderung abbrechen");
  g("editTexts").click();
  set(draft("ueberschrift"),draftTitle,"input");
  await closeText("applyTexts");
  check(g("ueberschrift").value===draftTitle && post()!==coverAfter && png()!==combined && !g("adjustments").hidden &&
    g("layoutName").textContent.includes("Vollbild"),"Zeilenumbruch global übernehmen und Layout behalten");
  g("editTexts").click();
  set(draft("ueberschrift"),fixture.content.ueberschrift,"input");
  await closeText("applyTexts");
  check(post()===coverAfter && png()===combined,"Zuschnitte und Fotogestaltung erhalten");
  g("back").click();g("back").click();
  check(!g("entry").hidden && g("ueberschrift").value===fixture.content.ueberschrift,"Zurück behält Daten");
  g("choose").click();
  check(png()===combined && strip.children[4].firstChild.toDataURL()===coverAfter && g("layoutName").textContent.includes("Vollbild"),"Zurück behält Bild und Layout");
  g("back").click();
  g("cropAgain").click();
  g("ratios").children[2].click();
  await closeCrop("apply");
  g("choose").click();
  check(png()!==combined && strip.children[4].firstChild.toDataURL()!==coverAfter,"Neuer Grundzuschnitt gilt für alle Layouts");
  g("back").click();g("ueberschrift").value="X".repeat(90);g("choose").click();
  check(g("choice").hidden && g("message").textContent,"Überlauf");
  g("ueberschrift").value=fixture.content.ueberschrift;
  clickNode("titel");
  const field=key=>e("fields").querySelector('[data-key="'+key+'"]');
  set(field("color"),"rostrot");
  check(e("post").toDataURL()!==original,"Farbe");
  e("undo").click();check(e("post").toDataURL()===original,"Undo");
  e("redo").click();check(e("post").toDataURL()!==original,"Redo");
  e("undo").click();
  const r=e("overlay").getBoundingClientRect();
  e("overlay").dispatchEvent(new MouseEvent("click",{clientX:r.left+r.width*.5,clientY:r.top+r.height*.7}));
  check(e("tree").querySelector(".chosen").dataset.node==="foto","Canvas-Auswahl");
  set(field("edge"),"notebook");
  set(field("mount"),"corners");
  set(field("position"),"right2");
  check(!e("export").disabled && e("post").toDataURL()!==original,"Fotogestaltung im Konfigurator");
  e("undo").click();e("undo").click();e("undo").click();
  check(e("post").toDataURL()===original,"Fotogestaltung zurücknehmen");
  e("up").click();
  check(e("post").toDataURL()!==original,"Umsortieren");
  e("undo").click();
  clickNode("post");e("kind").value="container";e("add").click();
  check(e("export").disabled,"Leerer Container");
  clickNode("kommentar");set(e("parent"),"container");
  check(e("tree").lastChild.dataset.node==="kommentar","Verschachteln");
  e("undo").click();e("undo").click();
  check(e("post").toDataURL()===original,"Wiederherstellung");
  const anchor=desktop.contentWindow.HTMLAnchorElement.prototype;
  const click=anchor.click;
  let exported;
  anchor.click=function(){exported=this.href;};
  try {e("export").click();} finally {anchor.click=click;}
  const exportedRecipe=await (await fetch(exported)).json();
  check(exportedRecipe.id==="fotopost" && !exportedRecipe.content,"JSON ohne Testinhalte");
  const invalid=new File(["{}"],"fehler.json",{type:"application/json"});
  upload(e("file"),invalid);await wait(()=>!e("notice").hidden,"Ungültiger Import");
  check(e("post").toDataURL()===original,"Ungültiger Import bewahrt Layout");
  const recipe=await (await fetch("../public/templates/akzente.v1.json")).blob();
  upload(e("file"),new File([recipe],"layout.json",{type:"application/json"}));
  await wait(()=>e("name").textContent.includes("Textstreifen"),"JSON importieren");
  check(!e("export").disabled,"Import rendern");
  check(field("align").checked && field("position").checked && field("background").checked && field("color").checked,"Freigaben im Vollbildlayout");
  field("background").click();
  check(!field("color") && !e("export").disabled,"Ohne Freigabe der Hinterlegung entfällt Invers");
  anchor.click=function(){exported=this.href;};
  try {e("export").click();} finally {anchor.click=click;}
  const edited=await (await fetch(exported)).json();
  check(edited.editable.post.textOptions.join()==="align,position","Exportierte Textfreigaben");
  set(e("templates"),"0");
  check(e("test").getBoundingClientRect().top>e("stage").getBoundingClientRect().top,"Testinhalte unten");
  const toggle=e("fields").querySelector('[data-key="on"]');
  toggle.click();
  check(field("min") && field("min").value==="0.85","Textskalierung freigeben");
  e("undo").click();
  e("fields").querySelector("button").click();
  check(!e("variant").hidden && e("variant").value==="Variante 1","Neue Variante");
  set(field("schnabelgold"),"rostrot");
  check(e("post").toDataURL()!==original,"Farbvariante anwenden");
  e("undo").click();e("undo").click();
  anchor.click=()=>{};
  try {e("export").click();} finally {anchor.click=click;}
  e("new").click();
  check(!e("export").disabled && e("tree").children.length===2,"Neue Vorlage");
  e("kind").value="foto";e("add").click();
  check(!e("export").disabled && field("fit"),"Foto ergänzt");
  e("remove").click();
  check(e("tree").children.length===2,"Element entfernt");
  e("undo").click();
  check(e("tree").children.length===3,"Entfernung rückgängig");
  anchor.click=()=>{};
  try {e("export").click();} finally {anchor.click=click;}
  set(e("templates"),"0");
  if("serviceWorker" in mobile.contentWindow.navigator){
    await wait(()=>g("offline").textContent.includes("Offline verfügbar"),"Service Worker");
    check(g("build").textContent==="lokal","Lokale Build-Anzeige");
    const cache=await caches.open((await caches.keys()).find(key=>key.startsWith("frack-post-")));
    check(await cache.match("../apps/post-generator/") && await cache.match("../public/templates/fotopost.v1.json") &&
      await cache.match("../public/assets/decorations/torn-edge.svg") && await cache.match("../packages/renderer/decorations.js"),"Offline-Cache");
  }
  g("choose").click();
  g("adjust").click();g("toExport").click();g("restart").click();
  check(!g("home").hidden && g("editor").hidden,"Neuer Post führt zur Moduswahl");
  g("freePost").click();
  check(!g("entry").hidden && !g("ueberschrift").value && g("thumb").hidden && !strip.children.length,"Neuer Post");
  check(defaults(),"Vorauswahl für neuen Post");
  output.textContent="OK · "+count+" Prüfungen";
}
test().catch(error=>{output.textContent="Fehler: "+error.message+" "+error.stack;});
