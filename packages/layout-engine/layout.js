import {margins} from "../shared/modifiers.js";
import {textRules} from "./free-post.js";

const inset=64, logoHeight=260, photoGap=36, textGap=20, minPhotoSide=270;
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
      if(rows.length) used+=textGap+field.extra;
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

// Alle Werte beziehen sich auf die Postbreite. Bei Konflikten nach einem
// Inhaltswechsel bleiben die Proportionen der noch gültigen Freiräume erhalten.
export function layout(post,content,images,ci,metrics,scale=1){
  const fields=textRules.filter(rule=>content[rule.key]?.trim());
  const pairs=fields.slice(1).map((field,i)=>fields[i].key+"-"+field.key);
  const mode=post.photoMode, above=post.textPosition==="top";
  const keys=["textLeft","textRight",...pairs];
  if(mode==="classic") keys.push("photoLeft","photoRight");
  if(mode==="classic" || mode==="edge") keys.push("between");
  if(mode!=="full"){
    if(mode!=="edge" || above) keys.push("top");
    if(mode!=="edge" || !above) keys.push("bottom");
  }
  const spaces=Object.fromEntries(keys.map(key=>{
    const value=post.spaces?.[key];
    return [key,finite(value) && value>0 ? value : 0];
  }));
  function calculate(values){
    const px=key=>(values[key]||0)*post.width;
    return compose(post,content,images,ci,metrics,scale,fields,pairs,px,keys);
  }
  function limit(values,upper){
    let low=0;
    for(let i=0;i<16;i++){
      const mid=(low+upper)/2;
      try{ calculate(values(mid)); low=mid; }
      catch{ upper=mid; }
    }
    return low;
  }
  let scene;
  try{ scene=calculate(spaces); }
  catch(error){
    if(!Object.values(spaces).some(Boolean)) throw error;
    calculate({}); // Auch ohne Freiräume ungültige Inhalte wie bisher melden.
    const scaled=factor=>Object.fromEntries(keys.map(k=>[k,spaces[k]*factor]));
    Object.assign(spaces,scaled(limit(scaled,1)));
    scene=calculate(spaces);
  }
  scene.spaces=spaces;
  // Nur bei Positionswechsel auswerten. Alle anderen Werte bleiben fest.
  scene.spaceLimit=key=>limit(value=>({...spaces,[key]:value}),post.height/post.width);
  return scene;
}

function compose(post,content,images,ci,metrics,scale,rules,pairs,px,keys){
  const {width,height,photoMode,balance,align,modifiers}=post;
  const {colors}=ci;
  const commands=[],boxes=[];
  const edge=photoMode==="edge", full=photoMode==="full";
  const split=edge || photoMode==="classic";
  const photoFirst=split && post.textPosition!=="top";
  const header=content.logo && images.logo;
  const backed=header && content.logoBackground && (edge || full);
  const overlay=header && !backed && edge && photoFirst;
  const top=px("top")+(header && !overlay ? logoHeight : edge && photoFirst ? 0 : inset);
  const bottom=edge && !photoFirst ? 0 : inset;
  const available=height-top-bottom-px("bottom");
  const gap=photoGap+px("between");
  const photo=photoMode!=="none" && source(images.foto,content.foto?.crop);
  const frame=!edge && modifiers ? margins(modifiers) : {top:0,bottom:0,left:0,right:0};
  const minPhoto=split ? Math.max(minPhotoSide,overlay?logoHeight+135:0)+frame.top+frame.bottom : 0;
  const padding=full?32:0;
  const blockX=inset+px("textLeft");
  const blockWidth=width-blockX-inset-px("textRight");
  const textWidth=blockWidth-2*padding;
  const fields=rules.map((rule,i)=>({
    extra:px(pairs[i-1]),
    ...rule,value:content[rule.key],size:rule.size*scale,color:colors[textColor(rule,post.color)]
  }));
  const maxText=available-2*padding-(split?gap+minPhoto:0);
  const text=fitText(fields,textWidth,maxText,metrics);
  let blockHeight=text.used+2*padding;
  let blockY=top+(available-blockHeight)*balance;

  if(full){
    const y=backed?logoHeight:0;
    commands.push(picture(photo,true,0,y,width,height-y));
  }
  if(split){
    const maxPhoto=available-gap-blockHeight;
    const reserved=pairs.reduce((sum,key)=>sum+px(key),px("between"));
    const h=photoHeight(available-reserved,minPhoto,maxPhoto,balance);
    blockHeight+=maxPhoto-h;
    blockY=photoFirst?top+h+gap:top;
    const x=edge?0:inset+px("photoLeft"), y=photoFirst?top:top+blockHeight+gap;
    const w=edge?width:width-x-inset-px("photoRight");
    check(w-frame.left-frame.right>=minPhotoSide,"Zu wenig Platz für das Foto.");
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
  boxes.push({id:"textblock",x:blockX,y:blockY,w:blockWidth,h:blockHeight});
  if(fields.length && post.backdrop!=="off"){
    commands.push({fill:colors.frackschwarz,alpha:post.backdrop==="strong"?1:.85,
      rect:[blockX,blockY,blockWidth,blockHeight]});
  }
  const x=blockX+padding+(align==="center"?textWidth/2:0);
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
  const markers=[];
  function mark(key,x,y,w,h,side=false){
    if(keys.includes(key)) markers.push({key,x,y,w,h,side});
  }
  mark("top",inset,top-px("top"),width-2*inset,px("top"));
  mark("bottom",inset,top+available,width-2*inset,px("bottom"));
  for(const box of boxes){
    const prefix=box.id==="foto"?"photo":"text";
    mark(prefix+"Left",inset,box.y,px(prefix+"Left"),box.h,true);
    mark(prefix+"Right",box.x+box.w,box.y,px(prefix+"Right"),box.h,true);
  }
  const boundary=photoFirst?blockY-gap:blockY+blockHeight;
  mark("between",inset,boundary+photoGap/2,width-2*inset,px("between"));
  pairs.forEach((key,i)=>{
    const y=start+text.rows[i+1].y-textGap/2-px(key);
    mark(key,blockX+padding,y,textWidth,px(key));
  });
  return {markers,width,height,commands,photoEnd,boxes,background:colors.frackschwarz};
}
