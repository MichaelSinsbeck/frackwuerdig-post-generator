import {drawPhoto,drawEdgeLines} from "./decorations.js";
import {paint} from "./motifs.js";

export function draw(canvas, {width,height,background,commands,photoEnd}, layers=[], colors) {
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = background;
  ctx.fillRect(0,0,width,height);
  // Die feste Text- und Logogruppe trennt die beiden Bereiche im Ebenenmenü.
  const divider=layers.indexOf(null);
  // Ohne Logo und Text liegt die hintere Deko-Ebene direkt nach dem letzten Befehl.
  for(let index=0;index<=commands.length;index++){
    if(index===photoEnd) for(let i=0;i<divider;i++) paint(ctx,layers[i],colors);
    if(index===commands.length) break;
    const item=commands[index];
    if (item.style) drawPhoto(ctx,item);
    else if (item.image) ctx.drawImage(item.image, ...item.rect);
    else if (item.fill) {
      ctx.save();
      ctx.globalAlpha = item.alpha;
      ctx.fillStyle = item.fill;
      ctx.fillRect(...item.rect);
      if(item.line){
        const bar=new Path2D();
        bar.rect(...item.rect);
        ctx.clip(bar);
        drawEdgeLines(ctx,item.line);
      }
      ctx.restore();
    }
    else {
      ctx.font = item.font;
      ctx.textAlign = item.align;
      ctx.fillStyle = item.color;
      ctx.fillText(item.text, item.x, item.y);
    }
  }
  for(let i=divider+1;i<layers.length;i++) paint(ctx,layers[i],colors);
}
