import {effectGroups} from "../../packages/shared/modifiers.js";
import {announcement,arrangeEvents,localDay,loadAnnouncements,prepareAnnouncement,printResolution} from "./announcement.js";
import {setupUpdates} from "./pwa.js";
import { $, studio, roles, orientation, picture, editCrop, download } from "../../packages/shared/studio.js";
import {textMenu,editTexts} from "./text.js";
import {effectMenu} from "./effects.js";

import {freePost,defaults} from "../../packages/layout-engine/free-post.js";

import {decorationEditor} from "./deko.js";
import {draw} from "../../packages/renderer/canvas.js";

let eventMode=false;
let app,photo,crop,post,request=0,step=0;
function initialState(){
  return {
    postType:"feed",photoMode:"classic",textPosition:"top",logoMode:"on",balances:{...defaults},
    spaces:{},layers:[null],crops:{},scale:100,modifiers:{edge:"none",mount:"none",position:"none"},
    text:{align:"left",background:"normal",color:"normal"}
  };
}
let state=initialState();
const dekoEditor=decorationEditor(()=>state.layers,()=>app,()=>{
  draw(post.canvas,post.scene,state.layers,app.ci.colors);
});
const active=new Set();
const steps=[...document.querySelectorAll(".steps button")];
function note(text="",error=false){
  if(tool){$("toolWarning").textContent=text;return;}
  $("message").textContent=text;
  $("message").classList.toggle("error",error);
}
function report(e){note(e.message,true);}
function input(){
  const data={};
  for(const key of Object.keys(roles)){
    if(active.has(key)) data[key]=$(key).value.trim();
  }
  if(photo) data.foto={crop};
  return data;
}

const optionalTexts=$("elements").querySelectorAll(".addText");
function fieldError(field,message){
  const hint=$(field.id+"Error");
  if(hint.textContent===message) return;
  hint.textContent=message;
  field.setAttribute("aria-invalid",String(!!message));
  if(message) field.setAttribute("aria-describedby",hint.id);
  else field.removeAttribute("aria-describedby");
}
function clearTextErrors(){
  fieldError($("ueberschrift"),"");
}
$("ueberschrift").oninput=clearTextErrors;

function setOptionalText(add,visible){
  const key=add.getAttribute("aria-controls");
  const heading=$(key).labels[0].parentElement;
  add.hidden=visible;
  heading.hidden=$(key).hidden=!visible;
  if(visible) active.add(key);
  else{
    active.delete(key);
    $(key).value="";
  }
}
function resetFields(){
  clearTextErrors();
  active.clear();
  active.add("ueberschrift");
  for(const add of optionalTexts) setOptionalText(add,false);
  updateInput();
}
for(const add of optionalTexts){
  const field=$(add.getAttribute("aria-controls"));
  const label=field.labels[0];
  add.onclick=()=>{
    setOptionalText(add,true);
    field.focus();
  };
  label.parentElement.querySelector("button").onclick=()=>{
    if(field.value.trim() && !confirm(label.textContent+" und den eingegebenen Text entfernen?")) return;
    setOptionalText(add,false);
    add.focus();
    note();
  };
}
function updateInput(){
  $("thumb").hidden=!photo;
  if(photo){
    const mini=$("mini");
    const {x,y,width,height}=crop;
    const w=photo.naturalWidth,h=photo.naturalHeight;
    const scale=300/Math.max(w*width,h*height);
    mini.width=Math.max(1,Math.round(w*width*scale));
    mini.height=Math.max(1,Math.round(h*height*scale));
    mini.getContext("2d").drawImage(photo,x*w,y*h,width*w,height*h,0,0,mini.width,mini.height);
    $("cropAgain").title="Ausschnitt ändern · "+({square:"Quadratisch",portrait:"Hochformat",landscape:"Querformat"})[orientation(photo,crop)];
  }
}
$("removePhoto").onclick=()=>{
  request++;picking=false;photo=crop=undefined;
  clearLayoutCrops();
  updateInput();note();
};
let picking=false;
$("pick").onclick=()=>{
  picking=true;
  $("file").click();
};
$("file").oncancel=()=>{picking=false;};
$("file").onchange=async e=>{
  const selected=e.target.files[0];
  e.target.value="";
  if(!selected){picking=false;return;}
  const id=++request;
  try{
    const img=await picture(selected);
    if(id!==request) return;
    photo=img;
    crop={x:0,y:0,width:1,height:1};
    clearLayoutCrops();
    updateInput();note();
  }catch(e){report(e);}
  finally{if(id===request) picking=false;}
};
function clearLayoutCrops(){
  state.crops={};
}
$("cropAgain").onclick=()=>editCrop(photo,crop,rect=>{
  if(["x","y","width","height"].some(k=>rect[k]!==crop[k])) clearLayoutCrops();
  crop=rect;
  updateInput();note();
});
$("recrop").onclick=()=>{
  const [x,y,w,h,,,width,height]=post.source().rect;
  const W=photo.naturalWidth,H=photo.naturalHeight;
  const visible={x:Math.max(0,x/W),y:Math.max(0,y/H),width:w/W,height:h/H};
  const classic=state.photoMode==="classic";
  editCrop(photo,classic ? state.crops[post.key] ?? crop : visible,rect=>{
    change({crops:{...state.crops,[post.key]:rect}});
  },classic ? undefined : width/height);
};
$("editTexts").onclick=()=>{
  editTexts(active,(texts,target)=>render(target,texts),values=>{
    for(const [key,value] of Object.entries(values)) $(key).value=value;
    change({});
  });
};
function summary(id,label){
  $(id).hidden=!label;
  $(id).textContent=label;
}
const designTabs=[...$("designTabs").children];
const designScroll=new Map();
let selectedTab=$("layoutTab");

