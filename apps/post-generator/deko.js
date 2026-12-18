import {$} from "../../packages/shared/studio.js";
import {categories,names,createMotif,dimensions,geometry,paint,placeholder} from "../../packages/renderer/motifs.js";

const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
function rotate(x,y,a){
  return {x:x*Math.cos(a)-y*Math.sin(a),y:x*Math.sin(a)+y*Math.cos(a)};
}
function local(item,p){
  return rotate(p.x-item.x,p.y-item.y,-item.angle);
}
function world(item,x,y){
  const v=rotate(x,y,item.angle);
  return {x:item.x+v.x,y:item.y+v.y};
}
function thumbnail(item,colors){
  const canvas=document.createElement("canvas");
  canvas.width=216;canvas.height=136;
  const ctx=canvas.getContext("2d"),g=geometry(item);
  const a=g.w/2,b=g.h/2;
  const points=[[-a,-b],[a,-b],[a,b],[-a,b]];
  if(item.target) points.push([item.target.x,item.target.y]);
  if(item.bend) points.push([0,item.bend]);
  if(item.linear && !item.bend) points.push([0,-80],[0,80]);
  const rotated=points.map(([x,y])=>rotate(x,y,item.angle));
  const xs=rotated.map(p=>p.x),ys=rotated.map(p=>p.y);
  const left=Math.min(...xs),top=Math.min(...ys),right=Math.max(...xs),bottom=Math.max(...ys);
  const scale=Math.min(196/(right-left+32),116/(bottom-top+32));
  ctx.translate(108,68);
  ctx.scale(scale,scale);
  paint(ctx,{...item,x:-(left+right)/2,y:-(top+bottom)/2},colors,g);
  return canvas;
}

function transform(item,start,handle,p,origin){
  const {w,h,minW,minH}=dimensions(start);
  const delta={x:p.x-origin.x,y:p.y-origin.y};
  const v=rotate(delta.x,delta.y,-start.angle);
  if(handle.kind==="move"){
    item.x=start.x+delta.x;
    item.y=start.y+delta.y;
  }else if(handle.kind==="rotate"){
    item.angle=start.angle+Math.atan2(p.y-start.y,p.x-start.x)-Math.atan2(origin.y-start.y,origin.x-start.x);
  }else if(handle.kind==="target"){
    item.target={x:start.target.x+v.x,y:start.target.y+v.y};
  }else if(handle.kind==="bend"){
    item.bend=start.bend+v.y;
  }else if(handle.kind==="end"){
    const sign=handle.dx;
    const fixed=world(start,-sign*w/2,0);
    const x=sign*(start.x-fixed.x)*2+sign*delta.x;
    const y=sign*(start.y-fixed.y)*2+sign*delta.y;
    item.w=Math.max(36,Math.hypot(x,y));
    item.angle=Math.atan2(y,x);
    Object.assign(item,world({...item,...fixed},sign*item.w/2,0));
  }else{
    const {dx,dy}=handle;
    if(start.proportional){
      const scale=Math.max(80/Math.max(w,h),1+(dx*w*v.x+dy*h*v.y)/(w*w+h*h));
      item.w=w*scale;
      item.h=h*scale;
    }else{
      if(dx) item.w=Math.max(minW??64,w+dx*v.x);
      if(dy) item.h=Math.max(minH??64,h+dy*v.y);
    }
    const size=dimensions(item);
    Object.assign(item,world(start,dx*(size.w-w)/2,dy*(size.h-h)/2));
  }
}

