import {angles,margins,tapeSize} from "../shared/modifiers.js";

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

function clipTear(c,l,depth,path,offset){
  const sy=Math.min(.65,depth/200);
  const mask=new Path2D(path);
  mask.rect(0,99,1600,depth/sy+1);
  c.scale(l/1600,sy);
  c.translate(0,-offset);
  c.clip(mask);
  c.translate(0,offset);
  c.scale(1600/l,1/sy);
}

function tear(c,w,h,path){
  // Vier Masken schneiden. Den Bereich hinter dem 100-px-Streifen vollständig einschließen.
  for(let i=0;i<4;i++){
    const l=i%2?h:w,depth=i%2?w:h;
    clipTear(c,l,depth,path,16);
    c.translate(l,0);
    c.rotate(Math.PI/2);
  }
}

function handStroke(p,x,y,dx,dy,noise){
  const count=Math.ceil(Math.abs(dx+dy)/95);
  for(let i=1;i<=count;i++){
    const t=i/count,m=(i-.5)/count;
    p.quadraticCurveTo(x+dx*m+noise(),y+dy*m+noise(),x+dx*t+noise(),y+dy*t+noise());
  }
}

function jitter(amount,seed){
  return ()=>{seed=seed*16807%2147483647;return (seed/2147483647-.5)*amount;};
}

function outline(w,h,amount,seed){
  const p=new Path2D(),noise=jitter(amount,seed);
  p.moveTo(0,0);
  for(const [x,y,dx,dy] of [[0,0,w,0],[w,0,0,h],[w,h,-w,0],[0,h,0,-h]]){
    handStroke(p,x,y,dx,dy,noise);
  }
  p.closePath();
  return p;
}

// Über beide Seiten hinaus zeichnen, damit die unregelmäßigen Enden keine Lücken lassen.
function singleStroke(w,y,amount,seed){
  const p=new Path2D();
  p.moveTo(-20,y);
  handStroke(p,-20,y,w+40,0,jitter(amount,seed));
  return p;
}

function borderlessPhoto(c,{image,rect,style:{edge},sides,assets,color}){
  const [x,y,w,h]=rect.slice(4);
  c.save();
  c.translate(x,y);
  const bounds=new Path2D();
  bounds.rect(0,0,w,h);
  c.clip(bounds);
  // Unten um 180° drehen. So bleibt die sichtbare Neigung beider Schnitte gleich.
  function eachSide(draw){
    for(const side of sides){
      const bottom=side==="bottom";
      if(bottom) c.transform(-1,0,0,-1,w,h);
      draw(bottom?137:0);
      if(bottom) c.transform(-1,0,0,-1,w,h);
    }
  }
  if(edge==="torn"){
    eachSide(()=>clipTear(c,w,h,assets["outer-edge"],0));
    c.fillStyle=color;
    c.fillRect(0,0,w,h);
    eachSide(()=>clipTear(c,w,h,assets["inner-edge"],0));
  }else if(edge==="rise" || edge==="fall" || edge==="cut"){
    eachSide(seed=>{
      const depth=Math.min(w*.05,h*.2);
      const path=edge==="cut"?singleStroke(w,10,18,371+seed):new Path2D();
      if(edge!=="cut"){
        path.moveTo(0,edge==="rise"?depth:0);
        path.lineTo(w,edge==="rise"?0:depth);
      }
      path.lineTo(w,h);
      path.lineTo(0,h);
      path.closePath();
      c.clip(path);
    });
  }
  c.drawImage(image,...rect.slice(0,4),0,0,w,h);
  c.restore();
  if(edge==="sketch" || edge==="double") drawEdgeLines(c,{rect,sides,edge,color});
}

// Die Fotokante ist die Mittellinie. Nur seitlich auf die Fotobreite begrenzen.
export function drawEdgeLines(c,{rect,sides,edge,color}){
  const [x,y,w,h]=rect.slice(4);
  c.save();
  c.translate(x,y);
  const strip=new Path2D();
  strip.rect(0,-20,w,h+40);
  c.clip(strip);
  c.strokeStyle=color;
  c.lineJoin="round";
  for(const side of sides){
    const bottom=side==="bottom",seed=bottom?137:0;
    c.save();
    if(bottom) c.transform(-1,0,0,-1,w,h);
    c.lineWidth=5;
    c.stroke(singleStroke(w,edge==="double"?-5:0,15,967+seed));
    if(edge==="double"){
      c.lineWidth=3;
      c.stroke(singleStroke(w,5,25,5121+seed));
    }
    c.restore();
  }
  c.restore();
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
  const {width:tw,height:th}=tapeSize(w,h);
  if(mount==="tape"){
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

export function drawPhoto(c,item){
  if(item.sides) return borderlessPhoto(c,item);
  const {image,rect,style,assets,color}=item;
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
