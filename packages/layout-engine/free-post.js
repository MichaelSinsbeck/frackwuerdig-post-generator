export const defaults={classic:.5,edge:.5,full:1,none:.5};
const labels={classic:"Klassisch",edge:"Randlos",full:"Vollbild",none:"Textpost"};

// Reihenfolge, Schriftgrößen und Farben gelten für beide Ausgabeformate.
export const textRules=[
  {key:"ueberschrift",size:92,min:61,weight:700,lineHeight:1.05,color:"schnabelgold"},
  {key:"unterueberschrift",size:76,min:50,weight:400,lineHeight:1.2,color:"bauchweiss"},
  {key:"kommentar",size:38,min:25,weight:400,lineHeight:1.3,color:"bauchweiss"}
];

export function freePost({postType="feed",photoMode,textPosition,balance,text={},modifiers,spaces={}}){
  return {
    id:"freier-post",name:labels[photoMode],
    width:1080,height:postType==="story"?1920:1350,
    spaces,photoMode,textPosition,balance:balance??defaults[photoMode],
    align:text.align==="center"?"center":"left",
    backdrop:photoMode==="full" ? text.background??"normal" : "off",
    color:photoMode==="full" && text.background==="off" ? text.color : "normal",
    modifiers:photoMode==="classic" ? modifiers : photoMode==="edge" ? {edge:modifiers?.edge??"none"} : undefined
  };
}
