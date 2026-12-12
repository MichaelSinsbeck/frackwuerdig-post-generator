import {groups,margins} from "../packages/shared/modifiers.js";
import {drawPhoto,loadDecorations} from "../packages/renderer/decorations.js";
import {picture} from "../packages/shared/studio.js";

// Kleine Prüfbilder halten den Speicherbedarf auch bei allen 270 Kombinationen gering.
export async function testEffects(){
  const assets=await loadDecorations(picture);
  assets.tape=await picture("../public/assets/decorations/tape.svg");
  const image=await picture("fixtures/testbild.svg");
  const canvas=document.createElement("canvas");
  // Briefmarke auf halben Pixeln wie bei einem mittig gesetzten 16:9-Foto.
  canvas.width=960;canvas.height=568;
  const stamp=canvas.getContext("2d",{willReadFrequently:true});
  drawPhoto(stamp,{image,rect:[0,0,image.naturalWidth,image.naturalHeight,31.5,31.5,896,504],
    style:{edge:"stamp",mount:"none",position:"none"},assets,color:"#f4f1ea"});
  for(const [x,y] of [[16,3],[16,563],[3,16],[955,16]]){
    if(stamp.getImageData(x,y,1,1).data[3]) throw Error("Linie in Briefmarkenloch bei "+x+","+y);
  }
  // Zehn Notizblocksegmente auf 611 px: alle neun Übergänge müssen deckend sein.
  canvas.width=850;canvas.height=611;
  drawPhoto(stamp,{image,rect:[0,0,image.naturalWidth,image.naturalHeight,64,18,767,575],
    style:{edge:"notebook",mount:"none",position:"none"},assets,color:"#f4f1ea"});
  for(let i=1;i<10;i++){
    const seam=stamp.getImageData(10,Math.floor(i*61.1)-1,48,3).data;
    if(seam.some((v,k)=>k%4===3 && v!==255)) throw Error("Naht im Notizblock bei Segment "+i);
  }
  if(stamp.getImageData(24,30,1,1).data[3]) throw Error("Notizblockloch verdeckt");
  canvas.width=204;canvas.height=164;
  const c=canvas.getContext("2d",{willReadFrequently:true});
  const fingerprints=new Set();
  for(const edge of Object.keys(groups.edge.items)){
    for(const mount of Object.keys(groups.mount.items)){
      for(const position of Object.keys(groups.position.items)){
        const style={edge,mount,position};
        const f=margins(style);
        const w=800-f.left-f.right,h=640-f.top-f.bottom;
        const s=Math.min(w/image.naturalWidth,h/image.naturalHeight);
        const dw=image.naturalWidth*s,dh=image.naturalHeight*s;
        const rect=[0,0,image.naturalWidth,image.naturalHeight,f.left+(w-dw)/2,f.top+(h-dh)/2,dw,dh];
        c.resetTransform();
        c.clearRect(0,0,canvas.width,canvas.height);
        c.setTransform(.25,0,0,.25,2,2);
        drawPhoto(c,{style,image,rect,assets,color:"#f4f1ea"});
        const pixels=c.getImageData(0,0,204,164).data;
        if(!pixels[4*(82*204+102)+3]) throw Error("Fotomitte fehlt: "+JSON.stringify(style));
        let hash=0;
        for(let i=0;i<pixels.length;i+=4) hash=Math.imul(hash^pixels[i]^pixels[i+3]<<8,16777619);
        if(fingerprints.has(hash)) throw Error("Doppelte Darstellung: "+JSON.stringify(style));
        fingerprints.add(hash);
      }
    }
  }
  return fingerprints.size;
}
