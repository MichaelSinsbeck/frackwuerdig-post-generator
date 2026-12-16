import {freePost} from "../packages/layout-engine/free-post.js";
import {layout} from "../packages/layout-engine/layout.js";

export async function testFreePost(check){
  const ci=await (await fetch("../public/data/ci.json")).json();
  const metrics=(font,text)=>({width:text.length*parseFloat(font.split(" ")[1])*.5,
    actualBoundingBoxAscent:32,actualBoundingBoxDescent:8});
  const logo={naturalWidth:1080,naturalHeight:260};
  const foto={naturalWidth:1080,naturalHeight:1350};
  for(const postType of ["feed","story"]) for(const textPosition of ["top","bottom"]){
    for(const logoBackground of [false,true]) for(const balance of [0,.5,1]){
      const options={postType,textPosition,balance,photoMode:"edge"};
      const content={logo:true,logoBackground,kommentar:"Impro",foto:{crop:{x:.1,y:.1,width:.8,height:.8}}};
      const photo=edge=>layout(freePost({...options,modifiers:{edge}}),content,{foto,logo},ci,metrics)
        .commands.find(c=>c.image===foto);
      const plain=photo("none"),expected=textPosition==="top"?"top":logoBackground?"top,bottom":"bottom";
      for(const edge of ["rise","fall","cut","torn","sketch","double"]){
        const image=photo(edge);
        check(image.sides.join()===expected && image.rect.every((v,i)=>v===plain.rect[i]),
          "Kanten und unveränderter Ausschnitt "+[postType,textPosition,logoBackground,balance,edge]);
      }
    }
  }
  for(const [color,title,body] of [
    ["normal","schnabelgold","bauchweiss"],["inverse","schnabelgold","frackschwarz"],
    ["black","frackschwarz","frackschwarz"],["white","bauchweiss","bauchweiss"]
  ]){
    const t=freePost({photoMode:"full",balance:.5,text:{align:"right",background:"off",color}});
    for(const extra of [{},{unterueberschrift:"Heute",kommentar:"Abend"}]){
      const scene=layout(t,{ueberschrift:"Impro",foto:{},...extra},{foto,logo},ci,metrics);
      const lines=scene.commands.filter(c=>c.text);
      check(lines.length===1+Object.keys(extra).length && lines.every(c=>c.align==="right" && c.x===984),"Rechter Rand "+color);
      check(lines.every((c,i)=>c.color===ci.colors[i?body:title]),"Textfarben "+color);
    }
  }
  for(const [naturalWidth,naturalHeight] of [[800,1200],[1200,800]]){
    const foto={naturalWidth,naturalHeight};
    for(const photoMode of ["classic","edge","full","none"]){
      const full=photoMode==="full",none=photoMode==="none";
      for(const textPosition of full||none?["top"]:["top","bottom"]){
        for(const backed of [false,true]){
          const t=freePost({photoMode,textPosition,balance:0});
          const scene=layout(t,{logo:true,logoBackground:backed,kommentar:"Impro",foto:{}},{foto,logo},ci,metrics);
          const text=scene.boxes.find(b=>b.id==="textblock");
          check(text.y>=260,"Schutzraum für Text "+photoMode);
          if(!none && (full || textPosition==="bottom")){
            const image=scene.commands.find(c=>c.image===foto);
            check(backed || photoMode==="classic"?image.rect[5]>=260:image.rect[5]<260,"Schutzraum für Foto "+photoMode);
            if(full) check(image.rect[5]+image.rect[7]===1350,"Vollbild unten bündig");
          }
        }
        for(const texts of [{unterueberschrift:"Impro"},{ueberschrift:"Heute Abend",kommentar:"Auf die Bühne! ".repeat(22)}]){
          let last=-1;
          for(const balance of [0,.5,1]){
            const t=freePost({photoMode,textPosition,balance});
            const scene=layout(t,{...texts,logo:false,foto:{}},{foto,logo},ci,metrics);
            const block=scene.boxes.find(b=>b.id==="textblock");
            const picture=scene.commands.find(c=>c.image===foto);
            const label=[naturalWidth,photoMode,textPosition,balance].join(" ");
            check(!scene.boxes.some(b=>b.id==="kopfzeile") && block.x===64 && block.w===952,label+" Textabstand");
            if(none){
              check(!picture && Math.abs(block.y-(64+(1350-128-block.h)*balance))<.01,label+" Textposition");
              const story=layout(freePost({photoMode,postType:"story",balance}),{...texts,logo:true},{logo},ci,metrics);
              const area=story.boxes.find(b=>b.id==="textblock");
              check(Math.abs(area.y-(260+(1920-260-64-area.h)*balance))<.01,label+" Story mit Logo");
              continue;
            }
            const [,,sw,sh,x,y,w,h]=picture.rect;
            check(Math.abs(sw/sh-w/h)<.001,label+" Proportionen");
            if(full){
              check(x===0 && y===0 && w===1080 && h===1350 && block.y>last,label+" Vollbildposition");
              last=block.y;
            }else{
              const inset=photoMode==="edge"?0:64;
              const top=textPosition==="top";
              const frame=scene.boxes.find(b=>b.id==="foto");
              if(photoMode==="classic"){
                check(sw===naturalWidth && sh===naturalHeight && Math.abs(2*x+w-1080)<.01 && w<=952.01,label+" vollständiger Ausschnitt");
              }else check(x===inset && w===1080-2*inset && Math.abs((top?1350-y-h:y)-inset)<.01,label+" Außenkante");
              check(frame.h>last && (top?block.y+block.h<=y:y+h<=block.y),label+" Aufteilung");
              last=frame.h;
            }
          }
        }
      }
    }
  }
}
