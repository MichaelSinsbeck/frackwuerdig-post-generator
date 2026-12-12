import {drawPhoto} from "./decorations.js";
export function draw(canvas, {width, height, background, commands}) {
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = background;
  ctx.fillRect(0,0,width,height);
  for (const item of commands) {
    if (item.style) drawPhoto(ctx,item);
    else if (item.image) ctx.drawImage(item.image, ...item.rect);
    else if (item.fill) {
      ctx.save();
      ctx.globalAlpha = item.alpha;
      ctx.fillStyle = item.fill;
      ctx.fillRect(...item.rect);
      ctx.restore();
    }
    else {
      ctx.font = item.font;
      ctx.textAlign = item.align;
      ctx.fillStyle = item.color;
      ctx.fillText(item.text, item.x, item.y);
    }
  }
}