export function decorationEditor(getLayers,getStudio,redraw){
  const getColors=()=>getStudio().ci.colors;
  const overlay=$("handles"),ctx=overlay.getContext("2d");
  const preview=$("toolPreview"),sheet=$("dekoSheet"),list=$("dekoList");
  let selected,drag,handles=[],active=false;
  // Die zweite Zeichenfläche enthält nur Bedienhilfen in Bildschirmkoordinaten.
  function view(){
    const {width,height,left,top}=overlay.getBoundingClientRect();
    const scale=Math.min(width/preview.width,height/preview.height);
    return {width,height,left,top,scale,x:(width-preview.width*scale)/2,y:(height-preview.height*scale)/2};
  }
  function guides(){
    handles=[];
    if(!active) return;
    const {x,y,width,height,scale}=view();
    if(!scale) return;
    const ratio=window.devicePixelRatio||1;
    if(overlay.width!==Math.round(width*ratio)) overlay.width=Math.round(width*ratio);
    if(overlay.height!==Math.round(height*ratio)) overlay.height=Math.round(height*ratio);
    ctx.setTransform(ratio,0,0,ratio,0,0);
    ctx.clearRect(0,0,width,height);
    if(!selected) return;
    const size=dimensions(selected);
    // Bei kleinen Formen bleibt zwischen den Griffen Platz zum Verschieben.
    const w=Math.max(size.w,54/scale),h=Math.max(size.h,54/scale);
    const point=(u,v)=>{
      const p=world(selected,u,v);
      return {x:x+p.x*scale,y:y+p.y*scale};
    };
    function grip(kind,u,v,dx,dy){
      const p=point(u,v);
      if(kind==="target"){
        p.x=clamp(p.x,9,width-9);
        p.y=clamp(p.y,9,height-9);
      }else if(p.x<0||p.x>width||p.y<0||p.y>height) return;
      handles.push({...p,kind,dx,dy});
    }
    const frame=new Path2D();
    if(selected.linear){
      frame.moveTo(-w/2,0);
      frame.lineTo(w/2,0);
      for(const sign of [-1,1]) grip("end",sign*w/2,0,sign);
      if(selected.bend!==undefined){
        const offset=selected.bend<0?-1:1;
        grip("bend",0,offset*Math.max(Math.abs(selected.bend),26/scale));
      }
    }else{
      frame.rect(-w/2,-h/2,w,h);
      if(!selected.image){
        const turn=-h/2-32/scale;
        frame.moveTo(0,-h/2);
        frame.lineTo(0,turn);
        grip("rotate",0,turn);
      }
      for(const dx of [-1,0,1]) for(const dy of [-1,0,1]){
        if((!dx && !dy) || (selected.proportional && !(dx*dy))) continue;
        if((!dx && w*scale<70) || (!dy && h*scale<70)) continue;
        grip("resize",dx*w/2,dy*h/2,dx,dy);
      }
      if(selected.target) grip("target",selected.target.x,selected.target.y);
    }
    ctx.save();
    ctx.translate(x+selected.x*scale,y+selected.y*scale);
    ctx.rotate(selected.angle);
    ctx.scale(scale,scale);
    for(const [color,r] of [["black",2.5],["white",1.3]]){
      ctx.strokeStyle=color;ctx.lineWidth=r/scale;ctx.stroke(frame);
    }
    ctx.restore();
    // Bei angeschnittenen Objekten immer einen erreichbaren Verschiebegriff anbieten.
    const center=point(0,0);
    if(!handles.length || center.x<0 || center.x>width || center.y<0 || center.y>height){
      handles.push({kind:"move",x:clamp(center.x,16,width-16),y:clamp(center.y,16,height-16)});
    }
    for(const handle of handles){
      const symbol={rotate:"↻",move:"✥"}[handle.kind];
      ctx.beginPath();
      ctx.arc(handle.x,handle.y,symbol?11:7,0,Math.PI*2);
      ctx.fillStyle=handle.kind==="resize"?"white":getColors().schnabelgold;
      ctx.fill();ctx.strokeStyle="#151515";ctx.lineWidth=1.6;ctx.stroke();
      if(symbol){
        ctx.font="bold 17px sans-serif";ctx.textAlign="center";ctx.fillStyle="#151515";
        ctx.fillText(symbol,handle.x,handle.y+6);
      }
    }
  }
  new ResizeObserver(guides).observe(overlay);
  function refresh(){redraw();guides();}
  const dialog=$("toolDialog"),field=$("dekoText"),palette=$("dekoColors");
  const ink=$("dekoInk"),color=$("dekoColor");
  let previousText,anchor;
  function select(item){
    selected=item;
    const dual=[2,6,7].includes(item?.type);
    $("dekoDelete").disabled=!item;
    $("dekoEdit").disabled=item?.text===undefined;
    ink.disabled=!dual;
    color.disabled=!item || !!item.image || [8,9].includes(item.type);
    color.querySelector("span").textContent=dual || color.disabled ? "Kontur" : "Farbe";
    color.setAttribute("aria-label",dual || color.disabled ? "Konturfarbe" : "Farbe");
    ink.style.setProperty("--swatch",dual ? item.ink : "");
    color.style.setProperty("--swatch",color.disabled ? "" : item.color);
    guides();
  }
  function placePalette(){
    if(!palette.open) return;
    const rect=anchor.getBoundingClientRect();
    const left=rect.left+(rect.width-palette.offsetWidth)/2;
    palette.style.left=clamp(left,8,innerWidth-palette.offsetWidth-8)+"px";
    palette.style.top=Math.max(8,rect.top-palette.offsetHeight-4)+"px";
  }
  new ResizeObserver(placePalette).observe($("dekoTools"));
  function openPalette(button,key){
    anchor=button;
    const label=button.getAttribute("aria-label");
    palette.setAttribute("aria-label",label+" wählen");
    palette.replaceChildren();
    for(const [name,value] of Object.entries(getColors())){
      const b=document.createElement("button");
      b.style.setProperty("--swatch",value);
      b.setAttribute("aria-label",name==="bauchweiss"?"Bauchweiß":name[0].toUpperCase()+name.slice(1));
      b.setAttribute("aria-pressed",value===selected[key]);
      b.onclick=()=>{
        selected[key]=value;
        button.style.setProperty("--swatch",value);
        palette.close();
        refresh();
      };
      palette.append(b);
    }
    palette.showModal();
    placePalette();
    palette.querySelector('[aria-pressed="true"]')?.focus({preventScroll:true});
  }
  palette.onclick=e=>{
    if(e.target===palette) palette.close();
  };
  ink.onclick=()=>openPalette(ink,"ink");
  color.onclick=()=>openPalette(color,"color");

  // Der Textmodus bearbeitet nur das ausgewählte Motiv in der Arbeitskopie.
  function editText(){
    previousText=selected.text;
    field.value=previousText;
    dialog.classList.add("typing");
    $("toolHeading").textContent="Text bearbeiten";
    $("toolActions").hidden=true;
    $("dekoTextActions").hidden=field.hidden=false;
    field.focus({preventScroll:true});
    if(field.value===placeholder) field.select();
  }
  function finishText(commit){
    if(field.hidden) return false;
    if(!commit) selected.text=previousText;
    field.value=selected.text;
    field.blur();
    field.hidden=$("dekoTextActions").hidden=true;
    dialog.classList.remove("typing");
    $("toolHeading").textContent="Dekorieren";
    $("toolActions").hidden=false;
    $("dekoEdit").focus({preventScroll:true});
    refresh();
    return true;
  }
  $("dekoEdit").onclick=editText;
  field.oninput=()=>{selected.text=field.value;refresh();};
  $("cancelDekoText").onclick=()=>finishText(false);
  $("finishDekoText").onclick=()=>finishText(true);
  $("dekoDelete").onclick=()=>{
    const layers=getLayers();
    layers.splice(layers.indexOf(selected),1);
    select(null);refresh();
  };
  function pointer(e){
    const v=view();
    return {x:(e.clientX-v.left-v.x)/v.scale,y:(e.clientY-v.top-v.y)/v.scale};
  }
  const hit=document.createElement("canvas").getContext("2d");
  function contains(item,p,tolerance){
    const {x,y}=local(item,p),g=geometry(item);
    hit.lineWidth=2*tolerance;
    if(hit.isPointInStroke(g.path,x,y)) return true;
    if(item.linear) return Math.abs(x)<=g.w/2 && Math.abs(y)<tolerance;
    return Math.abs(x)<=g.w/2 && Math.abs(y)<=g.h/2;
  }
  overlay.onpointerdown=e=>{
    if(drag||e.button!==0) return;
    const p=pointer(e),v=view();
    const distance=h=>Math.hypot(h.x-e.clientX+v.left,h.y-e.clientY+v.top);
    const handle=handles.filter(h=>distance(h)<20).sort((a,b)=>distance(a)-distance(b))[0];
    if(!handle){
      const candidates=[selected,...getLayers().slice().reverse()];
      select(candidates.find(item=>item && contains(item,p,12/v.scale)));
    }
    if(!selected) return;
    if(e.isTrusted) overlay.setPointerCapture(e.pointerId);
    drag={id:e.pointerId,start:{...selected},handle:handle??{kind:"move"},origin:pointer(e)};
  };
  overlay.onpointermove=e=>{
    if(drag?.id!==e.pointerId) return;
    transform(selected,drag.start,drag.handle,pointer(e),drag.origin);
    refresh();
  };
  overlay.onlostpointercapture=overlay.onpointercancel=overlay.onpointerup=e=>{if(drag?.id===e.pointerId) drag=null;};

  function openSheet(title){
    $("dekoHeading").textContent=title;
    list.onpointermove=list.onpointerup=list.onpointercancel=null;
    list.replaceChildren();
    sheet.showModal();
    sheet.scrollTop=0;
  }
  $("closeDeko").onclick=()=>sheet.close();
  $("dekoAdd").onclick=()=>{
    openSheet("Dekoration hinzufügen");
    for(const [label,types] of Object.entries(categories)){
      const heading=document.createElement("h3"),grid=document.createElement("div");
      heading.textContent=label;grid.className="motifGrid";
      for(const type of types){
        const {logos}=getStudio();
        if(logos[type]===null) continue;
        const item=createMotif(type,preview.width/2,preview.height/2,getColors(),logos);
        const b=document.createElement("button");
        b.dataset.type=type;
        b.append(thumbnail(item.text!==undefined?{...item,text:"Hallo!"}:item,getColors()),names[type]);
        b.onclick=()=>{
          const layers=getLayers();
          if([1,3,20].includes(type)) layers.splice(layers.indexOf(null),0,item);
          else layers.push(item);
          sheet.close();
          select(item);refresh();
          if(item.text!==undefined) editText();
        };
        grid.append(b);
      }
      if(grid.childElementCount) list.append(heading,grid);
    }
  };
  $("dekoLayers").onclick=()=>{
    openSheet("Ebenen");
    showLayers();
  };
  function showLayers(){
    list.onpointermove=list.onpointerup=list.onpointercancel=null;
    list.replaceChildren();
    const layers=getLayers();
    function locked(label){
      const el=document.createElement("h3");
      el.className="locked";el.textContent=label;
      list.append(el);
    }
    for(const item of layers.slice().reverse()){
      if(!item){locked("Texte und Logo");continue;}
      const row=document.createElement("div"),grip=document.createElement("button"),pick=document.createElement("button");
      row.className="layerRow";
      grip.textContent="⠿";grip.setAttribute("aria-label",names[item.type]+" verschieben");
      pick.append(thumbnail(item,getColors()),names[item.type]+(item.text?" · "+item.text.slice(0,32):""));
      pick.setAttribute("aria-pressed",selected===item);
      pick.onclick=()=>{sheet.close();select(item);};
      row.append(grip,pick);list.append(row);
      function reorder(index){
        layers.splice(layers.indexOf(item),1);
        layers.splice(index,0,item);
        redraw();
      }
      grip.onkeydown=e=>{
        if(!["ArrowUp","ArrowDown"].includes(e.key)) return;
        e.preventDefault();
        const i=layers.indexOf(item),j=clamp(i+(e.key==="ArrowUp"?1:-1),0,layers.length-1);
        reorder(j);showLayers();
        list.children[layers.length-1-j].firstChild.focus();
      };
      grip.onpointerdown=e=>{
        // Die Liste bleibt beim Sortieren im DOM, auch wenn die Zeile wandert.
        if(e.isTrusted) list.setPointerCapture(e.pointerId);
        row.classList.add("dragging");
        list.onpointermove=ev=>{
          if(ev.pointerId!==e.pointerId) return;
          const rect=sheet.getBoundingClientRect();
          if(ev.clientY<rect.top+55) sheet.scrollTop-=14;
          if(ev.clientY>rect.bottom-40) sheet.scrollTop+=14;
          const rows=[...list.children].slice(0,layers.length).filter(r=>r!==row);
          const before=rows.find(r=>{
            const box=r.getBoundingClientRect();
            return ev.clientY<box.top+box.height/2;
          });
          list.insertBefore(row,before??list.lastChild);

        };
        list.onpointerup=ev=>{
          if(ev.pointerId!==e.pointerId) return;
          reorder(layers.length-1-[...list.children].indexOf(row));
          showLayers();
        };
        list.onpointercancel=showLayers;
      };
    }
    locked("Foto und Hintergrund");
  }
  function setEnabled(enabled){
    active=enabled;
    drag=null;
    overlay.hidden=$("dekoTools").hidden=!enabled;
    select(null);
  }
  return {setEnabled,cancelText:()=>finishText(false)};
}