function selectTab(tab){
  const area=$("adjustments");
  if(tab!==selectedTab){
    designScroll.set(selectedTab,area.scrollTop);
    selectedTab=tab;
    hideGuide();
  }
  for(const button of designTabs){
    const selected=button===tab;
    button.setAttribute("aria-selected",selected);
    button.tabIndex=selected ? 0 : -1;
    $(button.getAttribute("aria-controls")).hidden=!selected;
  }
  area.scrollTop=designScroll.get(tab) ?? 0;
}
for(const button of designTabs){
  button.onclick=()=>{
    if(button!==selectedTab) selectTab(button);
  };
  button.onkeydown=e=>{
    const tabs=designTabs.filter(tab=>!tab.hidden);
    const index=tabs.indexOf(button);
    const next={
      ArrowLeft:tabs[(index+tabs.length-1)%tabs.length],
      ArrowRight:tabs[(index+1)%tabs.length],
      Home:tabs[0],End:tabs.at(-1)
    }[e.key];
    if(!next) return;
    e.preventDefault();
    next.click();
    next.focus({preventScroll:true});
  };
}
// Auch bei Layoutwechsel und Zurücksetzen die Füllung aktualisieren.
function setRange(id,value){
  const field=$(id);
  field.value=value;
  const fraction=(field.valueAsNumber-field.min)/(field.max-field.min || 1);
  field.style.setProperty("--filled",fraction*100+"%");
}
function showAdjustments(){
  syncLayout();

  $("editEffects").hidden=!post.options.length;
  summary("effectSummary",post.options.filter(k=>state.modifiers[k]!=="none")
    .map(k=>post.groups[k].items[state.modifiers[k]]).join(" · "));
  const count=state.layers.length-1;
  summary("dekoSummary",count ? count===1 ? "1 Dekoration" : count+" Dekorationen" : "");
  textMenu(post,text=>change({text}));
  setRange("scale",state.scale);
  $("percent").textContent=state.scale+" %";
}
// Das Modal zeichnet die Arbeitskopie unabhängig von der Vorschau in „Gestalten“.
const toolDialog=$("toolDialog");
let tool;
function openTool(kind){
  const deko=kind==="deko", spacing=kind==="space";
  const button=$(spacing?"toSpace":deko?"toDeko":"editEffects");
  // Logo-Bilder sind nicht klonbar. Nur die Eigenschaften der Ebene bearbeiten.
  const layers=deko ? state.layers.map(item=>item?.image ? {...item} : structuredClone(item)) : state.layers;
  tool={button,original:state,scroll:$("adjustments").scrollTop};
  state={...state,layers};
  hideGuide();
  note();
  $("toolHeading").textContent=spacing?"Freiraum":deko?"Dekorieren":"Fotoeffekte";
  post=render($("toolPreview"));
  dekoEditor.setEnabled(deko);
  if(spacing) openSpaces();
  else if(!deko) effectMenu($("effects"),post,app,modifiers=>change({modifiers}));
  toolDialog.showModal();
  fitViewport();
  $("effects").scrollTop=0;
  $(spacing?"spacePosition":deko?"dekoAdd":"cancelTool").focus({preventScroll:true});
}
function closeTool(commit){
  const {original,scroll,button}=tool;
  if(!commit) state=original;
  spaceObserver.disconnect();
  $("spaceMap").hidden=$("spaceControls").hidden=true;
  $("spaceMap").replaceChildren();
  tool=null;
  dekoEditor.setEnabled(false);
  $("effects").hidden=true;
  $("effects").replaceChildren();
  toolDialog.close();
  $("toolPreview").width=0;
  post=render($("preview"));
  showAdjustments();
  $("adjustments").scrollTop=scroll;
  button.focus({preventScroll:true});
}
$("toDeko").onclick=()=>openTool("deko");
$("toSpace").onclick=()=>openTool("space");
$("editEffects").onclick=()=>openTool("effects");
$("cancelTool").onclick=()=>closeTool(false);
$("applyTool").onclick=()=>closeTool(true);
toolDialog.oncancel=event=>{
  event.preventDefault();
  if(!dekoEditor.cancelText()) closeTool(false);
};

