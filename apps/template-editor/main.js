import { $,studio,roles,types,download,picture,editCrop,json,walk,validate,withColors } from "../../packages/shared/studio.js";
import {properties} from "./fields.js";

const preview={variant:""};
const labels={...roles,container:"Container",foto:"Foto",logo:"Logo"};
const icons={container:"▤",image:"▧",asset:"◆",text:"T"};
const undo=[],redo=[];
let app,t,selected,scene,photo,crop,originalCrop,dirty=false,sequence=0;
const nodes=()=>{const list=[];walk(t.root,n=>list.push(n));return list;};
const parent=n=>nodes().find(p=>p.children?.includes(n));
function note(message=""){
  $("notice").textContent=message;
  $("notice").hidden=!message;
}
function snapshot(){return {t:structuredClone(t),id:selected.id};}
function remember(stack){
  stack.push(snapshot());
  if(stack.length>60) stack.shift();
}
function syncSlots(){
  const used=new Set();
  if(t.background.type==="image") used.add("foto");
  walk(t.root,n=>{if(n.slot) used.add(n.slot);});
  for(const slot of used) t.slots[slot]??={type:types[slot],required:["ueberschrift","foto"].includes(slot)};
  for(const slot of Object.keys(t.slots)) if(!used.has(slot)) delete t.slots[slot];
  if(t.editable) for(const key of Object.keys(t.editable)) if(key!=="textScale" && !nodes().some(n=>n.id===key)) delete t.editable[key];
}
function change(fn){
  remember(undo);
  redo.length=0;
  note();
  fn();
  syncSlots();
  dirty=true;
  refresh();
}
function history(from,to){
  if(!from.length) return;
  remember(to);
  const old=from.pop();
  t=old.t;
  selected=nodes().find(n=>n.id===old.id)??t.root;
  dirty=true;note();refresh();
}
$("undo").onclick=()=>history(undo,redo);
$("redo").onclick=()=>history(redo,undo);
document.addEventListener("keydown",e=>{
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="z"&&!e.target.matches("input,textarea")){
    e.preventDefault();$(e.shiftKey?"redo":"undo").click();
  }
});
function select(n){
  selected=n;
  $("inspector").scrollTop=0;
  refresh();
  $("tree").querySelector(".chosen")?.scrollIntoView({block:"nearest"});
}
function tree(){
  const p=parent(selected);
  const i=p?.children.indexOf(selected);
  const descendants=new Set();
  walk(selected,n=>descendants.add(n));
  $("tree").replaceChildren();
  $("parent").replaceChildren();
  walk(t.root,(n,_,level)=>{
    const row=document.createElement("button");
    const icon=document.createElement("span");
    icon.textContent=icons[n.type];
    row.append(icon,n===t.root?"Gesamte Vorlage":n.id);
    row.style.paddingLeft=(8+level*14)+"px";
    row.classList.toggle("chosen",n===selected);
    row.dataset.node=n.id;
    row.title=labels[n.slot??n.type]??n.id;
    row.onclick=()=>select(n);
    $("tree").append(row);
    if(n.type==="container"&&!descendants.has(n)) $("parent").add(new Option(n.id,n.id,false,n===p));
  });
  const locked=!p || selected.fullBleed;
  $("parent").disabled=!!locked;
  $("parent").parentElement.hidden=!!locked;
  $("up").disabled=locked||!i||!!p.children[i-1].fullBleed;
  $("down").disabled=locked||i===p.children.length-1;
  $("remove").disabled=!p;
  $("destination").textContent="Einfügen in "+(selected.children?selected:p).id;
  $("undo").disabled=!undo.length;$("redo").disabled=!redo.length;
}
function shift(by){
  const list=parent(selected).children;
  const i=list.indexOf(selected);
  list.splice(i,1);list.splice(i+by,0,selected);
}
$("up").onclick=()=>change(()=>shift(-1));
$("down").onclick=()=>change(()=>shift(1));
$("parent").onchange=()=>change(()=>{
  const p=parent(selected);
  const dest=nodes().find(n=>n.id===$("parent").value);
  p.children.splice(p.children.indexOf(selected),1);
  dest.children.push(selected);
});
$("remove").onclick=()=>change(()=>{
  const p=parent(selected);
  p.children.splice(p.children.indexOf(selected),1);selected=p;
});
function unique(key){
  let id=key,i=2;
  while(nodes().some(n=>n.id===id)) id=key+"-"+i++;
  return id;
}
function make(key){
  const common={id:unique(key),width:"fill",height:"content"};
  if(key==="container") return {...common,type:key,mode:"vertical",children:[],gap:20};
  if(key==="logo") return {...common,type:"asset",slot:key,height:{fixed:260},fullBleed:true,fit:"contain"};
  if(key==="foto") return {...common,type:"image",slot:key,height:"fill",fit:"contain",decoration:"none"};
  t.typography??={};
  t.typography[key]??=structuredClone(app.templates[0].typography[key]);
  return {...common,type:"text",slot:key,font:"Lexend",weight:key==="ueberschrift"?700:400,
    color:key==="ueberschrift"?"schnabelgold":"bauchweiss",textAlign:"left",lineHeight:1.2,maxLines:4};
}
$("add").onclick=()=>{
  const key=$("kind").value;
  if(["logo","foto"].includes(key)&&t.slots[key]) return note(labels[key]+" ist bereits vorhanden.");
  change(()=>{
    const dest=selected.children?selected:parent(selected);
    selected=make(key);
    if(key==="logo") t.root.children.unshift(selected);
    else dest.children.push(selected);
  });
};
function backgroundMode(mode){
  if(mode==="image"){
    const img=nodes().find(n=>n.type==="image");
    if(img){
      const p=parent(img);
      p.children.splice(p.children.indexOf(img),1);
    }
    t.background={type:"image",slot:"foto"};
    t.slots.foto={type:"image",required:true};
  }else{
    t.background={type:"color",color:app.ci.defaultBackgroundColor};
    const grant=t.editable?.[t.root.id];
    if(grant?.textOptions) grant.textOptions=grant.textOptions.filter(key=>key==="align");
  }
}

