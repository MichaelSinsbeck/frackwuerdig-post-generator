export const groups={
  edge:{label:"Kanten",items:{none:"Keine",photo:"Foto",polaroid:"Polaroid",torn:"Gerissen",stamp:"Briefmarke",cut:"Handgeschnitten",notebook:"Notizblock",sketch:"Gekritzelter Rahmen",double:"Doppelter Kritzelrahmen"}},
  mount:{label:"Befestigung",items:{none:"Keine",tape:"Tape oben",corners:"Tape an den Ecken",diagonal:"Tape diagonal",clip:"Büroklammer",album:"Fotoecken"}},
  position:{label:"Rotation",items:{left5:"−5°",left2:"−2°",none:"Gerade",right2:"+2°",right5:"+5°"}}
};
export const angles={left5:-5,left2:-2,none:0,right2:2,right5:5};

export function modifiers(node){
  if(node?.modifiers!==undefined && (!node.modifiers || typeof node.modifiers!=="object" || Array.isArray(node.modifiers)))
    throw Error("Fotogestaltung muss ein Objekt sein.");
  const legacy=node?.decoration;
  const values={edge:legacy==="polaroid"?"photo":"none",mount:legacy==="tape"?"tape":"none",position:"none",...node?.modifiers};
  for(const [key,value] of Object.entries(values)){
    if(typeof value!=="string" || !groups[key]?.items || !Object.hasOwn(groups[key].items,value)) throw Error("Unbekannte Fotogestaltung: "+key+" / "+value);
  }
  return values;
}

export function tapeSize(w=Infinity,h=Infinity){
  const width=Math.min(210,w/2,h/2);
  return {width,height:width*142/652};
}

export function margins({edge,mount}){
  const border={photo:16,polaroid:16,torn:0,stamp:28,notebook:18,sketch:12,double:16}[edge]??0;
  const paper={left:edge==="notebook"?64:border,right:border,top:border,bottom:edge==="polaroid"?80:border};
  const corner=["diagonal","corners"].includes(mount)?48:0;
  const lift=mount==="tape"?tapeSize().height/2:mount==="clip"?48:corner;
  return {left:paper.left+corner,right:paper.right+corner,top:paper.top+lift,bottom:paper.bottom+corner};
}