// Nach einem PWA-Neustart kann 100dvh über den sichtbaren Bereich hinausragen.
// Beim Zoomen bleibt die Layoutbreite und -höhe des Dokuments unverändert.
function fitViewport(){
  const view=window.visualViewport;
  const editingField=document.activeElement.matches("#elements textarea, #eventForm input, #eventForm textarea");
  const reduced=editingField && view?.scale===1 && view.height<window.innerHeight-80;
  const height=view && view.scale===1 ? Math.min(view.height,innerHeight) : innerHeight;
  document.body.style.maxHeight=height>0 ? height+"px" : "";
  if(toolDialog.open && view?.scale===1){
    toolDialog.style.setProperty("--available",Math.floor(height*.94)+"px");
    toolDialog.style.top=view.offsetTop+"px";
    toolDialog.style.bottom=Math.max(0,innerHeight-view.offsetTop-height)+"px";
  }
  const dialog=$("textDialog");
  if(view && dialog.open && view.scale===1){
    dialog.style.setProperty("--available",view.height-12+"px");
    dialog.style.top=view.offsetTop+"px";
    dialog.style.bottom=Math.max(0,innerHeight-view.offsetTop-view.height)+"px";
  }
  if(reduced) document.activeElement.scrollIntoView({block:"nearest"});
}
fitViewport();
window.addEventListener("pageshow",()=>{
  fitViewport();
  requestAnimationFrame(fitViewport);
});
window.addEventListener("resize",fitViewport);
document.addEventListener("visibilitychange",()=>{
  if(!document.hidden) requestAnimationFrame(fitViewport);
});
window.visualViewport?.addEventListener("resize",fitViewport);
window.visualViewport?.addEventListener("scroll",fitViewport);
$("elements").addEventListener("focusin",fitViewport);
$("elements").addEventListener("focusout",fitViewport);
function scrollArea(){
  if(eventMode && !step) return $("events");
  if(eventMode && step===1) return $("eventForm");
  return $(["entry","adjustments","finish"][step]);
}
let eventScroll=0,returnCard,exportOrigin=0;
const drafts=new Map();
function updateEventNavigation(){
  const blocked=eventMode && (step===0 || !post);
  steps[2].disabled=!app || blocked;
  $("toExport").disabled=blocked;
}
function page(next){
  // Vor dem Wechsel zu Inhalte kann die nächste Eingabe die Vorschau ungültig machen.
  if(!eventMode && step && next===0 && post) rememberPreview($("ueberschrift").value);
  if(!eventMode && step===1) designScroll.set(selectedTab,$("adjustments").scrollTop);
  hideGuide();
  if(next===2 && step!==2) exportOrigin=step;
  step=next;
  note();
  steps.forEach((b,i)=>{
    b.disabled=!app || (eventMode && !step && i===1);
    b.classList.toggle("done",i<step);
    if(i===step) b.setAttribute("aria-current","step");
    else b.removeAttribute("aria-current");
  });
  $("stepName").textContent=eventMode?"Termin":"Inhalte";
  $("designName").textContent=eventMode?"Anpassen":"Gestalten";
  syncFormat();
  $("entry").hidden=eventMode || step!==0;
  $("events").hidden=!eventMode || step!==0;
  $("choose").hidden=eventMode || step!==0;
  $("manual").disabled=$("choose").disabled=!app;
  $("manual").hidden=$("events").hidden;
  updateEventNavigation();
  $("finish").hidden=step===0;
  $("designTabs").hidden=$("adjustments").hidden=eventMode || step!==1;
  $("eventForm").hidden=!eventMode || step!==1;
  $("toExport").hidden=step!==1;
  $("finish").classList.toggle("editing",step===1);
  $("finish").classList.toggle("exporting",step===2);
  $("png").hidden=step!==2;
  $("editEvent").hidden=!eventMode || step!==2 || returnCard===$("manual");
  $("back").hidden=step===0;
  $("share").hidden=step!==2 || !(navigator.share && navigator.canShare?.({files:[new File(["png"],"post.png",{type:"image/png"})]}));
  if(step){
    $("finishTitle").hidden=step!==2;
    $("description").hidden=step!==2;
    if(step===2) $("description").textContent=post.t.name+" · "+post.canvas.width+" × "+post.canvas.height+" px";
    if(step===1 && !eventMode){
      $("photoTab").hidden=post.t.photoMode==="none";
      if(selectedTab.hidden) selectedTab=$("layoutTab");
      showAdjustments();
      selectTab(selectedTab);
    }
    if(step===1 && eventMode) drawEvent();
    if(eventMode && step===2 && isCustomEvent()){
      resumeEvent=returnCard;
      rememberPreview($("eventTitle").value);
    }
  }
  $("finish").scrollTop=0;
  if(eventMode && step===0){
    arrangeEvents($("eventList"));
    $("events").scrollTop=eventScroll;
    returnCard?.focus({preventScroll:true});
  }else if(eventMode || step!==1) scrollArea().scrollTop=0;
}
$("expandPreview").onclick=()=>{
  const source=$("preview"), target=$("largePreview");
  target.width=source.width;
  target.height=source.height;
  target.getContext("2d").drawImage(source,0,0);
  $("previewDialog").showModal();
};
$("previewDialog").onclick=()=>$("previewDialog").close();
$("previewDialog").onclose=()=>{
  if(!$("previewDialog").open) $("largePreview").width=0;
};

