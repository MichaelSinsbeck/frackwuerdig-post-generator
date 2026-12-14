// Reihenfolge und Typografie gelten für alle Fotomodi.
const textRules=[
  ["ueberschrift",92,61,700,1.05,"schnabelgold"],
  ["unterueberschrift",76,50,400,1.2,"bauchweiss"],
  ["kommentar",38,25,400,1.3,"bauchweiss"]
];
export const defaults={classic:.5,edge:.5,full:1};
const labels={classic:"Klassisch",edge:"Randlos",full:"Vollbild",none:"Textpost"};

export function freePost({postType="feed",photoMode:mode,textPosition,balance}){
  const full=mode==="full", edge=mode==="edge", split=edge || mode==="classic";
  const top=textPosition==="top";
  const slots={logo:{type:"asset"}}, typography={};
  const children=textRules.map(([slot,defaultSize,minSize,weight,lineHeight,color])=>{
    slots[slot]={type:"text"};
    typography[slot]={defaultSize,minSize};
    return {id:slot,type:"text",slot,font:"Lexend",weight,lineHeight,color};
  });
  const logo={id:"kopfzeile",type:"asset",slot:"logo",width:"fill",height:{fixed:260},
    fullBleed:true,overlayFirstPhoto:edge && !top};
  if(edge || full) logo.optionalBackground={color:"frackschwarz"};
  const block={id:"textblock",type:"container",gap:20,justifyContent:"center",children};
  const root={id:"post",type:"container",padding:64,gap:36,children:[logo,block]};
  const editable={post:{textOptions:["align"]},textScale:{min:.67}};
  if(mode!=="none") slots.foto={type:"image",required:true};
  if(full){
    editable.post.textOptions.push("background","color");
    block.background={color:"frackschwarz",opacity:.85};
    block.padding=32;
    root.verticalPosition=balance;
  }else if(split){
    const image={id:"foto",type:"image",slot:"foto",height:"fill",fit:edge?"cover":"contain"};
    root.children=top?[logo,block,image]:[logo,image,block];
    root.photoBalance=balance;
    if(edge){
      root.padding=top?{top:64}:{bottom:64};
      block.margin={left:64,right:64};
    }else editable.foto={modifiers:["edge","mount","position"]};
  }else root.justifyContent="center";
  return {id:"freier-post",version:1,name:labels[mode],canvas:{width:1080,height:postType==="story"?1920:1350},
    background:full?{type:"image",slot:"foto"}:{type:"color",color:"frackschwarz"},
    slots,typography,root,editable};
}
