import {modifiers,margins,tapeSize} from "../shared/modifiers.js";
// Layout für die vertikale Fotopost-Vorlage v1. Maße in Zielpixeln.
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
const offset = (align, free) => align === "end" ? free : align === "center" ? free/2 : 0;
const check = (ok, message) => { if (!ok) throw Error(message); };
const epsilon = 1e-6;
class Overflow extends Error {}

function length(value, basis) {
  const size = value?.relative != null ? value.relative * basis : value?.fixed ?? value;
  check(finite(size) && size >= 0, "Ungültige Länge oder unbekanntes Bezugsmaß.");
  return size;
}

function edges(value = 0, w, h) {
  const side = key => value?.[key] ?? (typeof value === "number" || value.fixed != null || value.relative != null ? value : 0);
  return {left:length(side("left"),w), right:length(side("right"),w),
          top:length(side("top"),h), bottom:length(side("bottom"),h)};
}

function source(image, crop = {x:0,y:0,width:1,height:1}) {
  const {x,y,width,height} = crop;
  check([x,y,width,height].every(finite) && x>=0 && y>=0 && width>0 && height>0 &&
    x+width<=1+epsilon && y+height<=1+epsilon, "Ungültiger Bildausschnitt.");
  const {naturalWidth:w,naturalHeight:h} = image;
  check(w>0 && h>0, "Bild fehlt oder hat keine Größe.");
  return {image, x:x*w,y:y*h,w:width*w,h:height*h};
}

function picture(src, node, x,y,w,h) {
  const cover = node.fit === "cover";
  const scale = cover ? Math.max(w/src.w,h/src.h)
    : Math.min(w/src.w,h/src.h,node.allowUpscale === false ? 1 : Infinity);
  const dw = cover ? w : src.w*scale, dh = cover ? h : src.h*scale;
  return {image:src.image, rect:[
    cover ? src.x+(src.w-dw/scale)/2 : src.x, cover ? src.y+(src.h-dh/scale)/2 : src.y,
    cover ? dw/scale : src.w, cover ? dh/scale : src.h,
    x+offset(node["justify-self"] ?? "center",w-dw),
    y+offset(node["align-self"] ?? "center",h-dh),dw,dh
  ]};
}

// Begrenzte Kinder zuerst festlegen, dann den Rest neu gewichten.
function distribute(items, space) {
  let open = items.filter(i => i.weight);
  while (open.length) {
    const total = open.reduce((sum,i) => sum+i.weight,0);
    for (const i of open) {
      i.share = space*i.weight/total;
      i.h = clamp(i.share,i.min,i.max);
    }
    const used = open.reduce((sum,i) => sum+i.h,0);
    const fixed = open.filter(i => used > space ? i.h > i.share : i.h < i.share);
    if (!fixed.length) break;
    for (const i of fixed) space -= i.h;
    open = open.filter(i => !fixed.includes(i));
  }
}

