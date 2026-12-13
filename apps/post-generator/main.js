import {setupUpdates} from "./pwa.js";
import { $, studio, roles, orientation, picture, editCrop, download, walk, withColors, minimumScale } from "../../packages/shared/studio.js";
import {modifiers} from "../../packages/shared/modifiers.js";
import {styleText,textMenu,editTexts} from "./text.js";
import {effectMenu} from "./effects.js";

let app,photo,crop,slides=[],current=0,preferred,request=0;
const active=new Set();
const steps=[...document.querySelectorAll(".steps button")];
let step=0,logoMode="on";
const settings=new Map();
const carousel=$("carousel");
function note(text="",error=false){
  $("message").textContent=text;
  $("message").classList.toggle("error",error);
}
function report(e){note(e.message,true);}
function input(){
  const data={};
  for(const key of Object.keys(roles)){
    if(key==="ueberschrift"||active.has(key)) data[key]=$(key).value.trim();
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
  for(const state of settings.values()) delete state.crop;
}
$("cropAgain").onclick=()=>editCrop(photo,crop,rect=>{
  if(["x","y","width","height"].some(k=>rect[k]!==crop[k])) clearLayoutCrops();
  crop=rect;
  updateInput();note();
});
$("recrop").onclick=()=>{
  const slide=slides[current], {state,t}=slide;
  const previous=state.crop;
  const frame=slide.coverFrame();
  editCrop(photo,frame?.crop ?? previous ?? crop,rect=>{
    state.crop=rect;
    try{slide.draw();preview();showAdjustments();note();}
    catch(e){state.crop=previous;slide.draw();report(e);}
  },undefined,{fixed:frame?.ratio,formats:t.slots.foto.formats});
};

function preview(){
  const {canvas}=slides[current], target=$("preview");
  target.width=canvas.width;target.height=canvas.height;
  target.getContext("2d").drawImage(canvas,0,0);
}
$("editTexts").onclick=()=>{
  const slide=slides[current];
  let candidate=slide;
  editTexts(active,(texts,target)=>{
    try{
      slide.render(texts,target);
      candidate=slide;
      return "";
    }catch(error){
      // Bei Überlauf eine passende Vorschau anbieten, ohne das Karussell zu ändern.
      for(const other of slides){
        if(other===slide) continue;
        try{
          other.render(texts,target);
          candidate=other;
          return "Der Text passt hier nicht. Nach dem Übernehmen wird „"+other.t.name+"“ ausgewählt.";
        }catch{continue;}
      }
      throw error;
    }
  },values=>{
    for(const [key,value] of Object.entries(values)) $(key).value=value;
    preferred=candidate.key;
    choose(2);
  });
};
function showAdjustments(){
  const slide=slides[current];
  const update=key=>values=>{
    const old=slide.state[key];
    slide.state[key]=values;
    try{slide.draw();preview();note();}
    catch(e){slide.state[key]=old;slide.draw();report(e);}
  };
  effectMenu($("effects"),slide,app,update("modifiers"));
  textMenu(slide,update("text"));
}
// Nach einem PWA-Neustart kann 100dvh über den sichtbaren Bereich hinausragen.
// Beim Zoomen bleibt die Layoutbreite und -höhe des Dokuments unverändert.
function fitViewport(){
  const view=window.visualViewport;
  const typing=document.activeElement.matches("#elements textarea");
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
  return $(["entry","choice","adjustments","finish"][step]);
}
function updateShadow(){
  const area=scrollArea();
  document.querySelector("footer").classList.toggle("more",area.scrollHeight-area.clientHeight-area.scrollTop>1);
}
const observer=new ResizeObserver(updateShadow);
for(const id of ["entry","elements","choice","carousel","adjustments","options","textSettings","finish","preview"]){
  observer.observe($(id));
  $(id).addEventListener("scroll",updateShadow,{passive:true});
}
function page(next){
  step=next;
  note();
  steps.forEach((b,i)=>{
    b.disabled=i>step;
    b.classList.toggle("done",i<step);
    if(i===step) b.setAttribute("aria-current","step");
    else b.removeAttribute("aria-current");
  });
  $("entry").hidden=$("choose").hidden=step!==0;
  $("choice").hidden=$("adjust").hidden=step!==1;
  $("finish").hidden=step<2;
  $("adjustments").hidden=$("toExport").hidden=step!==2;
  $("finish").classList.toggle("editing",step===2);
  $("png").hidden=$("restart").hidden=step!==3;
  $("back").hidden=step===0;
  $("share").hidden=step!==3 || !(navigator.share && navigator.canShare?.({files:[new File(["png"],"post.png",{type:"image/png"})]}));
  if(step===1) go(current);
  if(step>=2){
    const t=slides[current].t;
    $("finishTitle").textContent=step===2?"Passe deinen Post an":"Dein Post ist fertig!";
    $("description").textContent=t.name+" · "+t.canvas.width+" × "+t.canvas.height+" px";
    if(step===2) showAdjustments();
    preview();
  }
  $("finish").scrollTop=0;
  scrollArea().scrollTop=0;
  updateShadow();
}
steps.forEach((b,i)=>b.onclick=()=>{if(i<step) page(i);});
$("back").onclick=()=>page(step-1);
$("adjust").onclick=()=>page(2);
$("toExport").onclick=()=>page(3);
function matches(t,data){
  for(const [key,s] of Object.entries(t.slots)){
    if(key!=="logo" && s.required && !data[key]) return false;
  }
  for(const [key,value] of Object.entries(data)) if(value && !t.slots[key]) return false;
  const formats=t.slots.foto?.formats;
  return !data.foto || !formats?.length || formats.includes(orientation(photo,crop));
}
function makeSlide(t,data){
  const canvas=document.createElement("canvas");
  const article=document.createElement("button");
  article.setAttribute("aria-label",t.name);
  article.onclick=()=>go(slides.findIndex(s=>s.article===article));
  article.append(canvas);
  canvas.setAttribute("aria-label",t.name);
  let imageNode;
  walk(t.root,n=>{if(n.type==="image") imageNode=n;});
  const grant=t.editable?.[imageNode?.id];
  const options=data.foto && imageNode ? grant?.modifiers??[] : [];
  const key=t.id+"@"+t.version;
  const state=settings.get(key) ?? {variant:"",scale:100};
  state.text??={align:"left",position:t.root.justifyContent??"start",background:"normal",color:"normal"};
  if(imageNode){
    const defaults=modifiers(imageNode);
    state.modifiers??=state.decoration?modifiers(state):{...defaults};
    delete state.decoration;
    for(const key of Object.keys(defaults)) if(!options.includes(key)) state.modifiers[key]=defaults[key];
  }
  let scene;
  const source=()=>scene.commands.find(c=>c.image===photo);
  function coverFrame(){
    if(t.background?.type!=="image" && imageNode?.fit!=="cover") return;
    // Das Quellrechteck enthält bereits den tatsächlich sichtbaren Cover-Ausschnitt.
    const [x,y,w,h,,,width,height]=source().rect;
    const W=photo.naturalWidth,H=photo.naturalHeight;
    return {ratio:width/height,crop:{x:Math.max(0,x/W),y:Math.max(0,y/H),width:w/W,height:h/H}};
  }
  const render=(texts,target)=>{
    const recipe=structuredClone(withColors(t,state.variant));
    if(options.length) walk(recipe.root,n=>{
      if(n.id===imageNode.id) n.modifiers=state.modifiers;
    });
    styleText(recipe,state.text);
    const logo=!!t.slots.logo && (t.slots.logo.required || logoMode!=="off");
    const content={...data,...texts,logo,logoBackground:logoMode==="backed" && !!t.root.children[0]?.optionalBackground};
    if(data.foto && state.crop) content.foto={crop:state.crop};
    return app.render(recipe,content,photo,target,(state.scale??100)/100);
  };
  const draw=()=>{scene=render({},canvas);};
  draw();
  settings.set(key,state);
  return {canvas,article,t,state,draw,render,coverFrame,source,options,key};
}

function choose(target=1){
  note();
  const data=input();
  if(!data.ueberschrift){
    note("Gib eine Überschrift ein.",true);
    $("ueberschrift").focus();return;
  }
  if(active.has("foto")&&!photo){
    note("Wähle ein Foto aus oder schalte „Foto“ für einen Textpost aus.",true);return;
  }
  const rejected=[];
  slides=[];
  for(const t of app.templates){
    try{if(matches(t,data)) slides.push(makeSlide(t,data));}
    catch(e){rejected.push(e.message);}
  }
  if(!slides.length){
    page(0);
    note(rejected.length ? "Kein passendes Layout. "+rejected[0]+" Kürze deinen Text oder ändere den Ausschnitt."
      : !data.ueberschrift ? "Gib eine Überschrift ein." : "Für diese Kombination gibt es kein Layout. Ändere das Bildformat oder die ausgewählten Elemente.",true);
    return;
  }

  carousel.replaceChildren(...slides.map(s=>s.article));
  $("photoSettings").hidden=!data.foto;
  $("hint").textContent=slides.length===1?"Dieses Layout passt zu deinen Inhalten.":"Scrolle durch die Vorschläge und wähle dein Layout aus.";
  const match=slides.findIndex(s=>s.key===preferred);
  current=Math.max(0,match);
  show(current);
  page(match>=0?target:1);
}
$("choose").onclick=()=>choose();
function showLogo(t){
  $("logoSettings").hidden=!t.slots.logo || t.slots.logo.required;
  const supportsBackdrop=!!t.root.children[0]?.optionalBackground;
  const selected=logoMode==="backed" && !supportsBackdrop?"on":logoMode;
  for(const button of $("logoMode").children){
    button.hidden=button.value==="backed" && !supportsBackdrop;
    button.setAttribute("aria-pressed",button.value===selected);
  }
}
for(const button of $("logoMode").children){
  button.onclick=()=>{
    if(button.getAttribute("aria-pressed")==="true") return;
    const previous=logoMode;
    logoMode=button.value;
    try{
      for(const slide of slides) slide.draw();
      showLogo(slides[current].t);
      preview();note();
    }catch(error){
      logoMode=previous;
      for(const slide of slides) slide.draw();
      report(error);
    }
  };
}
function show(i){
  current=i;
  const {t,state,key}=slides[i];
  preferred=key;
  $("layoutName").textContent=t.name;
  $("position").textContent=(i+1)+" von "+slides.length+" · "+t.canvas.width+" × "+t.canvas.height+" px";
  $("prev").disabled=i===0;
  $("next").disabled=i===slides.length-1;
  showLogo(t);
  $("scale").parentElement.hidden=!t.editable?.textScale;
  $("scale").min=Math.ceil(minimumScale(t)*100);
  $("scale").value=state.scale??100;
  $("percent").textContent=$("scale").value+" %";
  $("variant").parentElement.hidden=!t.variants?.length;
  $("variant").replaceChildren(new Option("Standard",""),...(t.variants??[]).map(v=>new Option(v.name,v.name)));
  $("variant").value=state.variant;
  slides.forEach((s,j)=>s.article.setAttribute("aria-pressed",i===j));
}
function center(article){
  return article.offsetLeft+(article.offsetWidth-carousel.clientWidth)/2;
}
function go(i){
  if(!slides[i]) return;
  show(i);
  carousel.scrollLeft=center(slides[i].article);
}
$("prev").onclick=()=>go(current-1);
$("next").onclick=()=>go(current+1);
carousel.onscroll=()=>{
  if(step!==1 || slides.length<2) return;
  const distance=s=>Math.abs(center(s.article)-carousel.scrollLeft);
  const i=slides.reduce((best,s,j)=>distance(s)<distance(slides[best])?j:best,0);
  if(i!==current) show(i);
};
// Touch und Trackpad scrollen nativ. Mit der Maus lässt sich die Leiste frei ziehen.
let drag;
carousel.onpointerdown=e=>{
  if(e.pointerType!=="mouse" || e.button!==0) return;
  drag={id:e.pointerId,x:e.clientX,scroll:carousel.scrollLeft,moving:false};
};
carousel.onpointermove=e=>{
  if(drag?.id!==e.pointerId || !(e.buttons&1)) return;
  const delta=e.clientX-drag.x;
  if(!drag.moving && Math.abs(delta)<5) return;
  if(!drag.moving){
    drag.moving=true;
    carousel.setPointerCapture(e.pointerId);
    carousel.classList.add("dragging");
  }
  carousel.scrollLeft=drag.scroll-delta;
};
carousel.onpointercancel=carousel.onpointerup=carousel.onlostpointercapture=e=>{
  if(e.pointerId!==drag?.id) return;
  drag=null;
  carousel.classList.remove("dragging");
};
carousel.onwheel=e=>{
  if(Math.abs(e.deltaY)<=Math.abs(e.deltaX)||e.ctrlKey) return;
  const old=carousel.scrollLeft;
  carousel.scrollLeft+=e.deltaY*(e.deltaMode===1?20:1);
  if(old!==carousel.scrollLeft) e.preventDefault();
};
window.addEventListener("resize",()=>{if(step===1) go(current);});
$("options").onchange=()=>{
  const slide=slides[current], old={...slide.state};
  Object.assign(slide.state,{variant:$("variant").value,scale:Number($("scale").value)});
  try{slide.draw();preview();$("percent").textContent=$("scale").value+" %";note();}
  catch(e){Object.assign(slide.state,old);slide.draw();show(current);report(e);}
};
async function exportPost(share){
  try{
    const {canvas,t}=slides[current];
    const blob=await new Promise(resolve=>canvas.toBlob(resolve,"image/png"));
    if(!blob) throw Error("PNG konnte nicht erstellt werden.");
    const name="frackwürdig-"+t.id+".png";
    if(share) await navigator.share({files:[new File([blob],name,{type:blob.type})]});
    else download(blob,name);
  }catch(e){if(e.name!=="AbortError") report(e);}
}
$("png").onclick=()=>exportPost(false);
$("share").onclick=()=>exportPost(true);

$("info").onclick=()=>$("about").showModal();
$("closeInfo").onclick=()=>$("about").close();
$("freePost").onclick=()=>{
  $("home").hidden=true;
  $("editor").hidden=false;
  $("homeBack").focus({preventScroll:true});
  updateShadow();
};
$("homeBack").onclick=$("restart").onclick=()=>{
  request++;picking=false;
  photo=crop=preferred=undefined;
  current=0;
  logoMode="on";
  settings.clear();
  slides=[];
  carousel.replaceChildren();
  $("effects").replaceChildren();
  $("textOptions").replaceChildren();
  $("preview").width=$("mini").width=1;
  for(const key of Object.keys(roles)) $(key).value="";
  resetFields();
  page(0);
  $("editor").hidden=true;
  $("home").hidden=false;
  $("freePost").focus({preventScroll:true});
  applyUpdate();
};

resetFields();
const applyUpdate=setupUpdates(()=>step!==0 || picking || photo ||
  Object.keys(roles).some(key=>$(key).value) ||
  [...toggles].some(toggle=>toggle.checked!==toggle.defaultChecked));
studio().then(value=>{
  app=value;
  $("choose").disabled=false;
  note();
}).catch(report);
