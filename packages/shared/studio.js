import {loadDecorations} from "../renderer/decorations.js";
import {groups,modifiers} from "./modifiers.js";
import {layout} from "../layout-engine/layout.js";
import {draw} from "../renderer/canvas.js";
export {editCrop} from "./crop.js";

export const $=id=>document.getElementById(id);
export const roles={ueberschrift:"Überschrift",unterueberschrift:"Unterüberschrift",kommentar:"Kommentar"};
export const types={logo:"asset",foto:"image",ueberschrift:"text",unterueberschrift:"text",kommentar:"text"};
export const asset=path=>new URL("../../public/"+path,import.meta.url);
export async function json(url){
  const res=await fetch(url);
  if(!res.ok) throw Error("Datei fehlt: "+url);
  return res.json();
}
export async function picture(src){
  const img=new Image();
  const local=typeof src?.arrayBuffer==="function";
  img.src=local ? URL.createObjectURL(src) : src;
  try {await img.decode();return img;}
  catch {throw Error("Bild konnte nicht geladen werden.");}
  finally {if(local) URL.revokeObjectURL(img.src);}
}
export function download(blob,name){
  const link=document.createElement("a");
  link.download=name;
  link.href=URL.createObjectURL(blob);
  link.click();
  setTimeout(()=>URL.revokeObjectURL(link.href),30000);
}
export function walk(node,fn,parent=null,depth=0){
  if(depth>30) throw Error("Zu viele Verschachtelungen.");
  fn(node,parent,depth);
  for(const child of node.children ?? []) walk(child,fn,node,depth+1);
}
export function orientation(img,crop){
  const w=img.naturalWidth*(crop?.width??1),h=img.naturalHeight*(crop?.height??1);
  return Math.abs(w-h)<.5 ? "square" : w>h ? "landscape" : "portrait";
}

export function validate(t,ci){
  if(!t?.id || !t.name || !t.version || t.root?.type!=="container" || !t.slots || !t.canvas)
    throw Error("Vorlage unvollständig. Name, ID, Version, Canvas, Slots und Wurzel prüfen.");
  if(typeof t.name!=="string" || typeof t.id!=="string" || !Number.isInteger(t.version) || t.version<1 ||
      ![t.canvas.width,t.canvas.height].every(v=>Number.isInteger(v)&&v>0&&v<=8192))
    throw Error("Vorlagenname, Version oder Canvasgröße prüfen.");
  if(!["color","image"].includes(t.background?.type ?? "color")) throw Error("Ungültiger Hintergrund.");
  if(t.background?.type==="image" && t.background.slot!=="foto") throw Error("Hintergrund braucht das Foto.");
  const formats=t.slots.foto?.formats;
  if(formats && (!Array.isArray(formats)||formats.some(v=>!["portrait","landscape","square"].includes(v))))
    throw Error("Ungültiges Fotoformat.");
  const variantNames=new Set();
  if(t.variants!==undefined && !Array.isArray(t.variants)) throw Error("Farbvarianten als Liste angeben.");
  for(const v of t.variants??[]){
    if(!v.name || variantNames.has(v.name) || !v.colors || typeof v.colors!=="object" ||
      Object.entries(v.colors).some(([a,b])=>![a,b].every(key=>Object.hasOwn(ci.colors,key))))
      throw Error("Farbvarianten brauchen eindeutige Namen und gültige CI-Farben.");
    variantNames.add(v.name);
  }
  const ids=new Set(),used=new Set(),photos=new Set();
  if(t.background?.type==="image") used.add("foto");
  walk(t.root,(n,parent)=>{
    const fail=msg=>{throw Error(n.id+": "+msg);};
    if(!n.id || typeof n.id!=="string" || ids.has(n.id) || ["__proto__","textScale"].includes(n.id)) fail("ID fehlt oder ist doppelt.");
    ids.add(n.id);
    for(const key of ["width","height"]){
      const size=n[key];
      if(size==null||size==="content"||size==="fill") continue;
      const kinds=key==="height"?["fixed","relative","fill"]:["fixed","relative"];
      if(!kinds.some(k=>Number.isFinite(size[k]) && size[k]>0) || Object.keys(size).length!==1)
        fail("Ungültige Größe.");
    }
    for(const bg of [n.background,n.optionalBackground]){
      if(bg && (!Object.hasOwn(ci.colors,bg.color) || !(Number.isFinite(bg.opacity??1) && (bg.opacity??1)>=0 && (bg.opacity??1)<=1)))
        fail("Hinterlegung prüfen.");
    }
    if(n.overlayFirstPhoto!==undefined && (typeof n.overlayFirstPhoto!=="boolean" ||
      n.type!=="asset" || (n.overlayFirstPhoto && t.root.children[1]?.type!=="image")))
      fail("Für das überlagerte Logo muss direkt nach der Kopfzeile ein Foto stehen.");
    if(n.type==="image") photos.add(n.id);
    if(n.modifiers!==undefined){
      if(n.type!=="image") fail("Fotogestaltung benötigt ein Foto.");
      modifiers(n);
    }
    if(n.type==="image" && !["none","tape","polaroid"].includes(n.decoration??"none")) fail("Unbekannte Dekoration.");
    if(n.type==="asset" && (!n.fullBleed || n.height?.fixed!==260 || n.width!=="fill")) fail("Logo benötigt die feste Kopfzeile.");
    if(n.type==="text" && !["left","center","right"].includes(n.textAlign??"left")) fail("Textausrichtung prüfen.");
    if(ids.size>500) fail("Zu viele Elemente.");
    if(n.type==="container"){
      if(!Array.isArray(n.children)||!n.children.length) fail("Container ist leer.");
      if(n.mode && n.mode!=="vertical") fail("Nur vertikale Container möglich.");
    } else {
      if(!Object.hasOwn(types,n.slot)||types[n.slot]!==n.type||t.slots[n.slot]?.type!==n.type)
        fail("Inhaltsfeld prüfen.");
      if(n.children) fail("Nur Container dürfen Kinder haben.");
      used.add(n.slot);
    }
    if(n.type==="text"){
      const sizes=t.typography?.[n.slot];
      if(!(sizes?.minSize>0 && sizes.defaultSize>=sizes.minSize)) fail("Schriftgrößen prüfen.");
      if(!Object.hasOwn(ci.colors,n.color)) fail("Unbekannte Textfarbe.");
      if(!((n.font==="Lexend" && [400,700].includes(n.weight))||(n.font==="Caveat Brush" && n.weight===400)))
        fail("Schrift oder Schnitt nicht verfügbar.");
      if(!(n.lineHeight>0) || (n.maxLines!=null && (!Number.isInteger(n.maxLines)||n.maxLines<1))) fail("Zeilen prüfen.");
    }
    if(n.fullBleed && (n.type!=="asset" || parent!==t.root || parent.children[0]!==n))
      fail("Die Kopfzeile muss ganz oben stehen.");
    if(n.height==="fill" && parent?.height==="content") fail("Flexible Höhe braucht eine feste oder flexible Elternhöhe.");
    if(n.type==="image" && t.background?.type==="image") fail("Foto bereits als Hintergrund belegt.");
  });
  for(const [key,setting] of Object.entries(t.editable??{})){
    if(key==="textScale"){
      if(!(setting.min>0 && setting.min<=1 && Number.isFinite(setting.min))) throw Error("Ungültige Mindestskalierung.");
    }else if(setting?.textOptions){
      const options=setting.textOptions;
      const allowed=t.background?.type==="image"?["align","position","background","color"]:["align"];
      if(key!==t.root.id || !Array.isArray(options) || options.some(k=>!allowed.includes(k)) ||
         new Set(options).size!==options.length || (options.includes("color") && !options.includes("background")))
        throw Error("Textfreigaben prüfen: "+key);
    }else if(setting?.modifiers){
      if(!photos.has(key) || !Array.isArray(setting.modifiers) ||
        new Set(setting.modifiers).size!==setting.modifiers.length ||
        setting.modifiers.some(k=>typeof k!=="string" || !Object.hasOwn(groups,k)))
        throw Error("Fotogestaltung prüfen: "+key);
    }else if(!ids.has(key) || !Array.isArray(setting?.decoration) || setting.decoration.some(v=>!["none","tape","polaroid"].includes(v)))
      throw Error("Freigabe prüfen: "+key);
  }
  for(const key of new Set([...Object.keys(t.slots),...used])){
    if(!used.has(key)||t.slots[key]?.type!==types[key]) throw Error("Ungültiges Inhaltsfeld: "+key);
  }
}

