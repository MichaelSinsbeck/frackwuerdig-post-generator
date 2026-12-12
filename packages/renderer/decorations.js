import {angles,margins} from "../shared/modifiers.js";

export async function loadDecorations(load){
  const url=name=>new URL("../../public/assets/decorations/"+name+".svg",import.meta.url);
  const names=["tape-02","tape-03","paperclip-front","paperclip-back","photo-corner"];
  async function svg(name){
    const response=await fetch(url(name));
    if(!response.ok) throw Error("Grafik fehlt: "+name);
    return new DOMParser().parseFromString(await response.text(),"image/svg+xml");
  }
  const assets=Object.fromEntries(await Promise.all(names.map(async name=>[name,await load(url(name))])));
  const holes=["notebook-tear","notebook-tear-02","notebook-tear-03"];
  assets.holes=await Promise.all(holes.map(async name=>{
    const segment=await svg(name);
    return new Path2D(segment.querySelector("path").getAttribute("d"));
  }));
  const doc=await svg("torn-edge");
  for(const id of ["outer-edge","inner-edge"]) assets[id]=new Path2D(doc.getElementById(id).getAttribute("d"));
  return assets;
}

// Die vier Seiten jeweils in lokalen Koordinaten von links nach rechts bearbeiten.
function sides(c,w,h,fn){
  c.save();
  for(let i=0;i<4;i++){
    const length=i%2?h:w;
    fn(length,i);
    c.translate(length,0);
    c.rotate(Math.PI/2);
  }
  c.restore();
}

function tear(c,w,h,path){
  // Vier Masken schneiden. Den Bereich hinter dem 100-px-Streifen vollständig einschließen.
  for(let i=0;i<4;i++){
    const l=i%2?h:w,depth=i%2?w:h;
    const sy=Math.min(.65,depth/200);
    const mask=new Path2D(path);
    mask.rect(0,99,1600,depth/sy+1);
    c.scale(l/1600,sy);
    c.translate(0,-16);
    c.clip(mask);
    c.translate(0,16);
    c.scale(1600/l,1/sy);
    c.translate(l,0);
    c.rotate(Math.PI/2);
  }
}

function outline(w,h,amount,seed){
  const p=new Path2D();
  const noise=()=>{seed=seed*16807%2147483647;return (seed/2147483647-.5)*amount;};
  p.moveTo(0,0);
  for(const [x,y,dx,dy] of [[0,0,w,0],[w,0,0,h],[w,h,-w,0],[0,h,0,-h]]){
    const count=Math.ceil(Math.abs(dx+dy)/95);
    for(let i=1;i<=count;i++){
      const t=i/count,m=(i-.5)/count;
      p.quadraticCurveTo(x+dx*m+noise(),y+dy*m+noise(),x+dx*t+noise(),y+dy*t+noise());
    }
  }
  p.closePath();
  return p;
}

function paper(c,w,h,edge,a,color){
  c.fillStyle=color;
  if(edge==="stamp"){
    // Eine durchgehende Kontur vermeidet helle Clip-Nähte auf halben Pixeln.
    const radius=Math.min(8,w/10,h/10);
    c.beginPath();
    c.moveTo(0,0);
    sides(c,w,h,len=>{
      const n=Math.max(1,Math.round(len/26));
      for(let i=0;i<n;i++) c.arc((i+.5)*len/n,0,radius,Math.PI,0,true);
      c.lineTo(len,0);
    });
    c.closePath();
    c.fill();
  }else if(edge==="notebook"){
    const count=Math.max(1,Math.round(h/60));
    // Alle 100 × 100-SVGs gemeinsam füllen, damit auch bei Teilpixeln keine Nähte entstehen.
    const path=new Path2D();
    path.rect(56,0,w-56,h);
    for(let i=0;i<count;i++){
      const transform=new DOMMatrix().translate(0,i*h/count).scale(64/100,h/count/100);
      path.addPath(a.holes[i%a.holes.length],transform);
    }
    c.fill(path);
  }else if(edge==="torn"){
    tear(c,w,h,a["outer-edge"]);
    c.fillRect(0,0,w,h);
    tear(c,w,h,a["inner-edge"]);
  }else if(edge==="photo" || edge==="polaroid") c.fillRect(0,0,w,h);
}

function fasten(c,w,h,mount,a){
  c.save();
  const unit=Math.hypot(c.getTransform().a,c.getTransform().b);
  c.shadowColor="#15120d55";c.shadowBlur=3*unit;c.shadowOffsetY=2*unit;
  if(mount==="tape"){
    const tw=Math.min(391.2,w),th=tw*142/652;
    c.drawImage(a.tape,(w-tw)/2,-th/2,tw,th);
  }else if(mount==="clip"){
    clip(c,w,h,a["paperclip-front"]);
  }else if(["corners","diagonal","album"].includes(mount)){
    sides(c,w,h,(_,i)=>{
      if(mount==="diagonal" && i%2) return;
      const size=Math.min(w,h);
      if(mount==="album"){
        const d=Math.min(105,size*.23) * 0.5;
        c.drawImage(a["photo-corner"],0,0,d,d);
      }else{
        const tw=Math.min(210,size*.5),th=tw*142/652;
        c.save();c.translate(tw*.22,tw*.22);c.rotate(-Math.PI/4);
        c.drawImage([a.tape,a["tape-02"],a["tape-03"],a["tape-02"]][i],-tw/2,-th/2,tw,th);
        c.restore();
      }
    });
  }
  c.restore();
}

function clip(c,w,h,img){
  const scale=Math.min(.78,w/270,h/305);
  c.save();c.translate(w*.19,0);c.rotate(.14);c.scale(scale,scale);
  c.drawImage(img,-60,-60,120,300);c.restore();
}

export function drawPhoto(c,{image,rect,style,assets,color}){
  const {edge,mount,position}=style;
  const [x,y,dw,dh]=rect.slice(4);
  const f=margins(style),p=margins({edge});
  const w=dw+p.left+p.right,h=dh+p.top+p.bottom;
  const W=dw+f.left+f.right,H=dh+f.top+f.bottom;
  const angle=angles[position]*Math.PI/180;
  const cos=Math.cos(angle),sin=Math.abs(Math.sin(angle));
  const scale=Math.min(W/(W*cos+H*sin),H/(H*cos+W*sin));
  c.save();
  c.translate(x-f.left+W/2,y-f.top+H/2);
  c.rotate(angle);c.scale(scale,scale);
  c.translate(f.left-p.left-W/2,f.top-p.top-H/2);
  if(mount==="clip") clip(c,w,h,assets["paperclip-back"]);
  c.save();
  paper(c,w,h,edge,assets,color);
  if(edge==="cut") c.clip(outline(w,h,Math.min(10,w/8,h/8),371));
  c.drawImage(image,...rect.slice(0,4),p.left,p.top,dw,dh);
  c.restore();
  if(edge==="sketch" || edge==="double"){
    c.save();c.translate(p.left,p.top);
    c.strokeStyle=color;c.lineJoin="round";c.lineWidth=5;
    c.stroke(outline(dw,dh,15,967));
    if(edge==="double"){c.lineWidth=3;c.stroke(outline(dw,dh,25,5121));}
    c.restore();
  }
  fasten(c,w,h,mount,assets);
  c.restore();
}
