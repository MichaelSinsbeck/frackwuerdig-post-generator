const $ = id => document.getElementById(id);
const full = () => ({x:0,y:0,width:1,height:1});
const limit = (v,max=1) => Math.min(max,Math.max(0,v));

export function editCrop(image, initial, commit, cancel=()=>{}, {fixed,formats}={}) {
  const dialog = $("crop"), canvas = $("selection"), ctx = canvas.getContext("2d");
  const factor = Math.min(1,1400/Math.max(image.naturalWidth,image.naturalHeight));
  const w = canvas.width = Math.max(1,Math.round(image.naturalWidth*factor));
  const h = canvas.height = Math.max(1,Math.round(image.naturalHeight*factor));
  let box = {...(initial ?? full())}, ratio = 0, drag;
  const ratioSelect = $("ratio"), segments = $("ratios");
  const relative = image.naturalHeight/image.naturalWidth;
  let preset=box.preset ?? "Frei";
  if (segments) {
    segments.replaceChildren();
    const choices={"Frei":0,"1:1":1,"3:4":3/4,"4:3":4/3,"4:5":4/5,"16:9":16/9};
    if (fixed) {
      ratio=fixed*relative;
      const label=fixed===9/16?"9:16":Object.keys(choices).find(key=>Math.abs(choices[key]-fixed)<1e-8);
      segments.textContent="Festes Bildformat · "+(label ?? fixed.toLocaleString("de-DE",{maximumFractionDigits:3})+" : 1");
    } else {
      ratio=choices[preset]*relative;
      for(const [label,value] of Object.entries(choices)){
        const format=value===1?"square":value>1?"landscape":"portrait";
        if(value && formats?.length && !formats.includes(format)) continue;
        const button=document.createElement("button");
        button.textContent=label;
        button.setAttribute("aria-pressed",label===preset);
        button.onclick=()=>{
          if(label===preset) return;
          preset=label;
          ratio=value*relative;
          for(const el of segments.children) el.setAttribute("aria-pressed",el===button);
          if(ratio) resize(1,1);
        };
        segments.append(button);
      }
    }
  }
  function display() {
    const {x,y,width,height} = box;
    const left=x*w, top=y*h;
    ctx.drawImage(image,0,0,w,h);
    ctx.fillStyle="#101820aa";
    ctx.beginPath();
    ctx.rect(0,0,w,h);
    ctx.rect(left,top,width*w,height*h);
    ctx.fill("evenodd");
    const unit = w/canvas.clientWidth;
    ctx.lineWidth = 2*unit;
    ctx.strokeStyle = ctx.fillStyle = "#f0c151";
    ctx.strokeRect(left,top,width*w,height*h);
    for (const {x,y,sx,sy} of handles()) {
      const dx=(sx ? 6 : 14)*unit, dy=(sy ? 6 : 14)*unit;
      ctx.fillRect(x*w-dx,y*h-dy,2*dx,2*dy);
    }
    if (!ratioSelect) return;
    for(const [id,value] of Object.entries({cw:width,ch:height,cx:x,cy:y})) $(id).value=value*1000;
    $("cx").max=Math.round((1-width)*1000);
    $("cy").max=Math.round((1-height)*1000);
    $("cx").value=x*1000;
    $("cy").value=y*1000;
  }
  function resize(width,height,vertical=false) {
    if (ratio) {
      width=Math.min(1,ratio,vertical ? height*ratio : width);
      height=width/ratio;
    }
    const x=limit(box.x+(box.width-width)/2,1-width);
    const y=limit(box.y+(box.height-height)/2,1-height);
    box={x,y,width,height};
    display();
  }
  if (ratioSelect) {
    ratioSelect.value = "0";
    ratioSelect.onchange = e => {
      const [a,b]=e.target.value.split(":").map(Number);
      ratio=a ? a/b*image.naturalHeight/image.naturalWidth : 0;
      if(ratio) resize(1,1);
    };
    $("cw").oninput=e=>resize(e.target.value/1000,box.height);
    $("ch").oninput=e=>resize(box.width,e.target.value/1000,true);
    $("cx").oninput=e=>{box.x=limit(e.target.value/1000,1-box.width);display();};
    $("cy").oninput=e=>{box.y=limit(e.target.value/1000,1-box.height);display();};
    $("whole").onclick=()=>{box=full();ratio=0;ratioSelect.value="0";display();};
  }
  function point(e) {
    const r=canvas.getBoundingClientRect();
    return [(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height];
  }
  // -1 / +1 bezeichnet die bewegte Kante, 0 die Mitte der Achse.
  function handles() {
    const points=[];
    for (const sx of [-1,0,1]) for (const sy of [-1,0,1]) {
      if (!sx && !sy) continue;
      const x=box.x+(sx+1)*box.width/2, y=box.y+(sy+1)*box.height/2;
      const cursor=!sx ? "ns-resize" : !sy ? "ew-resize"
        : sx===sy ? "nwse-resize" : "nesw-resize";
      points.push({x,y,sx,sy,cursor});
    }
    return points;
  }
  function hit(x,y) {
    const distance=(a,b)=>Math.hypot((x-a)*canvas.clientWidth,(y-b)*canvas.clientHeight);
    let best=Math.min(22,distance(box.x+box.width/2,box.y+box.height/2));
    let target={sx:0,sy:0,cursor:"move"};
    for (const handle of handles()) {
      const d=distance(handle.x,handle.y);
      if (d<best) { best=d; target=handle; }
    }
    return target;
  }
  canvas.style.cursor="move";
  canvas.onpointerdown=e=>{
    if (drag || e.button!==0) return;
    canvas.setPointerCapture(e.pointerId);
    const [x,y]=point(e);
    const {sx,sy,cursor}=hit(x,y);
    canvas.style.cursor=cursor;
    drag={x,y,sx,sy,start:{...box},id:e.pointerId};
  };
  canvas.onpointermove=e=>{
    const [x,y]=point(e);
    if (!drag) { canvas.style.cursor=hit(x,y).cursor; return; }
    if (e.pointerId!==drag.id) return;
    const {sx,sy,start}=drag;
    const dx=x-drag.x, dy=y-drag.y;
    if (!sx && !sy) {
      box.x=limit(start.x+dx,1-start.width);
      box.y=limit(start.y+dy,1-start.height);
    } else {
      // Fixpunkt ist die gegenüberliegende Ecke oder Kantenmitte.
      const ax=start.x+(1-sx)*start.width/2, ay=start.y+(1-sy)*start.height/2;
      const maxW=sx ? (sx>0 ? 1-ax : ax) : 2*Math.min(ax,1-ax);
      const maxH=sy ? (sy>0 ? 1-ay : ay) : 2*Math.min(ay,1-ay);
      let width=sx ? Math.min(maxW,Math.max(.001,start.width+sx*dx)) : start.width;
      let height=sy ? Math.min(maxH,Math.max(.001,start.height+sy*dy)) : start.height;
      if (ratio) {
        width=Math.min(maxW,maxH*ratio,sx ? width : height*ratio);
        height=width/ratio;
      }
      box={
        x: sx || ratio ? Math.max(0,ax-(1-sx)*width/2) : start.x,
        y: sy || ratio ? Math.max(0,ay-(1-sy)*height/2) : start.y,
        width,height
      };
    }
    display();
  };
  canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=e=>{
    if (drag?.id===e.pointerId) drag=null;
  };
  $("apply").onclick=()=>dialog.close("apply");
  $("cancel").onclick=()=>dialog.close("");
  dialog.returnValue="";
  dialog.onclose=()=>{
    if(dialog.returnValue!=="apply") return cancel();
    if(segments && !fixed) box.preset=preset;
    commit(box);
  };
  dialog.showModal();
  display();
}
