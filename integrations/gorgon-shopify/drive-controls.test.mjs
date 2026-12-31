import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {webcrypto} from 'node:crypto';
class Element {
  constructor(tag) { this.style={}; this.tag=tag; this.children=[]; this.handlers={}; this.open=false; }
  setAttribute() {}
  append(...items) { this.children.push(...items); }
  addEventListener(name,fn) { this.handlers[name]=fn; }
  showModal() { this.open=true; }
  close() { this.open=false; this.handlers.close?.(); }
  remove() {}
  replaceChildren(...items) { this.children=items; }
}
const document={head:new Element('head'),body:new Element('body'),createElement:tag=>new Element(tag)};
let client, uploaded=0, calls=[], lost=true, storedId, ids=0;
const fetch=async (url,options={})=>{
  calls.push({url,options});
  const u=new URL(url);
  if(u.pathname==='/api/auth/challenge') {
    assert.equal(options.method,'POST');
    return Response.json({clientId:'public-test-client'});
  }
  assert.equal(new Headers(options.headers).get('Authorization'),'Bearer test-access');
  if(u.pathname==='/drive/v3/files/root') return Response.json({id:'destination',name:'Color Variants',mimeType:'application/vnd.google-apps.folder',capabilities:{canAddChildren:true}});
  if(u.pathname==='/drive/v3/files/destination') return Response.json({id:'destination',capabilities:{canAddChildren:true}});
  if(u.pathname.endsWith('/generateIds')) return Response.json({ids:['new-'+(++ids)]});
  if(u.pathname==='/drive/v3/files'&&options.method==='POST') return Response.json({id:'color-folder'});
  if(u.pathname==='/drive/v3/files') return Response.json({files:[]});
  if(u.pathname.startsWith('/upload/')) {
    uploaded++;
    const text=await options.body.text();
    assert.match(text,/\r\nContent-Type: application\/json/);
    const metadata=JSON.parse(text.split('\r\n\r\n')[1].split('\r\n--')[0]);
    storedId=metadata.id;
    if(lost){lost=false;throw Error('Simulated response loss');}
    return Response.json({...metadata});
  }
  if(u.pathname.endsWith('/'+storedId)) return Response.json({id:storedId,parents:['color-folder'],appProperties:{froggerJob:'job'}});
  return Response.json({error:{message:'not found'}},{status:404});
};
const window={google:{accounts:{oauth2:{
  initTokenClient(config){client=config;return config;},
  hasGrantedAllScopes(){return true;}
}}}};
const context={window,document,fetch,Headers,Response,Blob,File,URL,URLSearchParams,crypto:webcrypto,Date,atob,btoa,TextEncoder};
vm.runInNewContext(fs.readFileSync(new URL('./gorgon-frogger-drive.js',import.meta.url),'utf8'),context);
const drive=window.GorgonFroggerDrive;
const provider=drive.chooseDestination();
await new Promise(resolve=>setImmediate(resolve));
client.requestAccessToken=()=>client.callback({access_token:'test-access',expires_in:3600});
const providerDialog=document.body.children.at(-1);
assert.equal(providerDialog.children[1].textContent,'Google Drive');
assert.equal(providerDialog.children[1].disabled,false);
await providerDialog.children[1].handlers.click();
assert.equal((await provider).provider,'drive','Google Drive tap launches authorization directly');
const chosen=drive.chooseFolder();
await new Promise(resolve=>setImmediate(resolve));
const dialog=document.body.children.at(-1);
const actions=dialog.children[6];
assert.equal(actions.children[0].disabled,false,'Empty Drive folder can be selected');
await actions.children[0].handlers.click();
const folder=await chosen;
assert.equal(folder.id,'destination');
const result={jobId:'job',outputFiles:[{path:'Soft Olive/Art Soft_Olive.png',data:btoa('image')}]};
await assert.rejects(drive.save(result,folder,()=>{}),/response loss/);
await drive.save(result,folder,()=>{});
assert.equal(uploaded,1,'Retry reuses known file ID instead of uploading a duplicate');
assert.equal(ids,1);
assert.ok(calls.every(call=>!JSON.stringify(call.options.body||'').includes('test-access')));
console.log('PASS empty-folder selection, direct Drive upload, multipart bytes, response-loss retry without duplicates.');

