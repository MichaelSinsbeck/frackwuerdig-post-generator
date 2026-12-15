import {announcement,loadAnnouncements,prepareAnnouncement,printResolution} from "./announcement.js";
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
    layers:[null],crops:{},scale:100,modifiers:{edge:"none",mount:"none",position:"none"},
    text:{align:"left",background:"normal",color:"normal"}
  };
}
let state=initialState();
const setDeko=decorationEditor(()=>state.layers,()=>app.ci.colors,()=>{
  draw(post.canvas,post.scene,state.layers,app.ci.colors);
});
const active=new Set();
const steps=[...document.querySelectorAll(".steps button")];
function note(text="",error=false){
  $("message").textContent=text;
  $("message").classList.toggle("error",error);
}
function report(e){note(e.message,true);}
function input(){
  const data={};
  for(const key of Object.keys(roles)){
    if(active.has(key)) data[key]=$(key).value.trim();
  }
  if(active.has("foto") && photo) data.foto={crop};
  return data;
}

const toggles=$("elements").querySelectorAll("[data-field]");
function resetFields(){
  active.clear();
  for(const toggle of toggles) if(toggle.defaultChecked) active.add(toggle.dataset.field);
  updateInput();
}
for(const toggle of toggles){
  toggle.onchange=()=>{
    const key=toggle.dataset.field;
    if(toggle.checked) active.add(key); else active.delete(key);
    updateInput();
    note();
  };
}
function updateInput(){
  for(const toggle of toggles){
    const key=toggle.dataset.field;
    toggle.checked=active.has(key);
    if(roles[key]) $(key).hidden=!toggle.checked;
  }
  $("upload").hidden=!active.has("foto");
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
  active.delete("foto");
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
    showAdjustments();
  },classic ? undefined : width/height);
};
$("editTexts").onclick=()=>{
  editTexts(active,(texts,target)=>{
    render(target,texts);
    return "";
  },values=>{
    for(const [key,value] of Object.entries(values)) $(key).value=value;
    choose(2);
  });
};
function showAdjustments(){
  effectMenu($("effects"),post,app,modifiers=>change({modifiers}));
  textMenu(post,text=>change({text}));
  $("scale").value=state.scale;
  $("percent").textContent=state.scale+" %";
}
// Nach einem PWA-Neustart kann 100dvh über den sichtbaren Bereich hinausragen.
// Beim Zoomen bleibt die Layoutbreite und -höhe des Dokuments unverändert.
function fitViewport(){
  const view=window.visualViewport;
  const typing=document.activeElement.matches("#dekoText, #elements textarea, #eventForm input, #eventForm textarea");
  const reduced=typing && view?.scale===1 && view.height<window.innerHeight-80;
  const height=view && view.scale===1 ? Math.min(view.height,innerHeight) : innerHeight;
  document.body.style.maxHeight=height>0 ? height+"px" : "";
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
  if(eventMode && step===2) return $("eventForm");
  return $(["entry","choice","adjustments","finish","finish"][step]);
}
function updateShadow(){
  const area=scrollArea();
  document.querySelector("footer").classList.toggle("more",area.scrollHeight-area.clientHeight-area.scrollTop>1);
}
const observer=new ResizeObserver(updateShadow);
for(const id of ["events","eventForm","entry","elements","choice","photoLayout","adjustments","options","textSettings","finish","preview"]){
  observer.observe($(id));
  $(id).addEventListener("scroll",updateShadow,{passive:true});
}
let eventScroll=0,returnCard,eventExportOrigin=0;
const drafts=new Map();
function updateEventNavigation(){
  const blocked=eventMode && (step===0 || !post);
  steps[4].disabled=!app || blocked;
  $("toExport").disabled=blocked;
}
function page(next){
  hideGuide();
  if(eventMode && next===4 && step!==4) eventExportOrigin=step;
  step=next;
  note();
  steps.forEach((b,i)=>{
    b.hidden=eventMode && (i===1 || i===3);
    b.disabled=!app || (eventMode && !step && i===2);
    b.classList.toggle("done",i<step);
    if(i===step) b.setAttribute("aria-current","step");
    else b.removeAttribute("aria-current");
  });
  document.querySelector(".steps").classList.toggle("three",eventMode);
  $("modeTitle").textContent=eventMode?"Auftrittsankündigung":"Freier Post";
  $("stepName").textContent=eventMode?"Termin wählen":"Inhalte";
  steps[2].firstElementChild.textContent=eventMode?"2":"3";
  steps[4].firstElementChild.textContent=eventMode?"3":"5";
  $("entry").hidden=eventMode || step!==0;
  $("events").hidden=!eventMode || step!==0;
  $("choose").hidden=eventMode || step!==0;
  $("manual").disabled=$("choose").disabled=!app;
  document.querySelector("footer").hidden=eventMode && step===0;
  updateEventNavigation();
  $("choice").hidden=$("adjust").hidden=step!==1;
  $("finish").hidden=step===0;
  $("adjustments").hidden=eventMode || step!==2;
  $("eventForm").hidden=!eventMode || step!==2;
  $("toDeko").hidden=eventMode || step!==2;
  $("toExport").hidden=step!==(eventMode?2:3);
  $("finish").classList.toggle("decorating",step===3);
  setDeko(step===3);
  $("finish").classList.toggle("editing",step===1 || step===2);
  $("png").hidden=$("restart").hidden=step!==4;
  $("editEvent").hidden=!eventMode || step!==4 || returnCard===$("manual");
  $("back").hidden=step===0;
  $("share").hidden=step!==4 || !(navigator.share && navigator.canShare?.({files:[new File(["png"],"post.png",{type:"image/png"})]}));
  if(step){
    $("finishTitle").textContent=["","Wähle dein Layout","Passe deinen Post an","Deko","Dein Post ist fertig!"][step];
    $("description").hidden=step!==4;
    if(step===4) $("description").textContent=post.t.name+" · "+post.canvas.width+" × "+post.canvas.height+" px";
    if(step===1) syncLayout();
    if(step===2 && !eventMode) showAdjustments();
    if(step===2 && eventMode) drawEvent();
  }
  $("finish").scrollTop=0;
  if(eventMode && step===0){
    $("events").scrollTop=eventScroll;
    returnCard?.focus({preventScroll:true});
  }else scrollArea().scrollTop=0;
  updateShadow();
}
steps.forEach((b,i)=>b.onclick=()=>{
  if(step===0 && i && !eventMode) choose(i);
  else page(i);
});
$("back").onclick=()=>{
  if(!eventMode) page(step-1);
  else page(step===4 ? eventExportOrigin : 0);
};
$("editEvent").onclick=()=>{
  page(2);
  steps[2].focus({preventScroll:true});
};
$("adjust").onclick=()=>page(2);
$("toDeko").onclick=()=>page(3);
$("toExport").onclick=()=>page(4);
$("choose").onclick=()=>choose(1);

