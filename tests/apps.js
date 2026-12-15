import {announcementBlock} from "../apps/post-generator/announcement.js";
import {testFreePost} from "./free-post.js";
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
  await wait(()=>g("eventList").children.length===data.length,"JSON-Termine");
  const steps=mobile.contentDocument.querySelectorAll(".steps button:not([hidden])");
  check(steps.length===3 && steps[1].textContent==="2Anpassen" && steps[2].textContent==="3Export","Drei Schritte");
  const footer=mobile.contentDocument.querySelector("footer");
  check(footer.hidden && steps[1].disabled && steps[2].disabled,"Terminliste ohne Weiterbutton");
  const preview=()=>g("preview").toDataURL();
  const events=[...data].sort((a,b)=>a.datum.localeCompare(b.datum));
  for(const [i,card] of [...g("eventList").children].entries()){
    g("events").scrollTop=card.offsetTop;
    const scroll=g("events").scrollTop;
    card.click();
    await wait(()=>!g("png").hidden,"Listentermin direkt im Export");
    check(g("eventForm").hidden && !g("editEvent").hidden && !steps[1].disabled,"Bearbeiten optional");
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
      const initial=preview();
      set(g("eventTitle"),"Abend\nmit Impro","input");
      const edited=preview();
      check(edited!==initial,"Live-Umbruch");
      set(g("eventScale"),85,"input");
      check(preview()!==edited && g("eventPercent").textContent==="85 %","Schriftgröße");
      set(g("eventTitle"),"X".repeat(100),"input");
      check(steps[2].disabled && g("toExport").disabled && g("message").textContent,"Überlauf");
      set(g("eventTitle"),"Abend\nmit Impro","input");
    }
    g("back").click();
    check(!g("events").hidden && g("events").scrollTop===scroll && mobile.contentDocument.activeElement===card,"Scrollposition und Fokus erhalten");
  }
  g("events").scrollTop=0;
  g("manual").click();
  mobile.width=320;
  await wait(()=>!g("eventForm").hidden,"Daten selbst eingeben");
  check(g("eventForm").scrollWidth<=320 && g("eventDate").value && g("eventType").value==="Improshow","Vorgaben und schmale Ansicht");
  check(!footer.hidden && g("toExport").disabled && steps[2].disabled && !g("preview").hidden,"Platzhalter nur in Vorschau");
  set(g("eventTitle"),"  ","input");
  check(g("toExport").disabled && steps[2].disabled,"Leerzeichen reichen nicht");
  set(g("eventDate"),"");
  set(g("eventTitle"),"Frack / Bühne");
  check(g("toExport").disabled && steps[2].disabled,"Datum erforderlich");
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
  g("back").click();
  check(!g("eventForm").hidden && g("eventType").value==="Improlangform","Manuelle Angaben erhalten");
  if(events.length){
    steps[0].click();
    g("eventList").firstChild.click();
    await wait(()=>!g("editEvent").hidden,"Termin wieder öffnen");
    g("editEvent").click();
    check(g("eventTitle").value==="Abend\nmit Impro" && g("eventScale").value==="85","Entwürfe je Termin");
    set(g("eventTitle"),"","input");
    g("back").click();
    g("eventList").firstChild.click();
    await wait(()=>!g("eventForm").hidden,"Unvollständiger Entwurf");
    check(g("toExport").disabled && steps[2].disabled,"Ungültigen Entwurf vor Export bearbeiten");
  }
  g("homeBack").click();
  check(!g("eventTitle").value && g("eventForm").hidden,"Termin zurückgesetzt");
  mobile.width=390;
}