steps.forEach((b,i)=>b.onclick=()=>{
  if(step===0 && i && !eventMode) choose(i);
  else page(i);
});
$("back").onclick=()=>{
  if(step===2) page(exportOrigin);
  else page(0);
};
$("editEvent").onclick=()=>{
  page(1);
  steps[1].focus({preventScroll:true});
};
$("toExport").onclick=()=>page(2);
$("choose").onclick=()=>choose(1);

$("manual").onclick=()=>{
  editEvent({titel:"",datum:localDay(),typ:"Improshow"},$("manual"));
};
let originalEvent,resumeEvent;
function isCustomEvent(){
  if(returnCard===$("manual")) return true;
  const draft=drafts.get(returnCard);
  return draft.titel.trim()!==originalEvent.titel.trim() || draft.datum!==originalEvent.datum ||
    draft.typ!==originalEvent.typ || draft.scale!==(originalEvent.scale ?? 100);
}
const editedTitles=new Set();
$("eventForm").oninput=$("eventForm").onchange=e=>{
  if(e.target===$("eventTitle")) editedTitles.add(returnCard);
  drawEvent();
};
$("eventForm").onsubmit=e=>e.preventDefault();

async function editEvent(event,card){
  const id=++request;
  try{
    await prepareAnnouncement();
    if(id!==request) return;
    eventScroll=$("events").scrollTop;
    returnCard=card;
    originalEvent=event;
    const draft=drafts.get(card) ?? event;
    $("eventTitle").value=draft.titel;
    $("eventDate").value=draft.datum;
    $("eventType").value=draft.typ;
    setRange("eventScale",draft.scale ?? 100);
    const fromList=card!==$("manual");
    if(fromList) drawEvent();
    // Unvollständige Entwürfe müssen vor dem Export korrigiert werden.
    page(fromList && post ? 2 : 1);
    steps[step].focus({preventScroll:true});
  }catch(error){if(id===request) report(error);}
}