export function layout(template, content, images, ci, metrics) {
  const {width,height} = template.canvas;
  check([width,height].every(n => Number.isInteger(n) && n>0 && n<=8192), "Ungültiges Canvasformat.");
  const color = key => {
    check(Object.hasOwn(ci.colors,key), "Unbekannte CI-Farbe: "+key);
    return ci.colors[key];
  };
  const bg = template.background ?? {type:"color",color:template.backgroundColor};
  check(["color","image"].includes(bg.type), "Unbekannter Hintergrund.");
  const background = color(bg.type==="color" ? bg.color ?? ci.defaultBackgroundColor : ci.defaultBackgroundColor);
  const underlay = [];
  const ids = new Set();
  let minimum = 0;
  function prepare(n, depth=0) {
    check(depth<=30 && ids.size<500 && n.id && !ids.has(n.id), "Ungültige Baumtiefe oder doppelte ID: "+n.id);
    ids.add(n.id);
    const fail = msg => n.id+": "+msg;
    check(n.minWidth==null || finite(n.minWidth) && n.minWidth>=0,fail("Ungültige Mindestbreite."));
    check(n.maxWidth==null || finite(n.maxWidth) && n.maxWidth>=(n.minWidth ?? 0),fail("Ungültige Maximalbreite."));
    if (n.background) {
      color(n.background.color);
      const alpha = n.background.opacity ?? 1;
      check(finite(alpha) && alpha>=0 && alpha<=1,fail("Ungültige Deckkraft."));
    }
    if (n.type==="container") {
      check(["start","center","end","space-between","space-evenly"].includes(n.justifyContent ?? "start"),fail("Vertikale Ausrichtung unbekannt."));
      check(["start","center","end","stretch"].includes(n.alignItems ?? "start"),fail("Horizontale Ausrichtung unbekannt."));
      check((n.mode ?? "vertical")==="vertical" && Array.isArray(n.children),fail("Vertikaler Container erwartet."));
      const children = n.children.map(child => prepare(child,depth+1)).filter(Boolean);
      return children.length || !depth ? {...n,children} : null;
    }
    const slot = template.slots[n.slot];
    check(slot && slot.type===n.type,fail("Ungültiger Slot "+n.slot));
    const value = content[n.slot];
    if (!value || (typeof value==="string" && !value.trim())) {
      check(!slot.required,fail("Pflichtfeld fehlt."));
      return null;
    }
    if (n.type==="text") {
      const t = template.typography[n.slot];
      check(typeof value==="string" && t?.minSize>0 && t.minSize<=t.defaultSize && finite(t.defaultSize)
        && n.lineHeight>0 && finite(n.lineHeight),fail("Ungültige Typografie."));
      color(n.color);
      minimum = Math.max(minimum,t.minSize/t.defaultSize);
      return {...n,value,size:t.defaultSize};
    }
    check(["image","asset"].includes(n.type) && images[n.slot],fail("Bild fehlt."));
    check(["cover","contain"].includes(n.fit ?? "contain"),fail("Bildmodus unbekannt."));
    const decoration = n.decoration ?? "none";
    check(decoration==="none" || (n.type==="image" && ["tape","polaroid"].includes(decoration)),
      fail("Unbekannte Dekoration: "+decoration));
    let frame = {left:0,right:0,top:0,bottom:0};
    if (decoration==="polaroid") frame = {left:16,right:16,top:16,bottom:16};
    if (decoration==="tape") {
      check(images.tape,fail("Tape-Grafik fehlt."));
      frame.top = tapeSize().height/2;
    }
    if(n.type==="image" && n.modifiers) frame=margins(modifiers(n));
    return {...n,frame,src:source(images[n.slot],value.crop)};
  }
  const root = prepare(template.root);
  check(root.type==="container","Root muss ein Container sein.");
  const header = root.children[0]?.fullBleed ? root.children.shift() : null;
  if (bg.type==="image") {
    const key = bg.slot ?? "foto";
    check(images[key] && template.slots[key]?.type==="image", "Hintergrundfoto fehlt.");
    const top=root.verticalPosition!=null && header && content.logoBackground ? header.height.fixed : 0;
    underlay.push(picture(source(images[key],content[key]?.crop),{fit:"cover"},0,top,width,height-top));
  }

  let overlayLogo;
  if (header) {
    check(header.type==="asset" && header.height.fixed>0 && header.height.fixed<height,"Ungültige Kopfzeile.");
    const backdrop = content.logoBackground ? header.optionalBackground ?? header.background : header.background;
    const backing=backdrop && {fill:color(backdrop.color),alpha:backdrop.opacity ?? 1,rect:[0,0,width,header.height.fixed]};
    const logo=picture(header.src,header,0,0,width,header.height.fixed);
    if(header.overlayFirstPhoto && !backdrop && root.children[0]?.type==="image"){
      overlayLogo=logo;
    }else{
      if(backing) underlay.push(backing);
      underlay.push(logo);
    }
  }

  function attempt(scale) {
    const commands = [...underlay], boxes = [];
    if (header) boxes.push({id:header.id,x:0,y:0,w:width,h:header.height.fixed});
    const overflow = n => { throw new Overflow(n.id+": Inhalt passt nicht in den Bereich."); };
    function font(n) { return n.weight+' '+n.size*scale+'px "'+n.font+'"'; }
    function intrinsic(n,limit) {
      const p = edges(n.padding,limit,0);
      if (n.src) return n.src.w+p.left+p.right+n.frame.left+n.frame.right;
      if (n.type==="text") return Math.max(...n.value.split("\n").map(s=>metrics(font(n),s).width))+p.left+p.right;
      return Math.max(0,...n.children.map(c=>{
        const m=edges(c.margin,limit,0);
        return (c.width?.fixed ?? intrinsic(c,limit))+m.left+m.right;
      }))+p.left+p.right;
    }

    // Bei content-Höhe erst die Kinder messen. Positionen bleiben lokal bis zum Zeichnen.
    function measure(n,w,h) {
      const p = edges(n.padding,w,h ?? NaN);
      if (n.frame) {
        for (const side of Object.keys(n.frame)) p[side] += n.frame[side];
      }
      const iw = w-p.left-p.right;
      const ih = h==null ? NaN : h-p.top-p.bottom;
      if (!(iw>0) || ih<=0) overflow(n);
      const box = {n,w,p,iw,children:[]};
      let needed;
      if (n.type==="text") {
        box.font = font(n);
        box.lines = wrap(n.value,iw,s=>metrics(box.font,s).width);
        if (!box.lines || box.lines.length>(n.maxLines ?? Infinity)) overflow(n);
        box.step = n.size*scale*n.lineHeight;
        needed = box.lines.length*box.step;
      } else if (n.src) {
        needed = iw*n.src.h/n.src.w;
      } else {
        const gap = length(n.gap ?? 0,ih);
        const items = n.children.map(c=>{
          const m = edges(c.margin,iw,ih);
          const room = iw-m.left-m.right;
          const rule = c.width ?? "fill";
          const natural = rule==="content" ? ((c.alignSelf ?? n.alignItems)==="stretch" ? room : Math.min(room,intrinsic(c,room)))
            : rule==="fill" ? room : length(rule,iw);
          const cw = clamp(natural,c.minWidth ?? 0,c.maxWidth ?? Infinity);
          if (!(cw>0) || cw>room+epsilon) overflow(c);
          const min = c.minHeight ?? 0, max = c.maxHeight ?? Infinity;
          check(finite(min) && min>=0 && max>=min,c.id+": Ungültige Höhengrenzen.");
          const item = {c,m,w:cw,min,max,h:0};
          const size = c.height ?? "content";
          if (size==="content") {
            item.box = measure(c,cw,null);
            item.h = clamp(item.box.h,min,max);
          } else if (size==="fill" || size.fill!=null) {
            item.weight = size.fill ?? 1;
            check(finite(ih) && finite(item.weight) && item.weight>0,c.id+": fill braucht eine bekannte Elternhöhe und positives Gewicht.");
          } else item.h = clamp(length(size,ih),min,max);
          return item;
        });
        const gaps = gap*Math.max(0,items.length-1);
        const total = () => items.reduce((sum,i)=>sum+i.h+i.m.top+i.m.bottom,gaps);
        if (total()>ih+epsilon) overflow(n);
        // Erst nach dem Umbruch steht fest, wie viel Platz das Bild bekommen kann.
        if(n.photoBalance!=null){
          const image=items.find(i=>i.c.type==="image");
          const text=items.find(i=>i.c.type==="container");
          const max=ih-total();
          const frame=image.c.frame;
          const min=Math.max(270, (overlayLogo ? header.height.fixed-p.top : 0)+135)
            +frame.top+frame.bottom;
          if(max<min) overflow(n);
          const auto=clamp(ih*.55,min+(max-min)*.35,min+(max-min)*.75);
          const b=n.photoBalance;
          image.h=b<=.5 ? min+(auto-min)*2*b : auto+(max-auto)*(2*b-1);
          image.weight=0;
          text.h+=max-image.h;
        }else distribute(items,ih-total());
        needed = total();
        if (needed>ih+epsilon) overflow(n);
        const free = finite(ih) ? Math.max(0,ih-needed) : 0;
        const mode = n.justifyContent;
        const even = mode==="space-evenly" ? free/(items.length+1) : 0;
        const extra = mode==="space-between" && items.length>1 ? free/(items.length-1) : even;
        let y = p.top+even+(n.verticalPosition==null ? offset(mode,free) : free*n.verticalPosition);
        for (const i of items) {
          const child = i.box?.h===i.h ? i.box : measure(i.c,i.w,i.h);
          child.x = p.left+i.m.left+offset(i.c.alignSelf ?? n.alignItems,iw-i.w-i.m.left-i.m.right);
          child.y = y+i.m.top;
          box.children.push(child);
          y = child.y+i.h+i.m.bottom+gap+extra;
        }
      }
      if (!n.src && needed>ih+epsilon) overflow(n);
      box.h = h ?? needed+p.top+p.bottom;
      box.ih = box.h-p.top-p.bottom;
      return box;
    }

    function paint(box,x,y) {
      const {n,w,h,p,iw,ih} = box;
      boxes.push({id:n.id,x,y,w,h});
      if (n.background) commands.push({fill:color(n.background.color),alpha:n.background.opacity ?? 1,rect:[x,y,w,h]});
      if (n.src) {
        const photo = picture(n.src,n,x+p.left,y+p.top,iw,ih);
        // Das tatsächliche Bild kann bei contain kleiner als der Layoutbereich sein.
        const [left,top,dw,dh] = photo.rect.slice(4);
        if(n.modifiers && n.type==="image"){
          const style=modifiers(n);
          if(Object.values(style).some(v=>v!=="none")){
            photo.style=style;
            photo.assets=images.decorations;
            photo.color=color("bauchweiss");
          }
        }
        if (!n.modifiers && n.decoration==="polaroid") {
          const f = n.frame;
          commands.push({fill:color("bauchweiss"),alpha:1,
            rect:[left-f.left,top-f.top,dw+f.left+f.right,dh+f.top+f.bottom]});
        }
        commands.push(photo);
        if (!n.modifiers && n.decoration==="tape") {
          const {width:tw,height:th}=tapeSize(dw,dh);
          const tx = left+(dw-tw)/2, ty = top-th/2;
          check(tx>=0 && tx+tw<=width && ty>=0 && ty+th<=height,
            n.id+": Tape ragt über die Bildfläche hinaus.");
          commands.push(picture(source(images.tape),{},tx,ty,tw,th));
        }
      }
      if (box.lines) {
        const align = n.textAlign ?? "left";
        const tx = x+p.left+offset(align==="right"?"end":align,iw);
        const {actualBoundingBoxAscent:up,actualBoundingBoxDescent:down} = metrics(box.font,"ÄHg");
        let ty = y+p.top+offset(n["align-self"],ih-box.lines.length*box.step)+(box.step+up-down)/2;
        for (const text of box.lines) {
          commands.push({text,font:box.font,align,color:color(n.color),x:tx,y:ty});
          ty += box.step;
        }
      }
      for (const child of box.children) paint(child,x+child.x,y+child.y);
    }

    // Prozenthöhen beziehen sich auch mit Kopfzeile auf das ursprüngliche Innenmaß.
    let tree = root;
    if (header && !overlayLogo) {
      const pad = edges(root.padding,width,height);
      const basis = height-pad.top-pad.bottom;
      tree = {...root,padding:{...pad,top:header.height.fixed},children:root.children.map(c=>
        c.height?.relative==null ? c : {...c,height:{fixed:length(c.height,basis)}})};
    }
    paint(measure(tree,width,height),0,0);
    if(overlayLogo){
      commands.push(overlayLogo);
      // Auch bei der Canvas-Auswahl liegt das Logo vor dem Foto.
      boxes.push(boxes.shift());
    }
    return {width,height,commands,boxes,background,scale};
  }

  // Bei freiem Text ist der Platzbedarf mit kleinerer Schrift monoton fallend.
  // Auch bei langen Eingaben bleiben so höchstens zwölf Messdurchläufe nötig.
  if(template.id==="freier-post"){
    function fit(scale){
      try{return attempt(scale);}
      catch(error){if(!(error instanceof Overflow)) throw error;}
    }
    const normal=fit(1);
    if(normal) return normal;
    let low=minimum,high=1,best=fit(low);
    if(!best) throw Error("Der Text passt nicht in den Post. Kürze ihn oder füge einen Umbruch in ein langes Wort ein.");
    while(high-low>.001){
      const mid=(low+high)/2;
      const scene=fit(mid);
      if(scene){best=scene;low=mid;}
      else high=mid;
    }
    return best;
  }
  for (let i=1000;i>=0;i--) {
    const factor = Math.max(minimum,i/1000);
    try { return attempt(factor); }
    catch (e) { if (!(e instanceof Overflow) || factor===minimum) throw e; }
  }
}
