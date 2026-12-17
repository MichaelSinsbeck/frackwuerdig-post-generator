import { $,roles } from "../../packages/shared/studio.js";

const controls={
  align:["Ausrichtung",{left:"Links",center:"Zentriert",right:"Rechts"}],
  background:["Hinterlegung",{off:"Aus",normal:"Normal",strong:"Stark"}],
  color:["Textfarbe",{normal:"Normal",inverse:"Invers",black:"Schwarz",white:"Weiß"}]
};

export function textMenu(slide,update){
  const root=$("textOptions");
  root.replaceChildren();
  const options=slide.t.photoMode==="full"?["align","background","color"]:["align"];
  function refresh(){
    for(const row of root.children){
      const key=row.dataset.option;
      row.hidden=key==="color" && slide.state.text.background!=="off";
      for(const button of row.querySelectorAll("button"))
        button.setAttribute("aria-pressed",button.value===slide.state.text[key]);
    }
  }
  for(const [key,[label,items]] of Object.entries(controls)){
    if(!options.includes(key)) continue;
    const row=document.createElement("div"),title=document.createElement("h4"),buttons=document.createElement("div");
    row.dataset.option=key;
    title.textContent=label;
    buttons.className="angles";
    buttons.setAttribute("role","group");
    buttons.setAttribute("aria-label",label);
    for(const [value,name] of Object.entries(items)){
      const button=document.createElement("button");
      button.value=value;
      button.textContent=name;
      button.onclick=()=>{
        update({...slide.state.text,[key]:value});
        refresh();
      };
      buttons.append(button);
    }
    row.append(title,buttons);
    root.append(row);
  }
  refresh();
}

// Der Dialog verwendet eigene Felder und eine eigene Zeichenfläche bis zur Übernahme.
export function editTexts(active,render,commit){
  const dialog=$("textDialog"),fields=$("textFields"),canvas=$("textPreview");
  const inputs=new Map();
  fields.replaceChildren();
  for(const [key,name] of Object.entries(roles)){
    if(!active.has(key)) continue;
    const label=document.createElement("label"),field=document.createElement("textarea");
    field.name=key;
    field.required=key==="ueberschrift";
    field.rows=key==="kommentar"?4:2;
    field.value=$(key).value;
    label.append(key==="kommentar"?"Fließtext":name,field);
    fields.append(label);
    inputs.set(key,field);
  }
  const values=()=>Object.fromEntries([...inputs].map(([key,field])=>[key,field.value]));
  let timer,valid=false;
  function refresh(){
    clearTimeout(timer);
    timer=undefined;
    const draft=Object.fromEntries(Object.entries(values()).map(([k,v])=>[k,v.trim()]));
    let warning="",invalid=false;
    try{
      if(!draft.ueberschrift) throw Error("Gib eine Überschrift ein.");
      warning=render(draft,canvas);
    }catch(error){
      invalid=true;
      warning=error.message.includes("passt nicht")?"Der Text ist zu lang. Kürze ihn oder entferne einen Zeilenumbruch.":error.message;
    }
    canvas.hidden=invalid;
    $("textWarning").textContent=warning;
    $("applyTexts").disabled=invalid;
    valid=!invalid;
  }
  fields.oninput=()=>{
    clearTimeout(timer);
    $("applyTexts").disabled=!inputs.get("ueberschrift").value.trim();
    timer=setTimeout(refresh,120);
  };
  $("applyTexts").onclick=()=>{
    if(timer!==undefined){
      refresh();
    }
    if(!valid) return;
    dialog.close();
    commit(values());
  };
  $("cancelTexts").onclick=()=>dialog.close();
  dialog.onclose=()=>{
    clearTimeout(timer);
    fields.oninput=null;
    fields.replaceChildren();
    $("applyTexts").onclick=null;
    dialog.onclose=null;
    canvas.width=1;
    dialog.removeAttribute("style");
  };
  refresh();
  dialog.showModal();
  fields.scrollTop=0;
}