function drawEvent(){
  const draft={
    titel:$("eventTitle").value,datum:$("eventDate").value,
    typ:$("eventType").value,scale:$("eventScale").valueAsNumber
  };
  drafts.set(returnCard,draft);
  setRange("eventScale",draft.scale);
  $("eventPercent").textContent=draft.scale+" %";
  const title=draft.titel.trim();
  fieldError($("eventTitle"),!title && (returnCard!==$("manual") || editedTitles.has(returnCard)) ? "Gib einen Titel ein." : "");
  fieldError($("eventDate"),"");
  post=undefined;
  note();
  try{
    const preview=announcement($("preview"),app.ci,{...draft,titel:title},{preview:true});
    if(title){
      post=preview;
      if(returnCard===resumeEvent) rememberPreview(title);
    }
    $("preview").hidden=false;
  }catch(error){
    $("preview").hidden=true;
    const field=$("eventDate").validity.valid ? $("eventTitle") : $("eventDate");
    fieldError(field,error.message);
  }
  updateEventNavigation();
}

function render(canvas,texts){
  const data={...input(),...texts};
  const mode=data.foto ? state.photoMode : "none";
  const key=state.postType+"-"+(mode==="full" ? mode : mode+"-"+state.textPosition);
  const t=freePost({postType:state.postType,photoMode:mode,textPosition:state.textPosition,
    spaces:state.spaces,balance:state.balances[mode],text:state.text,modifiers:state.modifiers});
  const groups=effectGroups(mode),options=Object.keys(groups);
  data.logo=state.logoMode!=="off";
  const hasOverlay=mode==="edge" || mode==="full";
  data.logoBackground=hasOverlay && state.logoMode==="backed";
  if(data.foto && state.crops[key]) data.foto.crop=state.crops[key];
  const scene=app.render(t,data,photo,canvas,state.scale/100,state.layers);
  if(!texts) state.spaces=scene.spaces;
  const block=scene.boxes.find(box=>box.id==="textblock");
  const frame=scene.boxes.find(box=>box.id==="foto");
  // Mitte des Abstands zwischen den Bereichen, bei reinen Textposts Oberkante des Textblocks.
  const guideY=!frame ? block.y : frame.y<block.y
    ? (frame.y+frame.h+block.y)/2 : (block.y+block.h+frame.y)/2;
  return {canvas,scene,t,state,key,groups,options,guideY,hasOverlay,source:()=>scene.commands.find(c=>c.image===photo)};
}
function choose(target){
  clearTextErrors();
  note();
  if(picking){
    note("Das Foto wird noch geladen.");
    return;
  }
  const field=$("ueberschrift");
  if(!field.value.trim()){
    fieldError(field,"Gib eine Überschrift ein.");
    field.focus();
    field.scrollIntoView({block:"nearest"});
    return;
  }
  try{
    post=render($("preview"));
    page(target);
  }catch(error){report(error);}
}
function change(patch){
  const previous={...state};
  if("photoMode" in patch && patch.photoMode!==state.photoMode){
    const choices=effectGroups(patch.photoMode).edge?.items;
    const edge=state.modifiers.edge;
    patch.modifiers={...state.modifiers,edge:choices?.[edge]?edge:"none"};
  }
  Object.assign(state,patch);
  try{
    post=render($(tool?"toolPreview":"preview"));
    note();
  }catch(error){
    Object.assign(state,previous);
    report(error);
  }
  if(!tool){
    if("photoMode" in patch) showAdjustments();
    else syncLayout();
  }
}
function syncFormat(){
  for(const button of $("postType").children)
    button.setAttribute("aria-pressed",button.value===state.postType);
}
for(const button of $("postType").children) button.onclick=()=>{
  if(button.value===state.postType) return;
  const apply=()=>{
    state.postType=button.value;
    state.layers=[null];
    syncFormat();
  };
  if(state.layers.length>1){
    $("formatApply").onclick=apply;
    $("formatDialog").showModal();
  }else apply();
};
const groups=["photoMode","textPosition","logoMode"];
function syncLayout(){
  const mode=post.t.photoMode;
  const position=mode==="full" || mode==="none";
  $("photoLayout").hidden=mode==="none";
  $("textPosition").hidden=position;
  $("balanceLabel").textContent=position?"Textposition":"Aufteilung";
  $("balanceEnds").replaceChildren(...(position?["Oben","Unten"]:["Mehr Text","Mehr Foto"]).map(label=>{
    const span=document.createElement("span");
    span.textContent=label;
    return span;
  }));
  setRange("balance",state.balances[mode]);
  const logo=$("logoMode");
  logo.querySelector('[value="backed"]').hidden=!post.hasOverlay;
  for(const key of groups){
    const value=key==="logoMode" && !post.hasOverlay && state.logoMode==="backed" ? "on" : state[key];
    for(const button of $(key).children) button.setAttribute("aria-pressed",button.value===value);
  }
}
for(const key of groups) for(const button of $(key).children)
  button.onclick=()=>change({[key]:button.value});
