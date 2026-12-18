import {logoFiles,createMotif,dimensions,geometry,paint,penWidth} from "../packages/renderer/motifs.js";

export async function testDeko(mobile,check){
  const doc=mobile.contentDocument;
  const g=id=>doc.getElementById(id);
  const nav=doc.querySelectorAll(".steps button");
  const png=()=>g(g("toolDialog").open?"toolPreview":"preview").toDataURL();
  const colors=(await (await fetch("../public/data/ci.json")).json()).colors;
  const item=createMotif(3,0,0,colors);
  await doc.fonts.ready;
  const initial=dimensions(item);
  item.text+="\n\nX";
  check(dimensions(item).h>initial.h && dimensions(item).w===initial.w,"Manuelle Umbrüche und Leerzeilen");
  item.w=initial.w+100;
  item.text="";
  check(dimensions(item).w===item.w && dimensions(item).h===initial.h,"Manuelle Mindestbreite");
  const probe=doc.createElement("canvas").getContext("2d");
  const ticket=createMotif(5,0,0,colors);
  for(const text of ["A","Ein sehr langer Veranstaltungstitel","Eintritt\nheute"]){
    ticket.text=text;
    for(const width of [0,1400]){
      ticket.w=width;
      const {detail,w,h,textX}=geometry(ticket);
      check(probe.isPointInStroke(detail,h-w/2,0) && textX===h/2,"Quadratischer Ticketabriss und zentrierter Text");
    }
    const voice=createMotif(11,0,0,colors);
    voice.text=text;
    const {w,h}=dimensions(voice);
    for(const [x,y] of [[w/2,0],[-w/2,0],[0,h/2],[0,-h/2]]){
      voice.target={x:x*2,y:y*2};
      check(probe.isPointInStroke(geometry(voice).path,x,y),"Pfeilansatz an der zugewandten Textseite");
    }
  }
  const bubble=createMotif(8,0,0,colors);
  bubble.text="Na sowas!\nHeute schon?";
  for(const [x,y] of [[450,0],[-450,0],[0,350],[0,-350]]){
    bubble.target={x,y};
    const {path,w,h}=geometry(bubble);
    check(probe.isPointInStroke(path,x,y) && probe.isPointInPath(path,0,0) &&
      !probe.isPointInPath(path,-w/2+1,-h/2+1),"Sprechblase mit versetzten Ecken und beweglicher Spitze");
  }
  const base=png();
  const add=type=>{
    g("dekoAdd").click();
    g("dekoList").querySelector('[data-type="'+type+'"]').click();
  };
  const input=value=>{
    g("dekoText").value=value;
    g("dekoText").dispatchEvent(new Event("input"));
  };
  check(nav.length===3 && !g("handles").hidden && g("handles").clientHeight>250,"Deko-Arbeitsfläche");
  g("dekoAdd").click();
  const types=[...g("dekoList").querySelectorAll("[data-type]")].map(b=>+b.dataset.type);
  check(types.length===31 && !types.some(t=>[21,26,28].includes(t)),"31 freigegebene Motive");
  g("closeDeko").click();
  const previewHeight=()=>g("toolPreview").getBoundingClientRect().height;
  const initialHeight=previewHeight();
  const rect=id=>g(id).getBoundingClientRect();
  const positions=()=>["dekoAdd","dekoLayers"].map(id=>[rect(id).left,rect(id).top]).join();
  const initialPositions=positions();
  const tools=[...g("dekoTools").querySelectorAll(".dekoBar button")];
  const aligned=()=>tools.length===6 && tools.every(button=>{
    const box=button.getBoundingClientRect();
    return box.top===rect("dekoAdd").top && box.width>=44 && box.height>=44 &&
      button.scrollWidth<=button.clientWidth+1 && button.scrollHeight<=button.clientHeight+1;
  });
  check(aligned() && tools.slice(2).every(b=>b.disabled),"Sechs feste Werkzeuge ohne Auswahl");
  for(const type of types){
    add(type);
    check(g("dekoText").hidden===(type>11),"Automatischer Textmodus "+type);
    if(type<=11) g("finishDekoText").click();
    check(positions()===initialPositions && aligned(),"Feste Werkzeugpositionen für Motiv "+type);
    check(previewHeight()===initialHeight && g("handles").clientHeight===g("toolPreview").clientHeight,"Stabile Vorschau für Motiv "+type);
    check(!g("dekoDelete").disabled && g("dekoEdit").disabled===(type>11),"Werkzeuge "+type);
    check(g("dekoInk").disabled===![2,6,7].includes(type) &&
      g("dekoColor").disabled===!!(logoFiles[type] || [8,9].includes(type)),"Farben "+type);
    if(logoFiles[type]){
      const url="../public/assets/logos/"+logoFiles[type];
      const image=new Image();
      image.src=url;
      await image.decode();
      const motif=createMotif(type,0,0,colors,{[type]:image});
      check(motif.proportional && Math.abs(motif.w/motif.h-image.naturalWidth/image.naturalHeight)<.001,"Logoproportionen "+type);
      check(png()!==base,"Sichtbares Logo "+type);
      const handles=g("handles");
      const scale=Math.min(handles.clientWidth/1080,handles.clientHeight/1350);
      const y=handles.clientHeight/2-Math.max(27,motif.h*scale/2)-32;
      const pixel=handles.getContext("2d").getImageData(handles.width/2,y*handles.height/handles.clientHeight,1,1);
      check(pixel.data[3]===0,"Kein Drehgriff beim Logo "+type);
      const sample=doc.createElement("canvas");
      sample.width=sample.height=560;
      const ctx=sample.getContext("2d");
      paint(ctx,{...motif,x:280,y:280},colors);
      const upright=sample.toDataURL();
      ctx.clearRect(0,0,560,560);
      paint(ctx,{...motif,x:280,y:280,angle:Math.PI/2},colors);
      check(sample.toDataURL()===upright,"Logo bleibt im Renderer aufrecht "+type);
      if("serviceWorker" in mobile.contentWindow.navigator) check(await caches.match(url),"Logo offline "+type);
      g("dekoDelete").click();
      continue;
    }
    const motif=createMotif(type,220,210,colors);
    const canvas=doc.createElement("canvas");
    canvas.width=440;canvas.height=420;
    const ctx=canvas.getContext("2d");
    if(type<=11) motif.text="Hey!";
    paint(ctx,motif,colors);
    check(ctx.getImageData(0,0,440,420).data.some(v=>v),"Sichtbares Motiv "+type);
    g("dekoDelete").click();
  }
  check(base===png(),"Entfernen stellt den unveränderten Post wieder her");
  for(const type of Object.keys(logoFiles)) add(type);
  const withLogos=png();
  g("applyTool").click();
  g("toExport").click();
  nav[0].click();
  nav[1].click();
  g("toDeko").click();
  check(!g("handles").hidden && png()===withLogos,"Deko-Editor nach Schrittwechsel mit Logos erneut öffnen");
  g("dekoLayers").click();
  g("dekoList").querySelector(".layerRow").lastChild.click();
  g("dekoDelete").click();
  g("cancelTool").click();
  check(png()===withLogos,"Abbrechen stellt Logo wieder her");
  g("toDeko").click();
  for(const type of Object.keys(logoFiles)){
    g("dekoLayers").click();
    g("dekoList").querySelector(".layerRow").lastChild.click();
    g("dekoDelete").click();
  }
  g("applyTool").click();
  check(png()===base,"Übernehmen entfernt Logos");
  g("toDeko").click();
  const tracks=createMotif(30,0,0,colors);
  const footprints=geometry(tracks).path;
  check(Array.from({length:6},(_,i)=>probe.isPointInPath(footprints,(i-2.5)*tracks.w/6,(i%2?1:-1)*25.6)).every(Boolean),"Sechs Fußabdrücke auf der Standardstrecke");
  tracks.w=1;
  check(geometry(tracks).path && penWidth>0,"Sehr kurze Pinguinspur");
  add(2);
  check(g("dekoText").value==="[Text eingeben]","Platzhalter");
  const dialog=g("toolDialog"),field=g("dekoText"),done=g("finishDekoText");
  const originalHeight=initialHeight;
  check(doc.activeElement===field && field.selectionEnd===field.value.length && field.selectionStart===0,"Platzhalter fokussiert und markiert");
  check(dialog.open && done.offsetHeight && !g("applyTool").offsetHeight && !g("cancelTool").offsetHeight &&
    !g("handles").offsetHeight && !g("dekoAdd").offsetHeight,"Texteingabe ohne Editoraktionen");
  input("Bühne\nfrei");
  const gold=png();
  check(gold!==base && g("preview").toDataURL()===base,"Live-Text nur in der Arbeitskopie");
  done.click();
  check(dialog.open && previewHeight()===originalHeight && field.hidden && field.value==="Bühne\nfrei" &&
    png()===gold && g("applyTool").offsetHeight,"Fertig erhält Editor, Auswahl und mehrzeiligen Text");
  g("dekoEdit").click();
  input("Verwerfen");
  g("cancelDekoText").click();
  check(dialog.open && png()===gold && field.hidden,"Nur Textänderung verwerfen");
  g("dekoEdit").click();
  input("Zurück");
  dialog.dispatchEvent(new Event("cancel",{cancelable:true}));
  check(dialog.open && !done.offsetHeight && png()===gold,"Zurück beendet zuerst die Texteingabe");
  const view=mobile.contentWindow.visualViewport;
  if(view){
    g("dekoEdit").click();
    try{
      Object.defineProperty(view,"height",{configurable:true,value:420});
      view.dispatchEvent(new Event("resize"));
      check(rect("finishDekoText").bottom<420 && done.offsetHeight && previewHeight()<originalHeight,
        "Fertig oberhalb der Bildschirmtastatur");
    }finally{
      delete view.height;
      view.dispatchEvent(new Event("resize"));
    }
    check(done.offsetHeight && dialog.open && !field.hidden && !g("applyTool").offsetHeight,
      "Nach dem Schließen der Tastatur bleibt der Textmodus aktiv");
    done.click();
  }
  g("dekoInk").click();
  const palette=g("dekoColors");
  check(palette.open && palette.children.length===4 && palette.querySelectorAll("[aria-pressed=true]").length===1 &&
    previewHeight()===originalHeight,"Palette über der stabilen Vorschau");
  palette.click();
  check(!palette.open && png()===gold,"Außerhalb schließen ohne Farbänderung");
  g("dekoInk").click();
  palette.lastChild.click();
  check(!palette.open && gold!==png(),"Separate Schriftfarbe");
  const red=png();
  g("dekoColor").click();
  palette.lastChild.click();
  check(red!==png(),"Separate Konturfarbe");
  g("dekoDelete").click();
  add(10);input("");done.click();
  check(png()===base,"Leere Second Voice");
  g("dekoLayers").click();
  g("dekoList").querySelector(".layerRow button:last-child").click();
  g("dekoEdit").click();input("Zurück");done.click();
  check(png()!==base,"Leeres Element über Ebenen wiederhergestellt");
  g("dekoDelete").click();

  add(20);
  add(22);
  const overlay=g("handles");
  function drag(x,y,dx,dy){
    const box=overlay.getBoundingClientRect();
    const cx=box.left+box.width/2+x,cy=box.top+box.height/2+y;
    for(const name of ["pointerdown","pointermove","pointerup"]){
      const start=name==="pointerdown";
      overlay.dispatchEvent(new mobile.contentWindow.PointerEvent(name,{
        clientX:cx+(start?0:dx),clientY:cy+(start?0:dy),pointerId:17,pointerType:"touch"
      }));
    }
  }
  const centered=png();
  drag(0,0,40,75);
  check(centered!==png(),"Herz verschoben");
  const moved=png();
  const s=Math.min(overlay.clientWidth/1080,overlay.clientHeight/1350);
  drag(40,75-135*s-32,40,20);
  check(moved!==png(),"Drehgriff");
  const rotated=png();
  const Pointer=mobile.contentWindow.PointerEvent;
  g("dekoLayers").click();
  const list=g("dekoList");
  check(list.children[0].textContent.includes("Herz") && list.children[2].textContent.includes("Textmarker"),"Standardebenen");
  const divider=list.children[1].getBoundingClientRect();
  list.firstChild.firstChild.dispatchEvent(new Pointer("pointerdown",{pointerId:18,pointerType:"touch"}));
  for(const name of ["pointermove","pointerup"]){
    list.dispatchEvent(new Pointer(name,{pointerId:18,pointerType:"touch",clientY:divider.bottom+1}));
  }
  check(list.children[1].textContent.includes("Herz"),"Über feste Gruppe verschieben");
  list.children[1].firstChild.dispatchEvent(new KeyboardEvent("keydown",{key:"ArrowUp"}));
  list.children[0].lastChild.click();
  check(png()===rotated,"Auswahl und Anfasser außerhalb des PNG");
  g("applyTool").click();
  g("toExport").click();
  check(g("handles").hidden && png()===rotated,"Export mit Deko");
  const link=mobile.contentWindow.HTMLAnchorElement.prototype;
  const original=link.click;
  let resolve;
  const url=new Promise(done=>{resolve=done;});
  link.click=function(){resolve(this.href);};
  try{
    g("png").click();
    const blob=await (await fetch(await url)).blob();
    const image=await createImageBitmap(blob);
    const copy=doc.createElement("canvas");
    copy.width=image.width;copy.height=image.height;
    copy.getContext("2d").drawImage(image,0,0);
    image.close();
    check(copy.toDataURL()===rotated,"Gespeicherte PNG-Datei mit Deko entspricht der Vorschau");
  }finally{link.click=original;}
  nav[1].click();
  g("toDeko").click();
  g("dekoLayers").click();
  list.querySelector(".layerRow").lastChild.click();
  g("dekoDelete").click();
  check(png()!==rotated,"Übernommenes Motiv im Editor löschen");
  add(13);
  g("cancelTool").click();
  check(png()===rotated && !g("dekoSummary").hidden,"Abbrechen stellt Dekorationen wieder her");
  nav[0].click();
  const story=g("postType").lastElementChild;
  story.click();
  check(g("formatDialog").open && png()===rotated,"Formatwechsel wartet");
  g("formatDialog").querySelector("button").click();
  check(g("preview").height===1350 && png()===rotated,"Abbrechen erhält Deko");
  story.click();g("formatApply").click();
  g("choose").click();
  check(g("preview").height===1920,"Formatwechsel bestätigt");
  g("toDeko").click();g("dekoLayers").click();
  check(!list.querySelector(".layerRow"),"Alle Dekorationen gelöscht");
  g("closeDeko").click();
  add(13);
  const storyScale=Math.min(overlay.clientWidth/1080,overlay.clientHeight/1920);
  const curved=png();
  drag(0,Math.max(26,85*storyScale),0,44);
  check(png()!==curved,"Krümmung am Mittelgriff ändern");
  const bent=png();
  drag(220*storyScale,0,55,14);
  check(png()!==bent,"Endpunkt des Pfeils");
  g("dekoDelete").click();
  add(11);input("Heute!");done.click();
  const targetScale=Math.min(overlay.clientWidth/1080,overlay.clientHeight/1920);
  const comment=png();
  drag(240*targetScale,220*targetScale,32,14);
  check(png()!==comment,"Ziel der Second Voice");
  mobile.width=320;mobile.height=480;
  check(g("dekoTools").scrollWidth<=g("dekoTools").clientWidth && overlay.clientHeight>=60,"Werkzeuge bei 320 × 480");
  const compactHeight=previewHeight();
  add(7);
  done.click();
  for(const width of [320,360,390]){
    mobile.width=width;
    check(aligned(),"Alle sechs Beschriftungen passen bei "+width+" px");
    g("dekoColor").click();
    check(rect("dekoColors").right<=width && rect("dekoColors").left>=0 && rect("dekoColors").bottom<=rect("dekoColor").top,
      "Palette passt über die Leiste bei "+width+" px");
    palette.click();
  }
  mobile.width=320;
  check(previewHeight()===compactHeight && g("dekoTools").scrollHeight<=g("dekoTools").clientHeight,"Banner passt ohne Sprung bei 320 × 480");
  g("dekoDelete").click();
  check(previewHeight()===compactHeight,"Stabile Story-Vorschau ohne Auswahl");
  mobile.width=390;mobile.height=844;
  g("applyTool").click();
  g("toExport").click();
  check(!g("png").hidden && g("preview").height===1920,"Story mit Second Voice");
}
