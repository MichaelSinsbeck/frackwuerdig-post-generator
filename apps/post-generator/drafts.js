let db;
function open(){
  return db ??= new Promise((resolve,reject)=>{
    const req=indexedDB.open("frackwuerdig-posts",1);
    req.onupgradeneeded=()=>req.result.createObjectStore("drafts",{keyPath:"id",autoIncrement:true});
    req.onsuccess=()=>resolve(req.result);
    req.onerror=()=>reject(req.error);
  });
}
export async function store(action,value){
  const database=await open();
  return new Promise((resolve,reject)=>{
    const tx=database.transaction("drafts",action==="getAll"?"readonly":"readwrite");
    const table=tx.objectStore("drafts");
    const request=action==="getAll"?table.getAll():table[action](value);
    tx.oncomplete=()=>resolve(request.result);
    tx.onabort=()=>reject(tx.error);
  });
}