async function test(){
  await wait(()=>g("choose")&&!g("choose").disabled&&e("export")&&!e("export").disabled,"Start");
  await testFreePost(check);
  check(!g("home").hidden && g("editor").hidden && !g("announcement").disabled,"Moduswahl beim Start");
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
  await testAnnouncements();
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
  set(draft("ueberschrift"),"Zeile\n".repeat(40),"input");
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
    check(!g("choice").hidden && g("photoLayout").hidden,"Standardtext mit "+(separator===" "?"automatischem":"manuellem")+" Umbruch");
    g("back").click();
  }
  const nav=mobile.contentDocument.querySelectorAll(".steps button");
  const select=(key,value)=>g(key).querySelector('[value="'+value+'"]').click();
  const png=()=>g("preview").toDataURL();
  clickField("ueberschrift");
  g("kommentar").value="Nur Fließtext";
  nav[3].click();
  check(!g("png").hidden && g("photoSettings").hidden,"Direktexport ohne Überschrift oder Foto");
  nav[1].click();
  const logoLabels=()=>[...g("logoMode").children].filter(b=>!b.hidden).map(b=>b.textContent).join();
  check(logoLabels()==="Ohne,Mit Logo","Logo beim Textpost");
  check(g("photoLayout").hidden && !g("choice").hidden,"Textpost ohne Fotosteuerung");
  check(g("postType").querySelector('[aria-pressed=true]').value==="feed","Feed als Vorgabe");
  select("postType","story");
  check(g("preview").width===1080 && g("preview").height===1920,"Story ohne Foto");
  select("postType","feed");
  nav[0].click();
  clickField("ueberschrift");
  for(const key of ["ueberschrift","unterueberschrift","kommentar"]) g(key).value=fixture.content[key];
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

  check(!g("choice").hidden,"Layout sichtbar "+g("message").textContent);
  for(const mode of ["classic","edge","full"]){
    select("photoMode",mode);
    check(logoLabels()===(mode==="classic"?"Ohne,Mit Logo":"Ohne,Overlay,Hinterlegt"),"Logooptionen "+mode);
    check(g("textPosition").hidden===(mode==="full"),"Positionsauswahl "+mode);
    check(g("balance").valueAsNumber===(mode==="full"?1:.5),"Standardwert "+mode);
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
  check(g("logoMode").querySelector('[aria-pressed="true"]').textContent==="Mit Logo","Hinterlegt wird als Mit Logo angezeigt");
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
  g("adjust").click();
  g("recrop").click();
  check(g("ratios").children.length===6 && g("ratios").firstChild.textContent==="Frei","Klassisch mit freiem Zuschnitt");
  g("ratios").children[2].click();
  await closeCrop("apply");
  g("recrop").click();
  check(g("ratios").children[2].getAttribute("aria-pressed")==="true","Klassisches Format erhalten");
  await closeCrop("cancel");
  const beforeScale=png();
  set(g("scale"),85,"input");
  check(png()!==beforeScale,"Schriftgröße");
  set(g("scale"),100,"input");
  const firstCrop=png();
  check(firstCrop===beforeScale,"Schriftgröße zurücksetzen");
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

  check(combined!==firstCrop,"Kante, Befestigung und Drehung zusammen");
  g("editTexts").click();
  set(draft("ueberschrift"),"Eins\nZwei\nDrei","input");
  await closeText("applyTexts");
  check(g("ueberschrift").value==="Eins\nZwei\nDrei" && png()!==combined,"Text übernehmen");
  nav[0].click();
  g("ueberschrift").value=fixture.content.ueberschrift;
  g("choose").click();
  check(png()===combined && g("balance").value==="0.3","Einstellungen erhalten");
  select("photoMode","full");
  g("adjust").click();
  check(textSelected("background","normal") && !textButton("position","end"),"Vollbild mit Hinterlegung");
  const plain=png();
  textButton("align","right").click();
  check(textSelected("align","right") && png()!==plain,"Rechtsbündiger Text");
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
  g("recrop").click();
  check(!g("ratios").children.length && g("ratios").textContent.includes("4:5"),"Vollbild mit festem Format");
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
    const result=await (await fetch(url)).blob();
    const decoded=await createImageBitmap(result);
    check(result.type==="image/png" && decoded.width===1080 && decoded.height===1350,"PNG-Datei");
    const compare=document.createElement("canvas");
    compare.width=1080;compare.height=1350;
    compare.getContext("2d").drawImage(decoded,0,0);
    check(compare.toDataURL()===coverAfter,"Exportierte Auswahl");
    decoded.close();
    nav[1].click();
    select("postType","story");
    for(const mode of ["classic","edge","full"]){
      select("photoMode",mode);
      check(!g("message").textContent && g("preview").height===1920,"Story mit "+mode);
    }
    g("adjust").click();
    g("recrop").click();
    check(g("ratios").textContent.includes("9:16"),"Vollbildzuschnitt für Story");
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
  nav[3].click();
  check(!g("entry").hidden && g("message").textContent.includes("passt nicht"),"Überlauf");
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
    check(await cache.match("../public/data/auftritte.json") && await cache.match("../public/assets/backgrounds/background.png") && await cache.match("../apps/post-generator/announcement.js") && await cache.match("../apps/post-generator/") && await cache.match("../packages/layout-engine/free-post.js") &&
      await cache.match("../public/assets/decorations/torn-edge.svg") && await cache.match("../packages/renderer/decorations.js"),"Offline-Cache");
  }
  g("choose").click();
  g("adjust").click();g("toExport").click();g("restart").click();
  check(!g("home").hidden && g("editor").hidden,"Neuer Post führt zur Moduswahl");
  g("freePost").click();
  check(!g("entry").hidden && !g("ueberschrift").value && g("thumb").hidden,"Neuer Post");
  check(defaults(),"Vorauswahl für neuen Post");
  output.textContent="OK · "+count+" Prüfungen";
}
test().catch(error=>{output.textContent="Fehler: "+error.message+" "+error.stack;});