$("manual").onclick=()=>{
  const now=new Date();
  const today=new Date(now.getTime()-now.getTimezoneOffset()*60000).toISOString().slice(0,10);
  editEvent({titel:"",datum:today,typ:"Improshow"},$("manual"));
};
$("eventForm").oninput=$("eventForm").onchange=drawEvent;
$("eventForm").onsubmit=e=>e.preventDefault();

async function editEvent(event,card){
  const id=++request;
  try{
    await prepareAnnouncement();
    if(id!==request) return;
    eventScroll=$("events").scrollTop;
    returnCard=card;
    const draft=drafts.get(card) ?? event;
    $("eventTitle").value=draft.titel;
    $("eventDate").value=draft.datum;
    $("eventType").value=draft.typ;
    $("eventScale").value=draft.scale ?? 100;
    const fromList=card!==$("manual");
    if(fromList) drawEvent();
    // Unvollständige Entwürfe müssen vor dem Export korrigiert werden.
    page(fromList && post ? 4 : 2);
    steps[step].focus({preventScroll:true});
  }catch(error){if(id===request) report(error);}
}

function drawEvent(){
  const draft={
    titel:$("eventTitle").value,datum:$("eventDate").value,
    typ:$("eventType").value,scale:$("eventScale").valueAsNumber
  };
  drafts.set(returnCard,draft);
  $("eventPercent").textContent=draft.scale+" %";
  const title=draft.titel.trim();
  post=undefined;
  note();
  try{
    const preview=announcement($("preview"),app.ci,{...draft,titel:title || $("eventTitle").placeholder});
    if(title) post=preview;
    else if(returnCard!==$("manual") || draft.titel) note("Gib einen Titel ein.",true);
    $("preview").hidden=false;
  }catch(error){
    $("preview").hidden=true;
    report(error);
  }
  updateEventNavigation();
  updateShadow();
}

