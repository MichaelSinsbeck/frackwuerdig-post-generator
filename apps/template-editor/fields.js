import {groups,modifiers} from "../../packages/shared/modifiers.js";
import { $,roles } from "../../packages/shared/studio.js";

const align={start:"Anfang",center:"Mitte",end:"Ende"};
const modes={fixed:"Pixel",relative:"Prozent",content:"Inhalt",fill:"Restplatz"};
export function properties(t,n,ci,change,backgroundMode,preview){
  const root=n===t.root;
  const colors=Object.keys(ci.colors);
  const target=$("fields");
  target.replaceChildren();
  let section=target;
  function element(tag,text){
    const el=document.createElement(tag);
    if(text!=null) el.textContent=text;
    section.append(el);
    return el;
  }
  const heading=text=>element("h3",text);
  function pair(fn){
    const old=section;
    section=element("div");
    section.className="pair";
    fn();
    section=old;
  }
  function field(label,obj,key,options={}){
    const wrap=element("label",label);
    const el=document.createElement(options.items?"select":"input");
    const value=obj[key]??options.initial;
    if(options.items){
      const entries=Array.isArray(options.items)?options.items.map(i=>[i,i]):Object.entries(options.items);
      for(const [id,title] of entries) el.add(new Option(title,id));
      el.value=value??"";
      if(options.items===colors){
        el.className="swatch";
        el.style.borderLeftColor=ci.colors[value];
      }
    }else if(options.bool){
      el.type="checkbox";
      el.checked=!!value;
    }else{
      el.type=options.text?"text":"number";
      if(!options.text){el.min=options.min??0;el.step=options.step??1;if(options.max!=null) el.max=options.max;}
      el.value=value??"";
    }
    el.dataset.key=key;
    if(options.bool) wrap.prepend(el); else wrap.append(el);
    el.onchange=()=>{
      if(!el.checkValidity() || (!el.value && !options.optional && !options.bool && !options.items)){
        el.value=value??"";return;
      }
      if(key==="id" && (el.value==="__proto__" || el.value==="textScale")){
        el.value=value;return;
      }
      const v=options.bool?el.checked:el.value===""?undefined:
        el.type==="number"||options.numeric?Number(el.value):el.value;
      change(()=>{
        if(options.set) options.set(v);
        else if(v===undefined) delete obj[key];
        else obj[key]=v;
      });
    };
  }
  const select=(label,obj,key,items,initial,set)=>field(label,obj,key,{items,initial,set});
  const toggle=(label,obj,key,initial,set)=>field(label,obj,key,{bool:true,initial,set});
  const button=(label,fn)=>{const b=element("button",label);b.onclick=()=>change(fn);};
  function size(key,label){
    const rule=n[key]??(key==="width"?"fill":"content");
    const kind=typeof rule==="string"?rule:Object.keys(rule)[0];
    pair(()=>{
      select(label,{kind},"kind",modes,null,v=>{
        n[key]=v==="relative"?{relative:.5}:v==="fixed"?{fixed:200}:v;
      });
      if(kind==="fixed") field("Pixel",rule,"fixed",{min:1,step:"any"});
      if(kind==="relative") field("Anteil (%)",{percent:rule.relative*100},"percent",{min:.1,max:100,step:.1,set:v=>n[key]={relative:v/100}});
      if(kind==="fill" && key==="height") field("Gewicht",{weight:rule.fill??1},"weight",{min:.1,step:.1,set:v=>n.height={fill:v}});
    });
  }
  function spacing(key,title){
    const val=n[key]??0;
    const all=typeof val==="number" || val.relative!=null || val.fixed!=null;
    const sides={top:"Oben",right:"Rechts",bottom:"Unten",left:"Links"};
    heading(title);
    toggle("Je Seite",{split:!all},"split",false,on=>{
      n[key]=on?Object.fromEntries(Object.keys(sides).map(k=>[k,structuredClone(val)])):val.top??0;
    });
    if(all) length(n,key,"Alle Seiten");
    else for(const [key,name] of Object.entries(sides)) length(val,key,name);
  }
  function length(obj,key,label){
    const val=obj[key]??0, percent=val.relative!=null;
    const amount=percent?val.relative*100:val.fixed??val;
    pair(()=>{
      field(label,{amount},"amount",{step:"any",set:v=>obj[key]=percent?{relative:v/100}:v});
      select("Einheit",{unit:percent?"%":"px"},"unit",["px","%"],null,v=>obj[key]=v==="%"?{relative:amount/100}:amount);
    });
  }
  function backdrop(){
    heading("Hinterlegung");
    toggle("Farbfläche",{on:!!n.background},"on",false,on=>{
      if(on) n.background={color:"frackschwarz",opacity:.8};else delete n.background;
    });
    if(n.background){
      select("Farbe",n.background,"color",colors);
      field("Deckkraft (0 bis 1)",n.background,"opacity",{initial:1,step:.01,max:1});
    }
  }

  if(root){
    field("Name",t,"name",{text:true});
    pair(()=>{
      field("Vorlagen-ID",t,"id",{text:true});
      field("Version",t,"version",{min:1});
    });
    pair(()=>{
      for(const [key,label] of [["width","Breite"],["height","Höhe"]])
        field(label,t.canvas,key,{min:1,max:8192,set:v=>{t.canvas[key]=v;n[key]={fixed:v};}});
    });
    select("Hintergrund",t.background,"type",{color:"CI-Farbe",image:"Foto · vollflächig"},null,backgroundMode);
    if(t.background.type==="color") select("Farbe",t.background,"color",colors);
  }else{
    field("Element-ID",n,"id",{text:true,set:v=>{
      if(t.editable?.[n.id]){t.editable[v]=t.editable[n.id];delete t.editable[n.id];}
      n.id=v;
    }});
    if(n.slot && n.type!=="asset") toggle("Pflichtfeld",t.slots[n.slot],"required");
  }
  if(n.type==="asset"){
    heading("Feste Kopfzeile · 260 px");
    if(t.root.children[1]?.type==="image" || n.overlayFirstPhoto)
      toggle("Transparentes Logo über das erste Foto legen",n,"overlayFirstPhoto",false);
    select("Hintergrund",{mode:n.optionalBackground?"optional":n.background?"solid":"none"},"mode",
      {none:"Transparent",optional:"Schaltbar",solid:"Frackschwarz"},null,value=>{
        delete n.optionalBackground;delete n.background;
        if(value!=="none") n[value==="solid"?"background":"optionalBackground"]={color:"frackschwarz",opacity:1};
      });
    return;
  }
  if(n.type==="container"){
    heading("Vertikaler Stapel");
    length(n,"gap","Abstand");
    select("Vertikale Verteilung",n,"justifyContent",{...align,"space-between":"Zwischenräume","space-evenly":"Gleichmäßig"},"start");
    select("Horizontal",n,"alignItems",{...align,stretch:"Strecken"},"start");
  }
  if(n.type==="text"){
    heading(roles[n.slot]+" · Typografie");
    const sizes=t.typography[n.slot];
    select("Schrift",n,"font",["Lexend","Caveat Brush"],null,v=>{n.font=v;if(v==="Caveat Brush") n.weight=400;});
    if(n.font==="Lexend") field("Schnitt",n,"weight",{items:{400:"Regular",700:"Bold"},numeric:true});
    select("Farbe",n,"color",colors);
    pair(()=>{field("Standard (px)",sizes,"defaultSize",{min:1});field("Minimum (px)",sizes,"minSize",{min:1});});
    pair(()=>{field("Zeilenhöhe",n,"lineHeight",{min:.1,step:.05});field("Max. Zeilen",n,"maxLines",{min:1,optional:true});});
    select("Textausrichtung",n,"textAlign",{left:"Links",center:"Mittig",right:"Rechts"},"left");
    select("Vertikal",n,"align-self",align,"start");
  }
  if(n.type==="image"){
    heading("Foto");
    select("Einpassung",n,"fit",{contain:"Ganzes Motiv",cover:"Fläche füllen"},"contain");
    if(n.fit!=="cover") toggle("Vergrößern erlauben",n,"allowUpscale",true);
    select("Horizontal",n,"justify-self",align,"center");
    select("Vertikal",n,"align-self",align,"center");
    heading("Fotogestaltung");
    const defaults=modifiers(n);
    for(const [key,{label,items}] of Object.entries(groups)){
      select(label,defaults,key,items,"none",value=>{
        n.modifiers={...defaults,[key]:value};
        delete n.decoration;
      });
      const grant=t.editable?.[n.id];
      const enabled=grant?.modifiers??(grant?.decoration?["edge","mount"]:[]);
      toggle(label+" im Generator wählbar",{on:enabled.includes(key)},"on",false,on=>{
        t.editable??={};
        const keys=on?[...enabled,key]:enabled.filter(k=>k!==key);
        if(keys.length) t.editable[n.id]={modifiers:keys};
        else delete t.editable[n.id];
      });
    }
  }
  if(n.type==="image" || root && t.background.type==="image"){
    const slot=t.slots.foto;
    select("Zulässiger Ausschnitt",{format:slot.formats?.[0]??"all"},"format",
      {all:"Alle Formate",portrait:"Hochformat",landscape:"Querformat",square:"Quadrat"},null,v=>{
        if(v==="all") delete slot.formats;else slot.formats=[v];
      });
  }
  if(!root){
    heading("Bereich");
    size("width","Breite");size("height","Höhe");
    select("Position im Stapel",n,"alignSelf",{"":"Vom Container",...align,stretch:"Strecken"},"");
    for(const [axis,label] of [["Width","Breite"],["Height","Höhe"]])
      pair(()=>{field("Min. "+label,n,"min"+axis,{optional:true});field("Max. "+label,n,"max"+axis,{optional:true});});
    backdrop();
  }
  spacing("padding","Innenabstand");
  if(!root) spacing("margin","Außenabstand");
  if(root){
    heading("Freigaben im Generator");
    toggle("Schrift verkleinern",{on:!!t.editable?.textScale},"on",false,on=>{
      t.editable??={};
      if(on) t.editable.textScale={min:.85};
      else delete t.editable.textScale;
    });
    if(t.editable?.textScale) field("Untergrenze (Faktor)",t.editable.textScale,"min",{min:.1,max:1,step:.01});
    const grants=t.editable?.[n.id]?.textOptions??[];
    const labels={align:"Textausrichtung",position:"Vertikale Textposition",background:"Texthinterlegung",color:"Inverse Schrift ohne Hinterlegung"};
    for(const [key,label] of Object.entries(labels)){
      if(key!=="align" && t.background.type!=="image") continue;
      if(key==="color" && !grants.includes("background")) continue;
      toggle(label,{[key]:grants.includes(key)},key,false,on=>{
        const values=new Set(grants);
        if(on) values.add(key);
        else{
          values.delete(key);
          if(key==="background") values.delete("color");
        }
        t.editable??={};
        if(values.size) t.editable[n.id]={textOptions:[...values]};
        else delete t.editable[n.id];
      });
    }
    heading("Farbvarianten");
    for(const variant of t.variants??[]){
      field("Variante",variant,"name",{text:true});
      for(const color of colors) select(color+" ersetzen durch",variant.colors,color,colors,color);
      button("Variante entfernen",()=>{t.variants=t.variants.filter(v=>v!==variant);preview.variant="";});
    }
    button("＋ Farbvariante",()=>{
      t.variants??=[];
      const name="Variante "+(t.variants.length+1);
      t.variants.push({name,colors:{}});preview.variant=name;
    });
  }
}
