import {store} from "../apps/post-generator/drafts.js";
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
  check(mobile.contentDocument.documentElement.scrollWidth<=390,"Überbreite Eingabe");
  check(desktop.contentDocument.documentElement.scrollWidth<=1320,"Überbreite Editor");
  const original=e("post").toDataURL();
  const fixture=await (await fetch("fixtures/fotopost.json")).json();
  check(g("elements").querySelectorAll("input:checked").length===5,"Alle fünf Elemente vorausgewählt");
  clickField("kommentar");
  check(g("kommentar").hidden,"Fließtext ausblenden");
  clickField("kommentar");
  for(const key of ["ueberschrift","unterueberschrift","kommentar"]) g(key).value=fixture.content[key];
  clickField("foto");g("choose").click();
  check(g("carousel").children.length===1 && !g("choice").hidden,"Textpost");
  g("back").click();clickField("foto");
  upload(g("file"),new File([await (await fetch("fixtures/testbild.svg")).blob()],"foto.svg",{type:"image/svg+xml"}));
  await wait(()=>g("crop").open,"Crop");
  g("apply").click();
  await wait(()=>!g("thumb").hidden,"Bildübernahme");
  g("choose").click();
  check(g("carousel").children.length===4,"Vier Bildlayouts: "+g("message").textContent);
  check(mobile.contentDocument.documentElement.scrollWidth<=390,"Überbreite Carousel");
  const png=()=>g("carousel").querySelector("canvas").toDataURL();
  check(png()===original,"Identischer Post in Editor und Generator");
  check(g("finish").hidden && g("png").hidden,"Nur Layoutauswahl");
  const strip=g("carousel");
  strip.scrollLeft=strip.children[1].offsetLeft-strip.children[0].offsetLeft+20;
  const scroll=strip.scrollLeft;
  await wait(()=>g("layoutName").textContent==="Foto oben","Auswahl durch Scrollen");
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
  set(g("decoration"),"tape");
  check(png()!==original,"Tape im Generator");
  set(g("decoration"),"none");
  g("back").click();
  g("next").click();g("next").click();
  g("adjust").click();
  check(!g("backdrop").parentElement.hidden,"Logo-Hintergrund verfügbar");
  g("toExport").click();
  check(!g("png").hidden && g("adjustments").hidden && g("preview").toDataURL()===strip.children[2].firstChild.toDataURL(),"Exportschritt");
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
    check(compare.toDataURL()===g("carousel").querySelectorAll("canvas")[2].toDataURL(),"Exportierte Auswahl");
    decoded.close();
  }finally{download.click=originalClick;}
  g("back").click();g("back").click();g("back").click();
  check(!g("entry").hidden && g("ueberschrift").value===fixture.content.ueberschrift,"Zurück behält Daten");
  g("menu").click();
  check(!g("actions").hidden,"Entwurfsmenü");
  g("saveDraft").click();
  await wait(()=>g("message").textContent.includes("gesichert"),"IndexedDB");
  g("ueberschrift").value="";
  g("menu").click();g("open").click();
  await wait(()=>g("drafts").open,"Entwürfe");
  g("list").querySelector("button").click();
  await wait(()=>!g("drafts").open,"Entwurf laden");
  await store("delete",Number(g("saveDraft").dataset.saved));
  g("choose").click();
  check(png()===original && g("layoutName").textContent.includes("Vollbild"),"Entwurf mit Bild und Layout");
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
  await wait(()=>e("name").textContent.includes("Einzeltexte"),"JSON importieren");
  check(!e("export").disabled,"Import rendern");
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
    const cache=await caches.open((await caches.keys()).find(key=>key.startsWith("frack-post-")));
    check(await cache.match("../apps/post-generator/") && await cache.match("../public/templates/fotopost.v1.json"),"Offline-Cache");
  }
  g("choose").click();
  output.textContent="OK · "+count+" Prüfungen";
}
test().catch(error=>{output.textContent="Fehler: "+error.message+" "+error.stack;});