function guides(){
  if(!scene) return;
  const c=$("overlay");
  c.width=scene.width;c.height=scene.height;
  const ctx=c.getContext("2d");
  for(const b of scene.boxes){
    const focus=b.id===selected.id;
    if(!focus&&!$("debug").checked) continue;
    ctx.strokeStyle=focus?"#f0c151":"#44e3ed";
    ctx.setLineDash(focus?[]:[10,8]);
    ctx.lineWidth=focus?6:2;
    ctx.strokeRect(b.x,b.y,b.w,b.h);
  }
}
$("debug").onchange=guides;
$("overlay").onclick=e=>{
  if(!scene) return;
  const r=e.target.getBoundingClientRect();
  const x=(e.clientX-r.left)*scene.width/r.width,y=(e.clientY-r.top)*scene.height/r.height;
  const hits=scene.boxes.filter(b=>x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h).reverse();
  if(hits.length){
    const match=hits.findIndex(b=>b.id===selected.id);
    const id=hits[match===0 && hits.length>1 ? 1:0].id;
    select(nodes().find(n=>n.id===id));
  }
};
function render(){
  if(!t) return;
  const status=$("status");
  for(const b of $("tree").children) b.classList.remove("invalid");
  const content={logo:$("logo").checked,logoBackground:$("backdrop").checked};
  if(photo) content.foto={crop};
  for(const k of Object.keys(roles)) content[k]=$(k).value;
  try{
    scene=app.render(withColors(t,preview.variant),content,photo,$("post"));
    $("sheet").style.setProperty("--ratio",scene.width/scene.height);
    status.textContent=scene.width+" × "+scene.height+" px  ·  Schriftgröße "+Math.round(scene.scale*100)+" %";
    guides();
  }catch(e){
    scene=null;status.textContent=e.message;
    for(const b of $("tree").children) if(e.message.startsWith(b.dataset.node+":")) b.classList.add("invalid");
  }
  status.classList.toggle("error",!scene);
  $("sheet").hidden=$("export").disabled=$("png").disabled=!scene;
}
function refresh(){
  $("name").textContent=t.name+(dirty?" *":"");
  tree();
  const scroll=$("inspector").scrollTop;
  properties(t,selected,app.ci,change,backgroundMode,preview);
  $("inspector").scrollTop=scroll;
  $("variant").hidden=!t.variants?.length;
  $("variant").replaceChildren(new Option("Standard",""),...(t.variants??[]).map(v=>new Option(v.name,v.name)));
  if(!t.variants?.some(v=>v.name===preview.variant)) preview.variant="";
  $("variant").value=preview.variant;
  $("backLabel").hidden=!t.root.children[0]?.optionalBackground;
  render();
}
$("variant").onchange=()=>{preview.variant=$("variant").value;render();};
function openRecipe(value,modified=false){
  const candidate=structuredClone(value);
  candidate.background??={type:"color",color:candidate.backgroundColor??app.ci.defaultBackgroundColor};
  validate(candidate,app.ci);
  t=candidate;selected=t.root;
  undo.length=redo.length=0;
  dirty=modified;preview.variant="";
  $("inspector").scrollTop=0;
  note();refresh();
}
function replaceOK(){return !dirty||confirm("Ungesicherte Änderungen verwerfen?");}
$("templates").onchange=e=>{
  if(replaceOK()) openRecipe(app.templates[Number(e.target.value)]);
  e.target.value="";
};
$("new").onclick=()=>{
  if(!replaceOK()) return;
  const base=structuredClone(app.templates.find(v=>v.id==="textpost"));
  base.id="neue-vorlage";base.name="Neue Vorlage";base.version=1;
  base.root.children=[base.root.children.find(n=>n.type==="container").children[0]];
  base.slots={ueberschrift:{type:"text",required:true}};
  base.root.justifyContent="center";
  openRecipe(base,true);
};
$("copy").onclick=()=>{
  const copy=structuredClone(t);copy.id+="-kopie";copy.name+=" · Kopie";copy.version=1;
  try{openRecipe(copy,true);}catch(e){note(e.message);}
};
$("import").onclick=()=>$("file").click();
$("file").onchange=async e=>{
  const file=e.target.files[0];e.target.value="";
  if(!file||!replaceOK()) return;
  try{openRecipe(JSON.parse(await file.text()));}
  catch(e){note("Import fehlgeschlagen. "+e.message);}
};
$("export").onclick=()=>{
  if(!scene) return;
  download(new Blob([JSON.stringify(t,null,2)+"\n"],{type:"application/json"}),t.id+".v"+t.version+".json");
  dirty=false;refresh();
};
$("png").onclick=()=>$("post").toBlob(blob=>download(blob,t.id+".png"));
window.addEventListener("beforeunload",e=>{if(dirty){e.preventDefault();e.returnValue=true;}});

