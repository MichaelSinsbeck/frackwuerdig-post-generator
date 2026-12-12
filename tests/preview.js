import {testEffects} from "./effects.js";
import {layout} from "../packages/layout-engine/layout.js";
const output=document.querySelector("pre");
const frame=document.querySelector("iframe");
const wait=async condition=>{
  for(let i=0;i<200;i++){
    if(condition()) return;
    await new Promise(resolve=>setTimeout(resolve,30));
  }
  throw Error("Zeitüberschreitung");
};
let count=0;
function assert(ok,msg) {
  if(!ok) throw Error(msg);
  count++;
}
const read=async path=>(await fetch(path)).json();
async function test(){
  const ci=await read("../public/data/ci.json");
  for(const top of [false,true]){
    const id=top?"foto-oben-randlos":"fotopost-randlos";
    const template=await read("../public/templates/"+id+".v1.json");
    for(const [naturalWidth,naturalHeight] of [[900,1200],[1600,900],[1800,800]]){
      const foto={naturalWidth,naturalHeight},logo={naturalWidth:1080,naturalHeight:260};
      let crop;
      for(const mode of top?["off","on","backed"]:["off","on"]){
        const data={ueberschrift:"Test",foto:{},logo:mode!=="off",logoBackground:mode==="backed"};
        const scene=layout(template,data,{foto,logo},ci,()=>({width:50,actualBoundingBoxAscent:10,actualBoundingBoxDescent:5}));
        const photo=scene.commands.find(c=>c.image===foto);
        const y=top?(mode==="backed"?260:0):742.5;
        const src=photo.rect.slice(0,4);
        crop??=src.join();
        assert(photo.rect.slice(4).join()===[0,y,1080,607.5].join() && src.join()===crop &&
          Math.abs(src[2]/src[3]-16/9)<1e-8,id+" · Rahmen und Cover bei "+mode);
        const logoIndex=scene.commands.findIndex(c=>c.image===logo);
        assert(mode==="off"?logoIndex<0:logoIndex>=0 && (logoIndex>scene.commands.indexOf(photo))===(top && mode==="on"),id+" · Logoebene "+mode);
      }
    }
  }
  const t=await read("../public/templates/fotopost.v1.json");
  const content=(await read("fixtures/kurz.json")).content;
  const images={foto:{naturalWidth:1200,naturalHeight:900}};
  const run=()=>layout(t,content,images,ci,(_,s)=>({width:s.length*10,actualBoundingBoxAscent:10,actualBoundingBoxDescent:5}));
  const fails=message=>{
    let failed=false;
    try{run();}catch(e){failed=e.message.includes(message);}
    assert(failed,"Erwarteter Fehler: "+message);
  };
  const rect=()=>run().commands.at(-1).rect;
  for(const [w,h] of [[1200,900],[900,1200],[900,900],[4000,200],[120,120]]) {
    Object.assign(images.foto,{naturalWidth:w,naturalHeight:h});
    const [x,y,a,b,l,u,d,e]=rect();
    assert(!x&&!y&&Math.abs(a-w)<.001&&Math.abs(b-h)<.001&&Math.abs(d/e-w/h)<.001&&l>=63.99&&u>=674.99,"contain");
  }
  content.foto.crop={x:.25,y:.1,width:.5,height:.8};
  assert(rect()[0]===30 && rect()[2]===60,"Ausschnitt");
  content.foto.crop.width=2;
  fails("Bildausschnitt");
  delete content.foto.crop;
  const full=await read("../public/templates/vollbild.v1.json");
  const background=layout(full,content,images,ci,()=>({width:10,actualBoundingBoxAscent:10,actualBoundingBoxDescent:5}));
  const [photo,fill,text]=background.commands;
  assert(photo.rect.join()==="12,0,96,120,0,0,1080,1350","Vollbild mit mittigem Beschnitt");
  assert(fill.alpha===.85 && fill.fill===ci.colors.frackschwarz && text.text===content.ueberschrift,"Textkasten");
  const [logo,group,image]=t.root.children;
  images.tape={naturalWidth:652,naturalHeight:142};
  image.decoration="tape";
  const [base,strip]=run().commands.slice(-2).map(c=>c.rect.slice(4));
  const tapeWidth=Math.min(210,base[2]/2,base[3]/2),tapeHeight=tapeWidth*142/652;
  assert(Math.abs(strip[0]+tapeWidth/2-base[0]-base[2]/2)<.001 && Math.abs(strip[1]+tapeHeight/2-base[1])<.001 &&
    Math.abs(strip[2]-tapeWidth)<.001 && Math.abs(strip[3]-tapeHeight)<.001,"Tape mittig mit gleicher Skalierung wie an den Ecken");
  image.decoration="polaroid";
  const [border,framed]=run().commands.slice(-2);
  const [x,y,w,h]=framed.rect.slice(4);
  assert(border.fill===ci.colors.bauchweiss && border.rect.join()===[x-16,y-16,w+32,h+32].join(),"Polaroidrahmen");
  image.decoration="none";
  assert(!run().boxes.some(b=>b.id==="kopfzeile"||b.id==="kommentar"),"Optionale Knoten");
  image.height={fill:2};
  group.height={fill:1};
  group.margin={top:10,bottom:6,left:8};
  group.width={fixed:500};
  group.alignSelf="end";
  const box=id=>run().boxes.find(b=>b.id===id);
  assert(box("textblock").x===516&&box("textblock").y===74,"Position");
  assert(box("foto").h===2*box("textblock").h,"Gewichte");
  image.maxHeight=600;
  assert(box("foto").h===600&&box("textblock").h===570,"Größenlimits");
  t.root.children=[{id:"nested",type:"container",height:"fill",children:[group,image]}];
  assert(box("nested").h===1222,"Verschachtelung");
  group.mode="overlay";
  fails("Vertikaler");
  group.mode="vertical";
  group.children[0].color="unbekannt";
  fails("CI-Farbe");
  await wait(()=>frame.contentDocument?.querySelector("#layout option"));
  const doc=frame.contentDocument,$=id=>doc.getElementById(id);
  const ready=()=>wait(()=>!doc.querySelector("main").inert);
  await ready();
  const status=()=>doc.querySelector("p").textContent;
  const select=async(id,i)=>{
    $(id).selectedIndex=i;
    $(id).dispatchEvent(new Event("change"));
    await ready();
  };
  for(let f=0;f<3;f++){
    await select("fixture",f);
    for(let i=0;i<$("layout").options.length;i++){
      await select("layout",i);
      assert(!$("save").disabled,"Vorlage "+i+", Inhalt "+f+": "+status());
    }
  }
  await select("fixture",0);
  const backdrop=doc.querySelector("[name=logoBackground]");
  const sample=y=>$("post").getContext("2d").getImageData(5,y,1,1).data.join();
  for(const i of [4,5]){
    await select("layout",i);
    const top=sample(5), below=sample(260);
    assert(!backdrop.checked && !backdrop.parentElement.hidden && top!=="41,47,51,255","Transparentes Logo");
    backdrop.click();
    assert(sample(5)==="41,47,51,255" && sample(259)==="41,47,51,255" && sample(260)===below,"260 px Kopfzeile");
    doc.querySelector("[name=logo]").click();
    assert(backdrop.parentElement.hidden && sample(5)===top,"Kasten ohne Logo ausgeblendet");
    doc.querySelector("[name=logo]").click();
    backdrop.click();
    assert(sample(5)===top,"Foto wieder sichtbar");
  }
  await select("layout",0);
  assert(backdrop.parentElement.hidden,"Kein Schalter beim Fotopost");
  await select("fixture",0);
  const png=()=>$("post").toDataURL();
  const initial=png();
  $("actual").click();
  assert(Math.abs($("post").getBoundingClientRect().width*frame.contentWindow.devicePixelRatio-1080)<1 && png()===initial,"1:1-Vorschau");
  $("actual").click();
  for(const [key,style] of [["mount","tape"],["mount","none"],["edge","polaroid"],["edge","none"]]){
    $(key).value=style;
    $(key).dispatchEvent(new Event("input",{bubbles:true}));
    assert(!$("save").disabled && (png()===initial)===(style==="none"),"Fotodekoration "+style);
  }
  $("debug").click();
  assert(!$("guides").hidden&&initial===png(),"Hilfslinien im Export");
  $("debug").click();
  doc.querySelector("[name=logo]").click();
  assert(initial!==png(),"Logo umschalten");
  const short=png();
  $("adjust").click();
  const selection=$("selection");
  // Synthetische Pointer haben keine aktive Browser-Capture.
  selection.setPointerCapture=()=>{};
  function drag(x,y,dx,dy) {
    const rect=selection.getBoundingClientRect();
    for(const type of ["pointerdown","pointermove","pointerup"]) {
      selection.dispatchEvent(new PointerEvent(type,{
        clientX:rect.left+(x+(type==="pointerdown"?0:dx))*rect.width,
        clientY:rect.top+(y+(type==="pointerdown"?0:dy))*rect.height
      }));
    }
  }
  function checkCrop(expected,label) {
    const actual=["cx","cy","cw","ch"].map(id=>Number($(id).value));
    assert(actual.every((v,i)=>Math.abs(v-expected[i])<6),label+" "+actual);
  }
  drag(0,.5,.1,.1);
  checkCrop([100,0,900,1000],"Linke Kante");
  drag(1,.5,-.1,.1);
  checkCrop([100,0,800,1000],"Rechte Kante");
  drag(.5,0,.1,.1);
  checkCrop([100,100,800,900],"Obere Kante");
  drag(.5,1,.1,-.1);
  checkCrop([100,100,800,800],"Untere Kante");
  drag(.5,.5,.05,.05);
  checkCrop([150,150,800,800],"Verschieben");
  drag(.15,.15,.1,.1);
  checkCrop([250,250,700,700],"Ecke");
  $("whole").click();
  $("ratio").value="1:1";
  $("ratio").dispatchEvent(new Event("change"));
  drag(.5,0,.1,.2);
  checkCrop([200,200,600,800],"Obere Kante bei 1:1");
  drag(.8,.6,-.15,.1);
  checkCrop([200,300,450,600],"Rechte Kante bei 1:1");
  delete selection.setPointerCapture;
  $("apply").click();
  await wait(()=>short!==png());
  $("reset").click();
  await ready();
  assert(png()===initial,"Zurücksetzen");
  const input=doc.querySelector("[name=ueberschrift]");
  input.value="W".repeat(90);
  input.dispatchEvent(new Event("input",{bubbles:true}));
  assert($("save").disabled,"Überlauf");
  $("reset").click();
  await ready();
  const upload=new DataTransfer();
  upload.items.add(new File([await new Promise(r=>$("post").toBlob(r))],"post.png",{type:"image/png"}));
  $("photo").files=upload.files;
  $("photo").dispatchEvent(new Event("change"));
  await ready();
  assert($("crop").open,"Ausschnitt nach Upload");
  $("apply").click();
  await wait(()=>png()!==initial);
  assert(!$("save").disabled && $("post").width===1080 && $("post").height===1350,"PNG");
  const custom=await read("../public/templates/textpost.v1.json");
  custom.id="neu";
  custom.background.color="rostrot";
  const data=new DataTransfer();
  data.items.add(new File([JSON.stringify(custom)],"neu.json",{type:"application/json"}));
  $("recipe").files=data.files;
  $("recipe").dispatchEvent(new Event("change"));
  await ready();
  const pixel=$("post").getContext("2d").getImageData(0,0,1,1).data;
  assert(!$("save").disabled && pixel.join()==="229,92,42,255","Eigene JSON-Vorlage");
  assert(await testEffects()===270,"Alle Kombinationen der Fotogestaltung");
  output.textContent="OK · "+count+" Prüfungen";
}
test().catch(e=>{output.textContent="Fehler: "+e.message+" "+e.stack;});
