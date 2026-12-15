// Alle Maße in Postkoordinaten. Konturen und Handschrift teilen sich einen Stift.
export const penWidth=8.25;
const fontSize=penWidth*24/3.3;
const font=fontSize+"px CaveatBrush";
export const placeholder="[Text eingeben]";
export const logoFiles={
  31:"bildmarke.svg",
  32:"wortmarke.svg",
  33:"wortbildmarke nebeneinander.svg",
  34:"wortbildmarke uebereinander.svg",
};
export const categories={
  Auftrittshinweise:[1,2,3,4,5,6,7],Kommentare:[8,9,10,11],Pfeile:[12,13,14],
  Markierungen:[15,16,17,20],Rahmen:[18,19],Reaktionen:[22,23,24,25],
  Kritzeleien:[27,29],Marke:[30],Logos:Object.keys(logoFiles).map(Number)
};
export const names={
  1:"Post-it-Note",
  2:"Kringel",
  3:"Tape-Streifen",
  4:"Pinselstrich",
  5:"Ticket",
  6:"Sternchen",
  7:"Banner",
  8:"Sprechblase",
  9:"Gedankenblase",
  10:"Second Voice",
  11:"Second Voice mit Pfeil",
  12:"Gerader Pfeil",
  13:"Gebogener Pfeil",
  14:"Schleifenpfeil",
  15:"Unterstreichung",
  16:"Doppelte Unterstreichung",
  17:"Kreis",
  18:"Rahmen",
  19:"Rahmenecken",
  20:"Textmarker",
  22:"Herz",
  23:"Stern",
  24:"Ausrufezeichen",
  25:"Fragezeichen",
  27:"Schnörkel",
  29:"Welle",
  30:"Pinguinspuren",
  31:"Bildmarke",
  32:"Wortmarke",
  33:"Wort-Bild-Marke nebeneinander",
  34:"Wort-Bild-Marke übereinander",
};
// Pfade aus der Motivgalerie mit zugehörigem Ausschnitt.
const shapes={
  2:[16,15,208,90,"M47 35C88 4 220 9 222 54S100 115 42 91C-9 68 37 19 124 17S249 64 192 88Q160 106 94 102"],
  3:[13,32,214,55,"M14 34L225 32L221 39L227 46L222 54L226 62L221 70L227 80L223 87L13 86L18 76L13 66L19 58L14 47L20 41Z"],
  4:[10,27,220,62,"M22 39L63 33L29 32Q115 24 217 31L202 35L229 38L215 43L225 46L207 50L230 51L217 57L225 63L209 66L226 69L210 74L221 77L190 81L204 84L20 89L41 84L12 82L25 76L10 73L27 68L16 64L24 57L11 55L29 48L19 45L43 40Z"],
  6:[21,6,199,109,"M21 57L48 43L36 24L76 30L86 9L111 22L138 6L151 25L192 15L186 37L220 46L195 63L217 81L178 84L177 107L142 95L121 115L99 97L65 109L63 88L23 92L46 71Z"],
  7:[10,29,220,61,"M10 36Q120 22 230 36L214 60L229 90Q120 78 11 90L26 60Z"],
  17:[25,18,190,84,"M125 21C-12 9 4 102 121 101S254 12 104 19"],
  18:[39,21,162,78,"M41 24L198 21L201 96L39 99Z"],
  19:[39,21,162,78,"M40 43L41 22H64M175 23L199 21V45M201 75L199 97L175 98M64 96L40 98V76"],
  20:[20,36,200,51,"M23 48L214 36L220 51L215 75L27 87L20 72Z"],
  22:[10,10,80,74,"M50 83 C38 70 8 50 12 30 C16 8 42 13 50 34 C62 7 88 12 90 34 C92 52 65 74 50 83 Z"],
  23:[8,8,83,81,"M49 8 L61 36 L91 39 L69 59 L75 89 L49 73 L22 88 L28 58 L7 39 L38 35 Z"],
  24:[40,5,22,87,"M40 8L62 5L56 65L43 66ZM42 78L56 77L55 92L41 91Z"],
  25:[20,5,60,87,"M20 30C21 0 80 -5 80 28C80 50 56 48 56 65L42 66C40 43 63 43 63 29C63 17 38 18 36 33ZM42 78L56 77L55 92L41 91Z"],
  27:[7,16,87,68,"M8 70 C3 20 80 7 88 45 C96 85 34 88 34 53 C34 30 66 29 66 49 C66 61 48 65 47 53"],
  29:[24,48,194,24,"M24.6 63 Q47.92 38 73.36 61 T122.12 62 T173 60 T217.52 59"],
};