async function fixture(){
  const id=++sequence;
  const url=new URL("../../"+$("fixtures").value,import.meta.url);
  const {content}=await json(url);
  const image=content.foto?await picture(new URL(content.foto.src,url)):null;
  if(id!==sequence) return;
  photo=image;crop=originalCrop=content.foto?.crop;
  $("orientation").value="original";
  for(const k of Object.keys(roles)) $(k).value=content[k]??"";
  $("logo").checked=!!content.logo;
  $("backdrop").checked=false;
  $("adjust").disabled=!photo;render();
}
$("fixtures").onchange=()=>fixture().catch(e=>note(e.message));
$("orientation").onchange=()=>{
  if(!photo) return;
  const ratio={portrait:.75,landscape:4/3,square:1}[$("orientation").value];
  const r=ratio*photo.naturalHeight/photo.naturalWidth;
  const width=Math.min(1,r),height=Math.min(1,1/r);
  crop=ratio?{x:(1-width)/2,y:(1-height)/2,width,height}:originalCrop;
  render();
};
function cropImage(img,initial){
  editCrop(img,initial,rect=>{
    photo=img;crop=originalCrop=rect;$("orientation").value="original";$("adjust").disabled=false;render();
  },()=>{});
}
$("adjust").onclick=()=>cropImage(photo,crop);
$("pick").onclick=()=>$("photo").click();
$("photo").onchange=async e=>{
  const file=e.target.files[0];e.target.value="";
  if(!file) return;
  try{cropImage(await picture(file));}catch(e){note(e.message);}
};
$("test").oninput=e=>{if(e.target.matches("textarea,input[type=checkbox]")) render();};
async function init(){
  app=await studio();
  $("templates").add(new Option("Vorlage öffnen …",""));
  app.templates.forEach((v,i)=>$("templates").add(new Option(v.name,i)));
  const catalog=await json("../preview/catalog.json");
  for(const [url,name] of Object.entries(catalog.fixtures)) $("fixtures").add(new Option(name,url));
  await fixture();
  openRecipe(app.templates[0]);
}
init().catch(e=>note(e.message));