function balance(value){
  change({balances:{...state.balances,[post.t.photoMode]:value}});
}
// Die Linie liegt außerhalb des PNG-Canvas. object-fit: contain lässt ggf. Ränder.
const slider=$("balance"),guide=$("guide");
function showGuide(){
  if(step!==1 || !post || post.t.photoMode==="full") return hideGuide();
  const {canvas,guideY}=post;
  const rect=canvas.getBoundingClientRect();
  const scale=Math.min(rect.width/canvas.width,rect.height/canvas.height);
  guide.style.width=canvas.width*scale+"px";
  guide.style.left=rect.left+(rect.width-canvas.width*scale)/2+"px";
  guide.style.top=rect.top+(rect.height-canvas.height*scale)/2+guideY*scale+"px";
  guide.hidden=false;
}
function hideGuide(){guide.hidden=true;}
slider.onpointerdown=e=>{
  if(e.button!==0) return;
  showGuide();
};
slider.onkeydown=e=>{
  if(/^(Arrow|Page|Home|End)/.test(e.key)) showGuide();
};
slider.oninput=e=>{
  balance(e.target.valueAsNumber);
  if(!guide.hidden) showGuide();
};
for(const event of ["pointerup","pointercancel"]) window.addEventListener(event,hideGuide,true);
for(const event of ["lostpointercapture","keyup","blur"])
  slider.addEventListener(event,hideGuide);
window.addEventListener("blur",hideGuide);
$("resetBalance").onclick=()=>balance(defaults[post.t.photoMode]);
$("scale").oninput=e=>{
  change({scale:e.target.valueAsNumber});
  setRange("scale",state.scale);
  $("percent").textContent=state.scale+" %";
};
async function exportPost(share){
  try{
    const {canvas,t,filename}=post;
    let blob=await new Promise(resolve=>canvas.toBlob(resolve,"image/png"));
    if(!blob) throw Error("PNG konnte nicht erstellt werden.");
    if(filename) blob=await printResolution(blob);
    const name=filename ?? "frackwürdig-"+t.id+(state.postType==="story"?"-story":"")+".png";
    if(share) await navigator.share({files:[new File([blob],name,{type:blob.type})]});
    else{
      download(blob,name);
      if(step===2 && post?.canvas===canvas) note("Download gestartet.");
    }
  }catch(e){if(e.name!=="AbortError") report(e);}
}
$("png").onclick=()=>exportPost(false);
$("share").onclick=()=>exportPost(true);

