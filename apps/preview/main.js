import {groups,modifiers} from "../../packages/shared/modifiers.js";
import {loadDecorations} from "../../packages/renderer/decorations.js";
import {layout} from "../../packages/layout-engine/layout.js";
import {draw} from "../../packages/renderer/canvas.js";
import {editCrop} from "../../packages/shared/crop.js";

const $ = id => document.getElementById(id);
const form = $("editor"), canvas = $("post"), guides = $("guides");
const status = document.querySelector("[role=status]");
const ctx = document.createElement("canvas").getContext("2d");
const fields = ["ueberschrift","unterueberschrift","kommentar"];
let ci, recipe, logo, tape, decorations, photoNode, foto, crop, busy=false, result;

async function json(url) {
  if (typeof url?.text === "function") return JSON.parse(await url.text());
  const response=await fetch(url,{cache:"no-store"});
  if(!response.ok) throw Error("Datei fehlt: "+url);
  return response.json();
}

async function loadImage(url) {
  const image = new Image();
  image.src = url;
  try { await image.decode(); }
  catch { throw Error("Bild konnte nicht geladen werden: "+url); }
  return image;
}

function invalidate(message,error=true) {
  result=null;
  $("save").disabled=canvas.hidden=guides.hidden=true;
  status.classList.toggle("error",error);
  status.textContent=message;
}

function debug() {
  guides.hidden=!result || !$("debug").checked;
  if(guides.hidden) return;
  guides.width=result.width;
  guides.height=result.height;
  const g=guides.getContext("2d");
  g.font="22px monospace";
  g.lineWidth=3;
  for(const {id,x,y,w,h} of result.boxes) {
    g.strokeStyle="#00eaff";
    g.strokeRect(x,y,w,h);
    g.fillStyle="#101820cc";
    g.fillRect(x,y,g.measureText(id).width+10,28);
    g.fillStyle="#00eaff";
    g.fillText(id,x+5,y+22);
  }
}

function zoom() {
  const actual=$("actual").checked;
  $("viewport").classList.toggle("actual",actual);
  canvas.parentElement.style.width=actual ? canvas.width/window.devicePixelRatio+"px" : "";
}

function render() {
  if (busy || !recipe) return;
  try {
    const input=Object.fromEntries(fields.map(key=>[key,form.elements[key].value]));
    input.logo=form.elements.logo.checked;
    const backdrop=form.elements.logoBackground;
    backdrop.parentElement.hidden=!input.logo || !recipe.root.children[0]?.optionalBackground;
    input.logoBackground=input.logo && backdrop.checked;
    if(foto) input.foto={crop};
    if(photoNode) photoNode.modifiers=Object.fromEntries(Object.keys(groups).map(k=>[k,$(k).value]));
    result=layout(recipe,input,{logo,foto,tape,decorations},ci,(font,text)=>{
      ctx.font=font;
      return ctx.measureText(text);
    });
    draw(canvas,result);
    zoom();
    canvas.hidden=$("save").disabled=false;
    status.className="";
    status.textContent=result.width+" × "+result.height+" px · Schriftgröße "+Math.round(result.scale*100)+" %";
    debug();
  } catch(e) { invalidate(e.message); }
}

async function loadTask(fn) {
  busy=true;
  invalidate("Wird geladen …",false);
  document.querySelector("main").inert=true;
  try {
    await fn();
    busy=false;
    render();
  } catch(e) {invalidate(e.message);}
  finally {
    busy=false;
    document.querySelector("main").inert=false;
  }
}