function render(canvas,texts={}){
  const data={...input(),...texts};
  const mode=data.foto ? state.photoMode : "none";
  const key=state.postType+"-"+(mode==="full" ? mode : mode+"-"+state.textPosition);
  const t=freePost({postType:state.postType,photoMode:mode,textPosition:state.textPosition,
    balance:state.balances[mode],text:state.text,modifiers:state.modifiers});
  const options=mode==="classic"?["edge","mount","position"]:[];
  data.logo=state.logoMode!=="off";
  const hasOverlay=mode==="edge" || mode==="full";
  data.logoBackground=hasOverlay && state.logoMode==="backed";
  if(data.foto && state.crops[key]) data.foto.crop=state.crops[key];
  const scene=app.render(t,data,photo,canvas,state.scale/100,state.layers);
  const block=scene.boxes.find(box=>box.id==="textblock");
  const frame=scene.boxes.find(box=>box.id==="foto");
  // Mitte des Abstands zwischen den Bereichen, im Vollbild Oberkante des Textblocks.
  const guideY=!frame ? block.y : frame.y<block.y
    ? (frame.y+frame.h+block.y)/2 : (block.y+block.h+frame.y)/2;
  return {canvas,scene,t,state,key,options,guideY,hasOverlay,source:()=>scene.commands.find(c=>c.image===photo)};
}
function choose(target){
  if(picking){
    note("Das Foto wird noch geladen.");
    return;
  }
  if(!Object.keys(roles).some(key=>active.has(key) && $(key).value.trim())){
    note("Gib mindestens einen Text ein.",true);
    return;
  }
  try{
    post=render($("preview"));
    $("photoSettings").hidden=post.t.photoMode==="none";
    page(target);
  }catch(error){report(error);}
}
function change(patch){
  const previous={...state};
  Object.assign(state,patch);
  try{
    post=render($("preview"));
    note();
  }catch(error){
    Object.assign(state,previous);
    report(error);
  }
  syncLayout();
}
const groups=["postType","photoMode","textPosition","logoMode"];
function syncLayout(){
  const mode=state.photoMode,full=mode==="full";
  $("photoLayout").hidden=post.t.photoMode==="none";
  $("textPosition").hidden=full;
  $("balanceLabel").textContent=full?"Textposition":"Aufteilung";
  $("balanceEnds").replaceChildren(...(full?["Oben","Unten"]:["Mehr Text","Mehr Foto"]).map(label=>{
    const span=document.createElement("span");
    span.textContent=label;
    return span;
  }));
  $("balance").value=state.balances[mode];
  const logo=$("logoMode");
  logo.querySelector('[value="backed"]').hidden=!post.hasOverlay;
  logo.querySelector('[value="on"]').textContent=post.hasOverlay?"Overlay":"Mit Logo";
  for(const key of groups){
    const value=key==="logoMode" && !post.hasOverlay && state.logoMode==="backed" ? "on" : state[key];
    for(const button of $(key).children) button.setAttribute("aria-pressed",button.value===value);
  }
}
for(const key of groups) for(const button of $(key).children)
  button.onclick=()=>{
    if(key==="postType" && button.value!==state.postType && state.layers.length>1){
      $("formatApply").onclick=()=>change({postType:button.value,layers:[null]});
      $("formatDialog").showModal();
    }else change({[key]:button.value});
  };
function balance(value){
  change({balances:{...state.balances,[state.photoMode]:value}});
}
// Die Linie liegt außerhalb des PNG-Canvas. object-fit: contain lässt ggf. Ränder.
const slider=$("balance"),guide=$("guide");
function showGuide(){
  if(step!==1 || !post) return;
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
$("resetBalance").onclick=()=>balance(defaults[state.photoMode]);
$("scale").oninput=e=>{
  change({scale:e.target.valueAsNumber});
  $("scale").value=state.scale;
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
    else download(blob,name);
  }catch(e){if(e.name!=="AbortError") report(e);}
}
$("png").onclick=()=>exportPost(false);
$("share").onclick=()=>exportPost(true);

$("info").onclick=()=>$("about").showModal();
$("closeInfo").onclick=()=>$("about").close();
$("announcement").onclick=()=>openEditor(true);
$("freePost").onclick=()=>openEditor(false);
function openEditor(isEvent){
  eventMode=isEvent;
  page(0);
  $("home").hidden=true;
  $("editor").hidden=false;
  $("homeBack").focus({preventScroll:true});
  updateShadow();
};
$("homeBack").onclick=$("restart").onclick=()=>{
  request++;picking=false;
  const origin=eventMode?"announcement":"freePost";
  eventMode=false;
  $("eventForm").reset();
  eventScroll=0;
  returnCard=undefined;
  drafts.clear();
  $("preview").hidden=false;
  photo=crop=post=undefined;
  state=initialState();
  $("effects").replaceChildren();
  $("textOptions").replaceChildren();
  $("preview").width=$("mini").width=1;
  for(const key of Object.keys(roles)) $(key).value="";
  resetFields();
  page(0);
  $("editor").hidden=true;
  $("home").hidden=false;
  $(origin).focus({preventScroll:true});
  applyUpdate();
};

resetFields();
const applyUpdate=setupUpdates(()=>eventMode || step!==0 || state.layers.length>1 || picking || photo ||
  Object.keys(roles).some(key=>$(key).value) ||
  [...toggles].some(toggle=>toggle.checked!==toggle.defaultChecked));
studio().then(value=>{
  app=value;
  page(0);
  loadAnnouncements(editEvent).then(updateShadow);
  note();
}).catch(report);