$("info").onclick=()=>$("about").showModal();
$("closeInfo").onclick=()=>$("about").close();
$("announcement").onclick=()=>openEditor(true);
$("freePost").onclick=()=>openEditor(false);
// Genau eine laufende Bearbeitung. Formular und Editor bleiben im selben Dokument.
// Nur die letzte gültige Miniatur ist vom aktuellen Inhalt unabhängig.
let resumable=false,pausedScroll=0;
function rememberPreview(title){
  const source=$("preview"),thumb=$("resumePreview");
  thumb.width=160;
  thumb.height=Math.round(thumb.width*source.height/source.width);
  const ctx=thumb.getContext("2d");
  ctx.imageSmoothingQuality="high";
  ctx.drawImage(source,0,0,thumb.width,thumb.height);
  $("resumeTitle").textContent=title.trim();
  resumable=true;
}
function showEditor(){
  $("home").hidden=true;
  $("editor").hidden=false;
  $("homeBack").focus({preventScroll:true});
}
function openEditor(isEvent){
  function start(){
    if(resumable) resetEditor();
    eventMode=isEvent;
    page(0);
    showEditor();
  }
  if(!resumable) return start();
  const dialog=$("restartDialog");
  const title=Array.from($("resumeTitle").textContent);
  $("restartPost").textContent=title.length>80 ? title.slice(0,77).join("")+"…" : title.join("");
  $("restartApply").onclick=()=>{
    dialog.close();
    start();
  };
  dialog.showModal();
}
$("resume").onclick=()=>{
  showEditor();
  scrollArea().scrollTop=pausedScroll;
};
$("homeBack").onclick=()=>{
  request++;
  picking=false;
  const origin=eventMode?"announcement":"freePost";
  if(!eventMode){
    const title=$("ueberschrift").value;
    if(step) rememberPreview(title);
    else if(resumable && title.trim()){
      // Nach einer Rückkehr zu Inhalte auch neue, gültige Änderungen zeigen.
      // Bei Überlauf bleiben die alte Miniatur und die aktuellen Eingaben erhalten.
      try{
        render($("preview"));
        rememberPreview(title);
      }catch(error){report(error);}
    }
  }
  if(resumable) pausedScroll=scrollArea().scrollTop;
  else resetEditor();
  $("editor").hidden=true;
  $("resumeArea").hidden=!resumable;
  $("home").hidden=false;
  $(resumable?"resume":origin).focus();
  applyUpdate();
};
function resetEditor(){
  resumable=false;
  resumeEvent=originalEvent=undefined;
  $("resumeArea").hidden=true;
  $("resumePreview").width=$("resumePreview").height=1;
  $("resumeTitle").textContent="";
  step=exportOrigin=pausedScroll=0;
  eventMode=false;
  $("eventForm").reset();
  fieldError($("eventTitle"),"");
  fieldError($("eventDate"),"");
  eventScroll=0;
  returnCard=undefined;
  drafts.clear();
  editedTitles.clear();
  $("preview").hidden=false;
  photo=crop=post=undefined;
  state=initialState();
  selectedTab=$("layoutTab");
  designScroll.clear();
  $("effects").replaceChildren();
  $("textOptions").replaceChildren();
  $("preview").width=$("mini").width=1;
  for(const key of Object.keys(roles)) $(key).value="";
  resetFields();
  page(0);
}

resetFields();
const applyUpdate=setupUpdates(()=>resumable || eventMode || state.postType!=="feed" || step!==0 || state.layers.length>1 || picking || photo ||
  Object.keys(roles).some(key=>$(key).value) ||
  active.size>1);
studio().then(value=>{
  app=value;
  page(0);
  loadAnnouncements(editEvent);
  note();
}).catch(report);