async function loadRecipe() {
  recipe=null;
  const t=await json($("recipe").files[0] ?? $("layout").value);
  async function fonts(node) {
    if(node.type==="text") {
      const faces=await document.fonts.load(node.weight+' 48px "'+node.font+'"');
      if(!faces.length) throw Error("Schrift fehlt: "+node.font);
    } else if(node.children) await Promise.all(node.children.map(fonts));
  }
  await fonts(t.root);
  for(const key of [...fields,"logo"]) form.elements[key].parentElement.hidden=!t.slots[key];
  $("imageControls").hidden=!t.slots.foto;
  function findPhoto(node) {
    if (node.type==="image" && node.slot==="foto") return node;
    for (const child of node.children ?? []) {
      const match=findPhoto(child);
      if (match) return match;
    }
  }
  photoNode=findPhoto(t.root);
  if(photoNode?.fit==="cover" && !t.editable?.[photoNode.id]?.modifiers?.length) photoNode=null;
  $("effects").replaceChildren();
  if(photoNode){
    const defaults=modifiers(photoNode);
    for(const [key,group] of Object.entries(groups)){
      const label=document.createElement("label"),select=document.createElement("select");
      select.id=key;
      for(const [value,title] of Object.entries(group.items)) select.add(new Option(title,value));
      select.value=defaults[key];
      label.append(group.label,select);
      $("effects").append(label);
    }
  }
  recipe=t;
}

async function loadContent() {
  const file=$("inputFile").files[0];
  const {content}=await json(file ?? $("fixture").value);
  if (!content || typeof content!=="object") throw Error("Testinhalt benötigt ein content-Objekt.");
  for(const key of fields) form.elements[key].value=content[key] ?? "";
  form.elements.logo.checked=Boolean(content.logo);
  form.elements.logoBackground.checked=Boolean(content.logoBackground);
  $("photo").value="";
  foto=null;
  crop=content.foto?.crop;
  $("adjust").disabled=true;
  if(!file && content.foto?.src) {
    const url=new URL(content.foto.src,new URL($("fixture").value,document.baseURI));
    if(url.origin!==location.origin) throw Error("Bitte ein lokales Foto auswählen.");
    foto=await loadImage(url);
    $("adjust").disabled=false;
  }
}

function importSelect(id,fileId,load) {
  const select=$(id), picker=$(fileId);
  select.onchange=()=>{
    picker.value="";
    loadTask(load);
  };
  picker.onchange=()=>{
    select.selectedIndex=picker.files.length ? -1 : 0;
    loadTask(load);
  };
}

async function start() {
  ci=await json("public/data/ci.json");
  const catalog=await json("apps/preview/catalog.json");
  for(const id of ["layout","fixture"]) {
    for(const [url,name] of Object.entries(catalog[id+"s"])) $(id).add(new Option(name,url));
  }
  if(ci.assets?.tape) tape=await loadImage("public/assets/decorations/"+ci.assets.tape).catch(()=>null);
  decorations=await loadDecorations(loadImage);
  decorations.tape=tape;
  if(ci.assets?.logo) logo=await loadImage("public/assets/logos/"+ci.assets.logo).catch(()=>null);
  importSelect("layout","recipe",loadRecipe);
  importSelect("fixture","inputFile",loadContent);
  await loadRecipe();
  await loadContent();
}

$("photo").onchange=()=>{
  const file=$("photo").files[0];
  if(!file) return;
  loadTask(async()=>{
    const url=URL.createObjectURL(file);
    try {
      const image=await loadImage(url);
      const initial=foto ? undefined : crop;
      editCrop(image,initial,box=>{
        foto=image;
        crop=box;
        $("adjust").disabled=false;
        render();
      },()=>{$("photo").value="";render();});
    } finally { URL.revokeObjectURL(url); }
  });
};
$("adjust").onclick=()=>editCrop(foto,crop,box=>{crop=box;render();},()=>{});
$("reset").onclick=()=>loadTask(loadContent);
$("debug").onchange=debug;
$("actual").onchange=zoom;
window.addEventListener("resize",zoom);
form.oninput=e=>{if(e.target!==$("photo")) render();};
$("save").onclick=()=>canvas.toBlob(blob=>{
  if(!blob) return invalidate("PNG konnte nicht erstellt werden.");
  const link=document.createElement("a");
  link.href=URL.createObjectURL(blob);
  link.download=recipe.id+".png";
  link.click();
  setTimeout(()=>URL.revokeObjectURL(link.href),30000);
});
loadTask(start);