const destinationChoice=drive.chooseDestination();
const destinationDialog=document.body.children.at(-1);
assert.deepEqual(destinationDialog.children.filter(item=>item.tag==='button').map(item=>item.textContent),['Device','Google Drive','Cancel']);
await destinationDialog.children[0].handlers.click();
assert.equal(destinationDialog.open,false,'Device selection completes immediately without another confirmation');
const exportTarget=await destinationChoice;assert.equal(exportTarget.export,true);assert.equal(exportTarget.handle,undefined,'Export target must not claim a filesystem handle');assert.match(exportTarget.path,/during execution/);
let earlyPickerCalls=0;window.showDirectoryPicker=async()=>{earlyPickerCalls++;throw Error('Picker must wait for execution');};
const nativeDestination=drive.chooseDestination();
await document.body.children.at(-1).children[0].handlers.click();
assert.equal((await nativeDestination).export,true);assert.equal(earlyPickerCalls,0,'Desktop Device setup defers the writable picker until this link executes');
delete window.showDirectoryPicker;
assert.equal(dialog.children.some(item=>item.textContent==='Up'),false);
console.log('PASS exact Device / Google Drive / Cancel destination options.');

assert.equal(fs.readFileSync(new URL('./gorgon-frogger-drive.js',import.meta.url),'utf8').includes('Use this folder'),false);

assert.equal(fs.readFileSync(new URL('./gorgon-frogger-drive.js',import.meta.url),'utf8').includes('Connect Google Drive'),false);

const browsing = drive.chooseFolder();
await new Promise(resolve=>setImmediate(resolve));
const browser = document.body.children.at(-1);
const nav = browser.children[1];
assert.deepEqual(nav.children.filter(item=>item.tag==='button').map(item=>item.textContent), ['My Drive','Browse all','Recents','Shared with me','Starred','Switch account','Up','Refresh','New Folder']);
await nav.children[1].handlers.click();
assert.equal(browser.children[6].children[0].disabled,true,'Collection is not itself a destination');
let params = new URL(calls.at(-1).url).searchParams;
assert.ok(!params.get('q').includes('in parents'),'Browse all is not limited to My Drive children');
await nav.children[2].handlers.click();
assert.equal(new URL(calls.at(-1).url).searchParams.get('orderBy'),'viewedByMeTime desc');
await nav.children[3].handlers.click();
assert.match(new URL(calls.at(-1).url).searchParams.get('q'),/sharedWithMe = true/);
await nav.children[4].handlers.click();
assert.match(new URL(calls.at(-1).url).searchParams.get('q'),/starred = true/);
browser.children[2].children[0].value = "Levi's art";
await browser.children[2].handlers.submit({preventDefault(){}});
await new Promise(resolve=>setImmediate(resolve));
assert.ok(new URL(calls.at(-1).url).searchParams.get('q').includes("name contains 'Levi\\'s art'"));
await nav.children[0].handlers.click();
assert.equal(browser.children[6].children[0].disabled,false,'Return to My Drive restores selectable folder');
browser.close();
await browsing;
console.log('PASS all-folder browse, recents, shared, starred, escaped global search, and navigation back to My Drive.');

