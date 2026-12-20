import {margins} from "../../packages/shared/modifiers.js";
import {drawPhoto} from "../../packages/renderer/decorations.js";

// Das Originalfoto nur einmal für alle Kacheln verkleinern.
function sample({image,rect}){
  const canvas=document.createElement("canvas");
  const [x,y,w,h]=rect,scale=Math.min(1,432/Math.max(w,h));
  canvas.width=Math.max(1,Math.round(w*scale));
  canvas.height=Math.max(1,Math.round(h*scale));
  canvas.getContext("2d").drawImage(image,x,y,w,h,0,0,canvas.width,canvas.height);
  return canvas;
}

function thumbnail(canvas,source,style,app,sides){
  const c=canvas.getContext("2d");
  const frame=margins(style);
  const W=900,H=650;
  c.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);
  c.fillStyle=app.ci.colors.frackschwarz;
  c.fillRect(0,0,W,H);
  const {width:w,height:h}=source;
  if(sides){
    const top=sides.includes("top")?70:0,bottom=sides.includes("bottom")?70:0;
    const height=H-top-bottom,scale=Math.max(W/w,height/h);
    const rect=[(w-W/scale)/2,(h-height/scale)/2,W/scale,height/scale,0,top,W,height];
    drawPhoto(c,{rect,image:source,style,sides,assets:app.decorations,color:app.ci.colors.bauchweiss});
    return;
  }
  const scale=Math.min((W-70-frame.left-frame.right)/w,(H-70-frame.top-frame.bottom)/h);
  const width=w*scale,height=h*scale;
  const rect=[0,0,w,h,(W-width+frame.left-frame.right)/2,(H-height+frame.top-frame.bottom)/2,width,height];
  drawPhoto(c,{rect,image:source,style,assets:app.decorations,color:app.ci.colors.bauchweiss});
}

export function effectMenu(root,slide,app,update){
  root.replaceChildren();
  root.hidden=!slide.options.length;
  if(root.hidden) return;
  const photo=slide.source(),source=sample(photo);
  const refresh=changed=>{
    for(const button of root.querySelectorAll("button")){
      const {key,value}=button.dataset;
      const style=slide.state.modifiers;
      button.setAttribute("aria-pressed",style[key]===value);
      if(key!=="position" && key!==changed) thumbnail(button.firstChild,source,{...style,[key]:value},app,photo.sides);
    }
  };
  for(const key of slide.options){
    const {label,items}=slide.groups[key];
    const title=document.createElement("h4"),row=document.createElement("div");
    title.textContent=label;
    row.className=key==="position"?"segments":"samples";
    row.setAttribute("role","group");
    row.setAttribute("aria-label",label);
    if(key!=="position") row.onwheel=e=>{
      if(e.ctrlKey || Math.abs(e.deltaY)<=Math.abs(e.deltaX)) return;
      const left=row.scrollLeft;
      row.scrollLeft+=e.deltaY*(e.deltaMode===1?20:1);
      if(left!==row.scrollLeft) e.preventDefault();
    };
    for(const [value,name] of Object.entries(items)){
      const button=document.createElement("button");
      button.dataset.key=key;
      button.dataset.value=value;
      if(key!=="position"){
        const canvas=document.createElement("canvas");
        canvas.width=216;canvas.height=156;
        canvas.setAttribute("aria-hidden","true");
        button.append(canvas);
      }
      button.append(name);
      button.onclick=()=>{
        if(slide.state.modifiers[key]===value) return;
        update({...slide.state.modifiers,[key]:value});
        refresh(key);
      };
      row.append(button);
    }
    root.append(title,row);
  }
  refresh();
  for(const row of root.querySelectorAll(".samples")){
    const selected=row.querySelector('[aria-pressed="true"]');
    row.scrollLeft=selected.offsetLeft-(row.clientWidth-selected.offsetWidth)/2;
  }
}