export function minimumScale(t){
  let minimum=t.editable?.textScale?.min ?? 1;
  walk(t.root,n=>{
    if(n.type==="text"){
      const size=t.typography[n.slot];
      minimum=Math.max(minimum,size.minSize/size.defaultSize);
    }
  });
  return minimum;
}

export async function studio({loadTemplates=true}={}){
  const [ci,files,dialog]=await Promise.all([
    json(asset("data/ci.json")),loadTemplates ? json(asset("templates/manifest.json")) : [],
    $("crop") ? "" : fetch(new URL("./crop.html",import.meta.url)).then(r=>r.text())
  ]);
  document.body.insertAdjacentHTML("beforeend",dialog);
  const [logo,tape,templates,decorations]=await Promise.all([
    picture(asset("assets/logos/"+ci.assets.logo)),picture(asset("assets/decorations/"+ci.assets.tape)),
    Promise.all(files.map(name=>json(asset("templates/"+name)))),
    loadDecorations(picture),
    ...['400 32px Lexend','700 32px Lexend','400 32px "Caveat Brush"'].map(async font=>{
      if(!(await document.fonts.load(font)).length) throw Error("Schrift fehlt: "+font);
    })
  ]);
  decorations.tape=tape;
  const ctx=document.createElement("canvas").getContext("2d");
  function render(t,content,foto,canvas,scale=1){
    validate(t,ci);
    if (t.slots.foto?.formats?.length && content.foto && foto && !t.slots.foto.formats.includes(orientation(foto,content.foto.crop)))
      throw Error("Fotoformat passt nicht zur Vorlage. Ausschnitt ändern.");
    if(scale!==1 && t.editable?.textScale){
      t=structuredClone(t);
      const factor=Math.min(1,Math.max(scale,minimumScale(t)));
      for(const size of Object.values(t.typography)) size.defaultSize*=factor;
    }
    const scene=layout(t,content,{logo,tape,foto,decorations},ci,(font,text)=>{
      ctx.font=font;
      return ctx.measureText(text);
    });
    draw(canvas,scene);
    return scene;
  }
  return {ci,templates,render,decorations};
}

// Farbvarianten ersetzen nur die Farb-IDs, nie den Aufbau des Rezepts.
export function withColors(template,variant){
  const mapping=template.variants?.find(v=>v.name===variant)?.colors;
  if(!mapping) return template;
  const t=structuredClone(template);
  function apply(obj){
    if(obj?.color && Object.hasOwn(mapping,obj.color)) obj.color=mapping[obj.color];
  }
  apply(t.background);
  walk(t.root,n=>{apply(n);apply(n.background);apply(n.optionalBackground);});
  return t;
}