let deviceTap=false;
const sourceChoice=drive.chooseSource(()=>{deviceTap=true});
const sourceDialog=document.body.children.at(-1);
assert.deepEqual(sourceDialog.children.filter(item=>item.tag==='button').map(item=>item.textContent),['Device','ZIP file','Google Drive','Cancel']);
const deviceClick=sourceDialog.children[0].handlers.click();
assert.equal(deviceTap,true,'Source Device opens native picker synchronously within its button tap');
await deviceClick;
assert.equal((await sourceChoice).provider,'device');
const driveSourceChoice=drive.chooseSource(()=>{});
await new Promise(resolve=>setImmediate(resolve));
await document.body.children.at(-1).children.find(item=>item.textContent==='Google Drive').handlers.click();
assert.equal((await driveSourceChoice).provider,'drive');
console.log('PASS shared source provider menu and direct Drive authorization.');

const localResult=await drive.sort([
 new File(['original'],'Bear Navy_Blue.png'),new File(['olive'],'Bear Soft_Olive.png'),
 new File(['moss'],'Bear Moss_green.png'),new File(['other'],'Other.png'),new File(['skip'],'Bear_nobg.png')
],['Blue','Navy Blue','Soft Olive','Deep Moss Green'],true);
assert.deepEqual(Array.from(localResult.outputFiles,f=>f.path),['Navy Blue/Bear Navy_Blue.png','Soft Olive/Bear Soft_Olive.png','Deep Moss Green/Bear Moss_green.png','Unsorted/Other.png']);
assert.equal(atob(localResult.outputFiles[0].data),'original');
assert.equal(localResult.unsorted,1);
fs.mkdirSync(new URL('../../verification/drive-2026-12-03/',import.meta.url),{recursive:true});
fs.writeFileSync(new URL('../../verification/drive-2026-12-03/local-sort-test.zip',import.meta.url),Buffer.from(localResult.archive,'base64'));
console.log('PASS local sort phrase matching, underscores, alias, originals, nobg skipping and ZIP generation.');

const customResult=await drive.sort([new File(['data'],'Design Front_View.png'),new File(['other'],'Design Rear.png')],['Front View']);
assert.equal(customResult.outputFiles[0].path,'Front View/Design Front_View.png');
assert.equal(customResult.outputFiles[1].path,'Unsorted/Design Rear.png');
console.log('PASS custom phrases with underscores and unmatched files.');

const deviceEvents=[];
function outputFolder(name){return {name,kind:'directory',async getFileHandle(filename,options){
 if(!options?.create){const error=Error('not found');error.name='NotFoundError';throw error;}
 return {async createWritable(){return {async write(bytes){deviceEvents.push('write:'+name+'/'+filename);assert.ok(bytes.length)},async close(){},async abort(){}}}};
}};}
const existingNavy=outputFolder('Navy_Blue');
const deviceHandle={async *values(){yield existingNavy},async getDirectoryHandle(name){deviceEvents.push('create:'+name);return outputFolder(name)}};
await drive.saveDevice({outputFiles:[{path:'Baby Blue/First.png',data:btoa('first')},{path:'Navy Blue/Second.png',data:btoa('second')}]},{handle:deviceHandle});
assert.deepEqual(deviceEvents,['write:Navy_Blue/Second.png','create:Baby Blue','write:Baby Blue/First.png']);
console.log('PASS native Device existing-folder-first ordering and missing folder creation.');
const combined=await drive.sort([new File(['color'],'Design Navy_Blue.png'),new File(['custom'],'Design Front_View.png')],['Navy Blue','Front View']);
assert.deepEqual(Array.from(combined.outputFiles,f=>f.path),['Navy Blue/Design Navy_Blue.png','Front View/Design Front_View.png']);
console.log('PASS combined Color and Custom matching in one operation.');

