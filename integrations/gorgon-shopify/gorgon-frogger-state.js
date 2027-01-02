(() => {
 const db=()=>new Promise((resolve,reject)=>{const r=indexedDB.open('gorgon-frogger-chains-v1',1);r.onupgradeneeded=()=>r.result.createObjectStore('chains');r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);});
 function pack(value,seen=new WeakMap()){
  if(value===null||typeof value!=='object')return value;
  if(value instanceof File)return {__froggerFile:true,blob:value,name:value.name,type:value.type,lastModified:value.lastModified,relative:value.froggerRelativePath,source:value.froggerSource};
  if(value instanceof Blob||value instanceof Set)return value;
  if(value instanceof WeakMap||value instanceof WeakSet)return undefined;
  if(value.kind==='directory'&&typeof value.getDirectoryHandle==='function')return value;
  if(seen.has(value))return seen.get(value);const out=Array.isArray(value)?[]:{};seen.set(value,out);
  for(const [key,item]of Object.entries(value)){if(['entries','previewUrl','token','accessToken','authorization'].includes(key)||typeof item==='function')continue;out[key]=pack(item,seen);}return out;
 }
 function unpack(value,seen=new WeakMap()){
  if(value===null||typeof value!=='object')return value;if(value.__froggerFile){const file=new File([value.blob],value.name,{type:value.type,lastModified:value.lastModified});if(value.relative)file.froggerRelativePath=value.relative;if(value.source)file.froggerSource=value.source;return file;}
  if(value instanceof Blob||value instanceof Set||value.kind==='directory')return value;if(seen.has(value))return seen.get(value);const out=Array.isArray(value)?[]:{};seen.set(value,out);for(const [key,item]of Object.entries(value))out[key]=unpack(item,seen);return out;
 }
 window.GorgonFroggerState={async save(scope,value){if(!/^[a-f0-9]{64}$/.test(scope))return;const database=await db();try{await new Promise((resolve,reject)=>{const tx=database.transaction('chains','readwrite');tx.objectStore('chains').put(pack(value),scope);tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error);});}finally{database.close();}},async load(scope){if(!/^[a-f0-9]{64}$/.test(scope))return null;const database=await db();try{return await new Promise((resolve,reject)=>{const request=database.transaction('chains').objectStore('chains').get(scope);request.onsuccess=()=>resolve(request.result?unpack(request.result):null);request.onerror=()=>reject(request.error);});}finally{database.close();}}};
})();