// Freiräume liegen als Bedienebene über dem unveränderten Export-Canvas.
const spaceNames={
  top:"Über dem Inhalt",bottom:"Unter dem Inhalt",between:"Bild und Text",
  photoLeft:"Links vom Bild",photoRight:"Rechts vom Bild",
  textLeft:"Links vom Text",textRight:"Rechts vom Text",
  "ueberschrift-unterueberschrift":"Überschrift und Unterüberschrift",
  "ueberschrift-kommentar":"Überschrift und Fließtext",
  "unterueberschrift-kommentar":"Unterüberschrift und Fließtext"
};
const spaceMap=$("spaceMap"), positionMenu=$("spacePosition"), sizeSlider=$("spaceSize");
const spaceObserver=new ResizeObserver(()=>{
  if(spaceMap.hidden) return;
  const stage=$("toolStage"),{width,height}=post.scene;
  const ratio=Math.min(stage.clientWidth/width,stage.clientHeight/height);
  spaceMap.style.width=width*ratio+"px";
  spaceMap.style.height=height*ratio+"px";
});
// Erst den nächsten Pfeil suchen, danach den Abstand zum Rechteck
// (auch bei Breite oder Höhe null). Die DOM-Reihenfolge ist dabei unerheblich.
function spaceAt(x,y){
  let icon,area,iconDistance=Infinity,areaDistance=Infinity;
  for(const button of spaceMap.children){
    const rect=button.getBoundingClientRect();
    const dx=Math.abs(x-rect.left-rect.width/2);
    const dy=Math.abs(y-rect.top-rect.height/2);
    const distance=Math.hypot(dx,dy);
    if(distance<iconDistance){
      iconDistance=distance;
      icon=button;
    }
    const gap=Math.hypot(Math.max(0,dx-rect.width/2),Math.max(0,dy-rect.height/2));
    if(gap<areaDistance){
      areaDistance=gap;
      area=button;
    }
  }
  if(iconDistance<=22) return icon;
  if(areaDistance<=22) return area;
}
spaceMap.onclick=event=>{
  // Tastatur und assistive Technik aktivieren direkt den gewählten Button.
  const button=event.detail ? spaceAt(event.clientX,event.clientY) : event.target.closest("button");
  if(!button) return;
  positionMenu.value=button.dataset.key;
  button.focus({preventScroll:true});
  selectSpace();
};
function openSpaces(){
  spaceMap.hidden=$("spaceControls").hidden=false;
  positionMenu.replaceChildren();
  for(const {key,side} of post.scene.markers){
    positionMenu.add(new Option(spaceNames[key],key));
    const button=document.createElement("button");
    button.className=side?"vertical":"horizontal";
    button.setAttribute("aria-label",spaceNames[key]);
    button.dataset.key=key;
    button.innerHTML='<span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12h18 M8 7l-5 5 5 5 M16 7l5 5-5 5"/></svg></span>';
    spaceMap.append(button);
  }
  spaceObserver.observe($("toolStage"));
  positionMenu.value=post.scene.markers.find(m=>state.spaces[m.key])?.key ??
    ("between" in state.spaces?"between":positionMenu.value);
  selectSpace();
}
function selectSpace(){
  const key=positionMenu.value;
  const limit=post.scene.spaceLimit(key);
  sizeSlider.max=Math.floor(Math.max(limit,state.spaces[key])*1000+1e-8)/10;
  sizeSlider.disabled=+sizeSlider.max===0;
  refreshSpaces();
}
function refreshSpaces(){
  const {markers,width,height}=post.scene;
  const key=positionMenu.value;
  markers.forEach(({key:id,x,y,w,h},i)=>{
    const button=spaceMap.children[i];
    button.setAttribute("aria-pressed",String(key===id));
    Object.assign(button.style,{
      left:x/width*100+"%",top:y/height*100+"%",
      width:w/width*100+"%",height:h/height*100+"%"
    });
  });
  const value=state.spaces[key]*100;
  setRange("spaceSize",value);
  $("spaceValue").textContent=value.toLocaleString("de-DE",{maximumFractionDigits:1})+" %";
  $("resetSpaces").disabled=!Object.values(state.spaces).some(Boolean);
}
positionMenu.onchange=selectSpace;
sizeSlider.oninput=()=>{
  change({spaces:{...state.spaces,[positionMenu.value]:sizeSlider.valueAsNumber/100}});
  refreshSpaces();
};
$("resetSpaces").onclick=()=>{
  change({spaces:{}});
  selectSpace();
};