export function createMotif(type,x,y,colors,logos){
  if(logoFiles[type]){
    const image=logos[type];
    const ratio=image.naturalWidth/image.naturalHeight;
    const h=Math.min(340,540/ratio);
    return {type,x,y,angle:0,w:h*ratio,h,proportional:true,image};
  }
  const linear=[12,13,14,15,16,29,30].includes(type);
  const proportional=type>=22 && !linear;
  const w=proportional ? 270*shapes[type][2]/shapes[type][3] : 440;
  const item={type,x,y,angle:0,linear,proportional,
    w:type<=11 ? 0 : w,h:type<=11 ? 0 : type===20 ? 94 : 270,
    color:colors.schnabelgold,ink:colors.bauchweiss};
  if(type<=11) item.text=placeholder;
  if([8,9,11].includes(type)) item.target={x:type===11?240:-160,y:220};
  if(type===13) item.bend=85;
  return item;
}

const measure=document.createElement("canvas").getContext("2d");
export function dimensions(item){
  if(item.text===undefined) return {w:item.w,h:item.linear?0:item.h};
  measure.font=font;
  const lines=item.text.split("\n");
  const width=lines.reduce((max,line)=>Math.max(max,measure.measureText(line).width),0);
  const lineHeight=fontSize*1.1;
  // Platz für Abrisslinie, gekrümmte Ränder und Zacken freihalten.
  const [fx,fy]=({1:[1.1,1.3],2:[1.4,1.45],3:[1.08,1.1],4:[1.2,1.25],
    5:[1,1.1],6:[1.65,1.85],7:[1.28,1.3],9:[1.45,1.55]})[item.type]??[1,1];
  const minH=(lines.length*lineHeight+24)*fy,h=Math.max(item.h,minH);
  // Der quadratische Abriss bleibt beim Verbreitern unverändert.
  const minW=item.type===5 ? h+Math.max(110,width+80) : Math.max(110,(width+40)*fx);
  return {w:Math.max(item.w,minW),h,minW,minH,lines,lineHeight};
}

function arrow(path,x,y,angle,length){
  const size=Math.min(46,length*.3);
  for(const a of [angle-.55,angle+.55]){
    path.moveTo(x,y);
    path.lineTo(x-size*Math.cos(a),y-size*Math.sin(a));
  }
}
function linearPath({type,w,bend}){
  const a=w/2,p=new Path2D();
  p.moveTo(-a,0);
  if(type===12){
    p.lineTo(a,0);
    arrow(p,a,0,0,w);
  }else if(type===13){
    p.quadraticCurveTo(0,2*bend,a,0);
    arrow(p,a,0,Math.atan2(-2*bend,a),w);
  }else if(type===14){
    const r=Math.min(w*.23,95);
    p.bezierCurveTo(r,r,r,-r,-r*.25,-r*.6);
    p.bezierCurveTo(-r*1.3,0,0,r*1.8,a,0);
    arrow(p,a,0,Math.atan2(-r*1.8,a),w);
  }else if(type===30){
    const trackScale=.8;
    const count=Math.max(1,Math.round(w/(90*trackScale)));
    const foot=new Path2D("M-12 -4L-6 -1L0 -12L5 -2L12 -7L9 6Q0 16 -9 6Z");
    for(let i=0;i<count;i++){
      const side=i%2?1:-1;
      p.addPath(foot,new DOMMatrix().translate((i+.5)*w/count-a,count===1?0:side*32*trackScale)
        .rotate(90+side*18).scale(2.6*trackScale));
    }
  }else{
    p.quadraticCurveTo(-w*.1,-16,a,0);
    if(type===16){
      p.moveTo(-a+6,30);
      p.quadraticCurveTo(w*.08,14,a-4,30);
    }
  }
  return p;
}

// Schnitt des Zielstrahls mit dem Blasenrand, in lokalen Koordinaten.
function bubble(a,b,{x,y},thought){
  const path=new Path2D();
  if(thought){
    const n=14;
    for(let i=0;i<n;i++){
      const t=2*Math.PI*i/n,mid=t+Math.PI/n,end=t+2*Math.PI/n;
      if(!i) path.moveTo(a,0);
      path.quadraticCurveTo((a+24)*Math.cos(mid),(b+24)*Math.sin(mid),a*Math.cos(end),b*Math.sin(end));
    }
    path.closePath();
    const length=Math.hypot(x/a,y/b);
    if(length>1){
      for(const [fraction,r] of [[.45,15],[1,9]]){
        const k=fraction+(1-fraction)/length;
        path.moveTo(x*k+r,y*k);
        path.arc(x*k,y*k,r,0,Math.PI*2);
      }
    }
  }else{
    // Feste Abweichungen wie in der Galerie. Beim Ziehen bleibt die Kontur ruhig.
    const d=Math.min(12,a*.09,b*.16);
    const corners=[[-a+d,-b+.65*d],[a-.55*d,-b],[a,b-.6*d],[-a,b+.55*d]];
    const controls=[[0,-b-1.65*d],[a+.15*d,0],[0,b+.2*d],[-a+.1*d,0]];
    const horizontal=Math.abs(y/b)>Math.abs(x/a);
    const edge=horizontal?(y>0?2:0):(x>0?1:3);
    const length=Math.max(Math.abs(x/a),Math.abs(y/b));
    path.moveTo(...corners[0]);
    corners.forEach(([u,v],i)=>{
      const [U,V]=corners[(i+1)%4], [cx,cy]=controls[i];
      if(i!==edge || length<=1){
        path.quadraticCurveTo(cx,cy,U,V);
        return;
      }
      // Nur den Abschnitt zwischen den beiden Ansatzpunkten durch die Spitze ersetzen.
      const half=Math.min(.18,30/Math.hypot(U-u,V-v));
      const f=horizontal?(x/length-u)/(U-u):(y/length-v)/(V-v);
      const k=Math.max(half,Math.min(1-half,f));
      const left=k-half,right=k+half;
      const at=t=>[(1-t)**2*u+2*t*(1-t)*cx+t*t*U,(1-t)**2*v+2*t*(1-t)*cy+t*t*V];
      path.quadraticCurveTo(u+left*(cx-u),v+left*(cy-v),...at(left));
      path.lineTo(x,y);
      path.lineTo(...at(right));
      path.quadraticCurveTo(cx+right*(U-cx),cy+right*(V-cy),U,V);
    });
    path.closePath();
  }
  return path;
}

