import {margins} from "../shared/modifiers.js";
import {textRules} from "./free-post.js";

const inset=64, logoHeight=260, photoGap=36, textGap=20;
function wrap(text, width, measure) {
  const lines = [];
  for (const paragraph of text.split(/\r?\n/)) {
    let line = "";
    for (const word of paragraph.trim().split(/\s+/)) {
      if (measure(word) > width) return null;
      const next = line ? line + " " + word : word;
      if (measure(next) > width) {
        lines.push(line);
        line = word;
      } else line = next;
    }
    lines.push(line);
  }
  return lines;
}

const finite = Number.isFinite;
const clamp = (x, min, max) => Math.min(max, Math.max(min, x));
const check = (ok, message) => { if (!ok) throw Error(message); };
const epsilon = 1e-6;

function source(image, crop = {x:0,y:0,width:1,height:1}) {
  const {x,y,width,height} = crop;
  check([x,y,width,height].every(finite) && x>=0 && y>=0 && width>0 && height>0 &&
    x+width<=1+epsilon && y+height<=1+epsilon, "Ungültiger Bildausschnitt.");
  const {naturalWidth:w,naturalHeight:h} = image;
  check(w>0 && h>0, "Bild fehlt oder hat keine Größe.");
  return {image, x:x*w,y:y*h,w:width*w,h:height*h};
}

function picture(src,cover,x,y,w,h){
  const scale=cover ? Math.max(w/src.w,h/src.h) : Math.min(w/src.w,h/src.h);
  const dw=cover?w:src.w*scale, dh=cover?h:src.h*scale;
  return {image:src.image,rect:[
    cover ? src.x+(src.w-dw/scale)/2 : src.x, cover ? src.y+(src.h-dh/scale)/2 : src.y,
    cover ? dw/scale : src.w, cover ? dh/scale : src.h,
    x+(w-dw)/2,y+(h-dh)/2,dw,dh
  ]};
}

function textColor(rule,mode){
  if(mode==="black") return "frackschwarz";
  if(mode==="white") return "bauchweiss";
  if(mode==="inverse" && rule.key!=="ueberschrift") return "frackschwarz";
  return rule.color;
}

// Text gemeinsam verkleinern, bis Umbrüche und Mindesthöhe des Fotos passen.
function fitText(fields,width,height,metrics){
  function measure(scale){
    const rows=[];
    let used=0;
    for(const field of fields){
      const size=field.size*scale;
      const font=field.weight+' '+size+'px "Lexend"';
      const lines=wrap(field.value,width,text=>metrics(font,text).width);
      if(!lines) return;
      const step=size*field.lineHeight;
      if(rows.length) used+=textGap;
      rows.push({font,lines,step,y:used,color:field.color});
      used+=step*lines.length;
    }
    if(used<=height) return {rows,used};
  }
  const normal=measure(1);
  if(normal) return normal;
  let low=Math.max(...fields.map(f=>f.min/f.size)),high=1;
  let best=measure(low);
  if(!best) throw Error("Der Text passt nicht in den Post. Kürze ihn oder füge einen Umbruch in ein langes Wort ein.");
  while(high-low>.001){
    const mid=(low+high)/2;
    const candidate=measure(mid);
    if(candidate){best=candidate;low=mid;}
    else high=mid;
  }
  return best;
}

function photoHeight(available,min,max,balance){
  const auto=clamp(available*.55,min+(max-min)*.35,min+(max-min)*.75);
  return balance<=.5 ? min+(auto-min)*2*balance : auto+(max-auto)*(2*balance-1);
}

export function layout(post,content,images,ci,metrics,scale=1){
  const {width,height,photoMode,balance,align,modifiers}=post;
  const {colors}=ci;
  const commands=[],boxes=[];
  const edge=photoMode==="edge", full=photoMode==="full";
  const split=edge || photoMode==="classic";
  const photoFirst=split && post.textPosition!=="top";
  const header=content.logo && images.logo;
  const backed=header && content.logoBackground && (edge || full);
  const overlay=header && !backed && edge && photoFirst;
  const top=header && !overlay ? logoHeight : edge && photoFirst ? 0 : inset;
  const bottom=edge && !photoFirst ? 0 : inset;
  const available=height-top-bottom;
  const photo=photoMode!=="none" && source(images.foto,content.foto?.crop);
  const frame=!edge && modifiers ? margins(modifiers) : {top:0,bottom:0,left:0,right:0};
  const minPhoto=split ? Math.max(270,overlay?logoHeight+135:0)+frame.top+frame.bottom : 0;
  const padding=full?32:0;
  const blockWidth=width-2*inset;
  const textWidth=blockWidth-2*padding;
  const fields=textRules.filter(rule=>content[rule.key]?.trim()).map(rule=>({
    ...rule,value:content[rule.key],size:rule.size*scale,color:colors[textColor(rule,post.color)]
  }));
  const maxText=available-2*padding-(split?photoGap+minPhoto:0);
  const text=fitText(fields,textWidth,maxText,metrics);
  let blockHeight=text.used+2*padding;
  let blockY=top+(available-blockHeight)*balance;

  if(full){
    const y=backed?logoHeight:0;
    commands.push(picture(photo,true,0,y,width,height-y));
  }
  if(split){
    const maxPhoto=available-photoGap-blockHeight;
    const h=photoHeight(available,minPhoto,maxPhoto,balance);
    blockHeight+=maxPhoto-h;
    blockY=photoFirst?top+h+photoGap:top;
    const x=edge?0:inset, y=photoFirst?top:top+blockHeight+photoGap;
    const w=width-2*x;
    boxes.push({id:"foto",x,y,w,h});
    const image=picture(photo,edge,x+frame.left,y+frame.top,
      w-frame.left-frame.right,h-frame.top-frame.bottom);
    if(edge) image.sides=photoFirst ? (backed?["top","bottom"]:["bottom"]) : ["top"];
    if(modifiers && Object.values(modifiers).some(v=>v!=="none")){
      image.style=modifiers;
      image.assets=images.decorations;
      image.color=colors.bauchweiss;
    }
    commands.push(image);
  }
  const photoEnd=commands.length;
  if(header){
    if(backed){
      const bar={fill:colors.frackschwarz,alpha:1,rect:[0,0,width,logoHeight]};
      // Der Balken überdeckt hintere Dekorationen, aber nicht die obere Fotolinie.
      if(photoFirst && ["sketch","double"].includes(modifiers?.edge)){
        bar.line={rect:commands[photoEnd-1].rect,sides:["top"],edge:modifiers.edge,color:colors.bauchweiss};
      }
      commands.push(bar);
    }
    commands.push(picture(source(header),false,0,0,width,logoHeight));
  }
  boxes.push({id:"textblock",x:inset,y:blockY,w:blockWidth,h:blockHeight});
  if(fields.length && post.backdrop!=="off"){
    commands.push({fill:colors.frackschwarz,alpha:post.backdrop==="strong"?1:.85,
      rect:[inset,blockY,blockWidth,blockHeight]});
  }
  const x=inset+padding+(align==="right"?textWidth:align==="center"?textWidth/2:0);
  const start=blockY+(blockHeight-text.used)/2;
  for(const row of text.rows){
    const {font,step,color}=row;
    const {actualBoundingBoxAscent:up,actualBoundingBoxDescent:down}=metrics(font,"ÄHg");
    let y=start+row.y+(step+up-down)/2;
    for(const line of row.lines){
      commands.push({text:line,font,align,color,x,y});
      y+=step;
    }
  }
  return {width,height,commands,photoEnd,boxes,background:colors.frackschwarz};
}
