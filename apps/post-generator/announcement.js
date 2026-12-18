import {$,asset,json,picture} from "../../packages/shared/studio.js";

const dateFormat=new Intl.DateTimeFormat("de-DE",{dateStyle:"long",timeZone:"UTC"});
const types=["Improshow","Improlangform"];
function dateLabel(iso){
  if(!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return "";
  const day=new Date(iso+"T00:00:00Z");
  return Number.isFinite(+day) && day.toISOString().startsWith(iso) ? dateFormat.format(day) : "";
}

let background;
export async function prepareAnnouncement(){
  background??=await picture(asset("assets/backgrounds/background.png"));
}
export function localDay(){
  const now=new Date();
  return new Date(now.getTime()-now.getTimezoneOffset()*60000).toISOString().slice(0,10);
}

// Karten bleiben erhalten, weil Entwürfe und Rücksprung an ihnen hängen.
export function arrangeEvents(list,today=localDay()){
  const cards=[...list.querySelectorAll(".eventCard")];
  const upcoming=cards.filter(card=>card.dataset.date>=today);
  const past=cards.filter(card=>card.dataset.date<today);
  upcoming.sort((a,b)=>a.dataset.date.localeCompare(b.dataset.date));
  past.sort((a,b)=>b.dataset.date.localeCompare(a.dataset.date));
  list.replaceChildren();
  function group(title,items,kind){
    if(!items.length) return;
    const section=document.createElement("div");
    section.className=kind;
    const heading=document.createElement("h2");
    heading.textContent=title;
    const rows=document.createElement("div");
    rows.className="eventRows";
    rows.append(...items);
    section.append(heading,rows);
    list.append(section);
  }
  group("Nächster Auftritt",upcoming.slice(0,1),"nextEvent");
  group("Weitere Auftritte",upcoming.slice(1),"moreEvents");
  group("Vergangene Auftritte",past,"pastEvents");
  list.closest("main")?.querySelector("#manual")?.classList.toggle("primary",!upcoming.length);
}

export async function loadAnnouncements(openEvent){
  let events=[];
  try{
    const rows=await json(asset("data/auftritte.json"));
    events=rows.filter(e=>typeof e?.titel==="string" && e.titel.trim() && dateLabel(e.datum) && types.includes(e.typ));
  }catch{
    // Die manuelle Eingabe bleibt auch ohne Terminliste nutzbar.
  }
  for(const event of events){
    const button=document.createElement("button");
    button.type="button";
    button.className="eventCard";
    button.dataset.date=event.datum;
    button.onclick=()=>openEvent(event,button);
    const details=document.createElement("span"),date=document.createElement("strong");
    const meta=document.createElement("span"),type=document.createElement("span");
    meta.className="eventMeta";
    type.className="eventType";
    date.textContent=dateLabel(event.datum);
    type.textContent="· "+event.typ;
    meta.append(date," ",type);
    details.append(meta,event.titel);
    button.append(details);
    $("eventList").append(button);
  }
  arrangeEvents($("eventList"));
  $("eventNotice").hidden=events.length>0;
}

// Die helle Fläche des Pinguins beginnt im Hintergrund bei y = 461.
const headerHeight=461, inset=56, textWidth=920;
const lineHeight=1.14, extraDateGap=24;

export function announcementBlock(ctx,title,date,scale=1){
  // Der Regler bezieht sich auf die automatisch passende Schriftgröße.
  const auto=fitBlock(ctx,title,date,64*4/3);
  return scale===1 ? auto.rows : fitBlock(ctx,title,date,auto.size*scale).rows;
}

function fitBlock(ctx,title,date,maximum){
  for(let size=maximum;size>=Math.min(32,maximum);size--){
    const bold="700 "+size+"px Lexend",regular="400 "+size+"px Lexend";
    ctx.font=bold;
    const lines=[];
    for(const paragraph of title.split("\n")){
      let line="";
      for(const word of paragraph.trim().split(/\s+/)){
        const candidate=line?line+" "+word:word;
        if(line && ctx.measureText(candidate).width>textWidth){
          lines.push(line);
          line=word;
        }else line=candidate;
      }
      lines.push(line);
    }
    // Nur die Außenkanten bestimmen die Zentrierung. Unterlängen einzelner
    // Wörter dürfen den Abstand zwischen den Grundlinien nicht verändern.
    if(lines.some(line=>ctx.measureText(line).width>textWidth)) continue;
    const ascent=ctx.measureText(lines[0]).actualBoundingBoxAscent;
    const step=size*lineHeight;
    const rows=lines.map((text,i)=>({text,font:bold,baseline:i*step,isDate:false}));
    ctx.font=regular;
    const metrics=ctx.measureText(date);
    const dateBaseline=lines.length*step+extraDateGap;
    const height=ascent+dateBaseline+metrics.actualBoundingBoxDescent;
    if(metrics.width>textWidth || height>headerHeight-2*inset) continue;
    rows.push({text:date,font:regular,baseline:dateBaseline,isDate:true});
    const firstBaseline=(headerHeight-height)/2+ascent;
    for(const row of rows) row.baseline+=firstBaseline;
    return {rows,size};
  }
  throw Error("Der Text passt nicht über den Pinguin. Kürze den Titel oder entferne einen Umbruch.");
}

export function announcement(canvas,ci,event,{preview=false}={}){
  if(!preview && !event.titel) throw Error("Gib einen Titel ein.");
  const date=dateLabel(event.datum);
  if(!date || event.datum.startsWith("0000")) throw Error("Gib ein gültiges Datum ein.");
  canvas.width=1080;
  canvas.height=1350;
  const ctx=canvas.getContext("2d");
  ctx.drawImage(background,0,0,1080,1350);
  for(const row of announcementBlock(ctx,event.titel,date,(event.scale??100)/100)){
    ctx.font=row.font;
    ctx.fillStyle=row.isDate?ci.colors.bauchweiss:ci.colors.schnabelgold;
    ctx.fillText(row.text,80,row.baseline);
  }
  ctx.font="400 "+32*4/3+"px Lexend";
  ctx.fillStyle="#E9964A";
  const longForm=event.typ==="Improlangform";
  if(longForm) ctx.fillText("Improvisierte",750,550);
  ctx.fillText(longForm?"Langform":event.typ,750,603);
  const filename=(event.datum.replaceAll("-","_")+"_"+event.titel)
    .replace(/[^\p{L}\p{N}_-]/gu,"_").replace(/_+$/,"")+".png";
  return {canvas,filename,t:{name:date}};
}

// PNG-pHYs für 300 dpi (11811 Pixel je Meter, inklusive Länge und CRC).
export async function printResolution(blob){
  const density=new Uint8Array([0,0,0,9,112,72,89,115,0,0,46,35,0,0,46,35,1,120,165,63,118]);
  const data=new DataView(await blob.arrayBuffer());
  let offset=8;
  while(offset+12<=data.byteLength){
    const type=data.getUint32(offset+4);
    if(type===0x70485973 || type===0x49444154){ // pHYs ersetzen oder vor IDAT einfügen
      const end=type===0x70485973 ? offset+12+data.getUint32(offset) : offset;
      return new Blob([blob.slice(0,offset),density,blob.slice(end)],{type:"image/png"});
    }
    offset+=12+data.getUint32(offset);
  }
  throw Error("PNG konnte nicht gelesen werden.");
}