export function geometry(item){
  const {type,target}=item;
  const size=dimensions(item),{w,h}=size,a=w/2,b=h/2;
  const data={...size,path:new Path2D(),textX:0};
  if(shapes[type]){
    const [x,y,width,height,d]=shapes[type];
    const heightOut=type===29?48:h;
    // Erst Pfade transformieren, anschließend mit einheitlichem Stift zeichnen.
    data.path.addPath(new Path2D(d),new DOMMatrix().translate(-a,-heightOut/2)
      .scale(w/width,heightOut/height).translate(-x,-y));
  }else if(item.linear) data.path=linearPath(item);
  else if(type===1){
    const fold=Math.min(52,b*.55);
    data.path=new Path2D(`M${-a} ${-b+4}L${a} ${-b}V${b-fold}L${a-fold} ${b}H${-a+3}Z`);
    data.detail=new Path2D(`M${a-fold} ${b}v${-fold}h${fold}Z`);
  }else if(type===5){
    const r=Math.min(20,b*.32);
    data.path=new Path2D(`M${-a} ${-b}H${a}V${-r}a${r} ${r} 0 0 0 0 ${2*r}V${b}H${-a}V${r}a${r} ${r} 0 0 0 0 ${-2*r}Z`);
    data.detail=new Path2D(`M${-a+h} ${-b+10}V${b-10}`);
    data.textX=h/2;
  }else if(type===8 || type===9) data.path=bubble(a,b,target,type===9);
  else if(type===11){
    const {x,y}=target;
    // Die Seite mit dem größten Überstand des Ziels bestimmt den Ansatz.
    const side=Math.abs(x)-a>Math.abs(y)-b;
    const sx=side?(x<0?-a:a):0,sy=side?0:(y<0?-b:b);
    const cx=side?sx+(x-sx)*.6:x*.3;
    const cy=side?y*.3:sy+(y-sy)*.6;
    data.path.moveTo(sx,sy);
    data.path.quadraticCurveTo(cx,cy,x,y);
    arrow(data.path,x,y,Math.atan2(y-cy,x-cx),Math.hypot(x-sx,y-sy));
  }
  return data;
}

export function paint(ctx,item,colors,g=geometry(item)){
  const {type,color}=item;
  const {frackschwarz:black,bauchweiss:white}=colors;
  const contrast=color===black?white:black;
  const filled=[1,3,4,5].includes(type),fixed=type===8||type===9;
  ctx.save();
  ctx.translate(item.x,item.y);
  // Die Logo-SVGs bleiben gemäß Designguide immer aufrecht.
  if(item.image){
    ctx.drawImage(item.image,-item.w/2,-item.h/2,item.w,item.h);
    ctx.restore();
    return;
  }
  ctx.rotate(item.angle);
  ctx.lineWidth=penWidth;
  ctx.lineCap=ctx.lineJoin="round";
  ctx.strokeStyle=fixed?black:color;
  ctx.fillStyle=fixed?white:color;
  if(type===20) ctx.globalAlpha*=.55;
  if(filled || fixed || type===20 || type===30) ctx.fill(g.path);
  if(!filled && type!==20 && type!==30) ctx.stroke(g.path);
  if(type===1){
    ctx.save();
    ctx.fillStyle=contrast;
    ctx.globalAlpha*=.3;
    ctx.fill(g.detail);
    ctx.restore();
  }else if(type===5){
    ctx.strokeStyle=contrast;
    ctx.setLineDash([14,15]);
    ctx.stroke(g.detail);
  }
  if(g.lines){
    ctx.fillStyle=fixed?black:filled?contrast:type>=10?color:item.ink;
    ctx.font=font;
    ctx.textAlign="center";
    const m=ctx.measureText("Ag");
    const y=(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent-(g.lines.length-1)*g.lineHeight)/2;
    g.lines.forEach((line,i)=>ctx.fillText(line,g.textX,y+i*g.lineHeight));
  }
  ctx.restore();
}
