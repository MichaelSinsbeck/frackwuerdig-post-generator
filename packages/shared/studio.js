import {loadDecorations} from "../renderer/decorations.js";
import {layout} from "../layout-engine/layout.js";
import {logoFiles} from "../renderer/motifs.js";
import {draw} from "../renderer/canvas.js";
export {editCrop} from "./crop.js";

export const $=id=>document.getElementById(id);
export const roles={ueberschrift:"Überschrift",unterueberschrift:"Unterüberschrift",kommentar:"Kommentar"};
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
export function orientation(img,crop){
  const w=img.naturalWidth*(crop?.width??1),h=img.naturalHeight*(crop?.height??1);
  return Math.abs(w-h)<.5 ? "square" : w>h ? "landscape" : "portrait";
}

export async function studio(){
  const ci=await json(asset("data/ci.json"));
  const logos={};
  const [logo,tape,decorations]=await Promise.all([
    picture(asset("assets/logos/"+ci.assets.logo)),
    picture(asset("assets/decorations/"+ci.assets.tape)),
    loadDecorations(picture),
    ...Object.entries(logoFiles).map(async ([type,file])=>{
      // Einzelne fehlende Logos sollen den übrigen Generator nicht blockieren.
      logos[type]=await picture(asset("assets/logos/"+file)).catch(()=>null);
    }),
    ...["400 32px Lexend","700 32px Lexend","400 60px CaveatBrush"].map(async font=>{
      if(!(await document.fonts.load(font)).length) throw Error("Schrift fehlt: "+font);
    })
  ]);
  decorations.tape=tape;
  const ctx=document.createElement("canvas").getContext("2d");
  function render(post,content,foto,canvas,scale,layers){
    const scene=layout(post,content,{logo,foto,decorations},ci,(font,text)=>{
      ctx.font=font;
      return ctx.measureText(text);
    },scale);
    draw(canvas,scene,layers,ci.colors);
    return scene;
  }
  return {ci,render,decorations,logos};
}