let nativeMode, nativeReads=0, nativeWrites=0;
window.FroggerNative={
 async chooseDirectory(params){nativeMode=params.mode;return {id:'native-grant',name:'Selected Device Folder'}},
 async readFiles(params){assert.equal(params.directoryId,'native-grant');nativeReads++;return {files:[{name:'Design Soft_Olive.png',data:btoa('device-original')}]};},
 async writeFiles(params){assert.equal(params.directoryId,'native-grant');assert.equal(params.files[0].path,'Soft Olive/Design Soft_Olive.png');assert.equal(atob(params.files[0].data),'device-original');nativeWrites++;return {saved:1,errors:[]};}
};
const nativeSelection=drive.chooseDestination();
await document.body.children.at(-1).children[0].handlers.click();
const nativeFolder=await nativeSelection;
assert.equal(nativeFolder.native,true);assert.equal(nativeMode,'destination');
const nativeSource=drive.chooseSource(()=>{throw Error('Native source must not open a browser upload picker')});
await document.body.children.at(-1).children[0].handlers.click();
assert.equal((await nativeSource).id,'native-grant');assert.equal(nativeMode,'source');
const nativeFiles=await drive.readFolder(nativeFolder);
await drive.saveDevice(await drive.sort(nativeFiles,['Soft Olive']),nativeFolder,()=>{});
assert.equal(nativeReads,1);assert.equal(nativeWrites,1);
console.log('PASS native folder selection before sort, retained grant, chain read and exact-byte native save.');

// Real Drive saver must copy even if identical bytes already exist, never move a duplicate.
delete window.FroggerNative;
const copyEvents=[],copyItems=new Map();
context.fetch=async(url,options={})=>{
 const u=new URL(url),id=decodeURIComponent(u.pathname.split('/').at(-1)),q=u.searchParams.get('q')||'';
 if(id==='destination')return Response.json({id,capabilities:{canAddChildren:true}});
 if(id==='generateIds')return Response.json({ids:['copy-generated']});
 if(id==='files'&&!u.pathname.startsWith('/upload/')){
  if(q.includes("mimeType = 'application/vnd.google-apps.folder'"))return Response.json({files:[{id:'duplicates-folder',name:'Duplicates'}]});
  if(q.includes("name = 'README'"))return Response.json({files:[{id:'existing',name:'README',sha256Checksum:'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855'}]});
  return Response.json({files:[]});
 }
 if(u.pathname.startsWith('/upload/')){const text=await options.body.text(),metadata=JSON.parse(text.split('\r\n\r\n')[1].split('\r\n--')[0]);copyEvents.push({kind:'upload',metadata});copyItems.set(metadata.id,metadata);return Response.json(metadata);}
 if(options.method==='PATCH'){copyEvents.push({kind:'move'});throw Error('Duplicates may not move sources');}
 return copyItems.has(id)?Response.json(copyItems.get(id)):Response.json({error:{message:'not found'}},{status:404});
};
const emptyFile=new File([],'README');emptyFile.froggerSource={id:'source-identity',parent:'source'};
const duplicateResult=await drive.duplicate([emptyFile]);
await drive.save(duplicateResult,{drive:true,id:'destination'},()=>{});
await drive.save(duplicateResult,{drive:true,id:'destination'},()=>{});
assert.equal(copyEvents.length,1,'Retry must reuse saved copy receipt');assert.equal(copyEvents[0].kind,'upload');assert.equal(copyEvents[0].metadata.name,'README_2','Extensionless collision handled without overwrite');assert.equal(duplicateResult.outputFiles[0].source,undefined);assert.equal(duplicateResult.driveReceipts['destination/Duplicates/README'].parent,'duplicates-folder');
const directWrites=[];
const duplicateFolder={name:'Duplicates',kind:'directory',async getFileHandle(name,options){if(!options?.create){if(name==='README')return {getFile:async()=>new File([],'README')};const e=Error('Missing');e.name='NotFoundError';throw e;}return {createWritable:async()=>({write:async bytes=>directWrites.push({name,size:bytes.length}),close:async()=>{},abort:async()=>{}})};}};
const duplicateDevice={handle:{async *values(){yield duplicateFolder}}};await drive.saveDevice(duplicateResult,duplicateDevice);await drive.saveDevice(duplicateResult,duplicateDevice);assert.deepEqual(directWrites,[{name:'README_2',size:0}]);
console.log('PASS real Drive and device Duplicate force-copy, extensionless collision safety and retry receipts; source identity never moves.');
