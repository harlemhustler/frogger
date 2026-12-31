import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
const require=createRequire(import.meta.url);
const {chromium}=require('playwright');
const __dirname=path.dirname(fileURLToPath(import.meta.url));
const fs=require('fs'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../..');
const dir=root+'/integrations/gorgon-shopify/';
const captures=root+'/verification/folder-previews-20261230';fs.mkdirSync(captures,{recursive:true});
let markup=fs.readFileSync(dir+'gorgon-frogger-demo.liquid','utf8');
markup=markup.replace(/{% for step in \(1\.\.4\) %}[\s\S]*?{% endfor %}/,Array.from({length:4},(_,i)=>`<button data-frogger-step="${i}">${i+1}. Operation</button>`).join(''));
(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true});
 for(const width of [1440,768,390,320]){
  const page=await browser.newPage({viewport:{width,height:1000}});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.route('https://example.org/',route=>route.fulfill({contentType:'text/html',body:'<html><body></body></html>'}));
  await page.goto('https://example.org/');
  await page.setContent('<html><body><div data-scene="frogger">'+markup+'</div></body></html>');
  await page.evaluate(()=>{
   const folder='application/vnd.google-apps.folder';
   window.events=[];
   window.items=[
    {id:'root',name:'My Drive',mimeType:folder,parents:[],capabilities:{canAddChildren:true}},
    ...[['source','Source Artwork','root'],['dest','Color Output','root'],['next','Custom Output','root'],['navy','Navy_Blue','dest'],['red','Red','dest']].map(([id,name,parent])=>({id,name,mimeType:folder,parents:[parent],capabilities:{canAddChildren:true}})),
    ...[['f1','Bear Navy_Blue.png'],['f2','Bear Baby_Blue.png'],['f3','Bear Red.png']].map(([id,name])=>({id,name,mimeType:'image/png',parents:['source']}))
   ];
   window.google={accounts:{oauth2:{hasGrantedAllScopes:()=>true,initTokenClient(config){config.requestAccessToken=()=>config.callback({access_token:'fixture',expires_in:3600});return config}}}};
   window.fetch=async(url,options={})=>{
    if(String(url).includes('challenge'))return Response.json({clientId:'fixture'});
    const u=new URL(url);const id=decodeURIComponent(u.pathname.split('/').at(-1));
    if(u.searchParams.get('alt')==='media')return new Response('exact-original-'+id,{headers:{'Content-Type':'image/png'}});
    if(id==='generateIds')return Response.json({ids:['generated-'+crypto.randomUUID()]});
    if(id==='files'){
     if(options.method==='POST'){
      const item={...JSON.parse(options.body),id:'new-'+crypto.randomUUID(),capabilities:{canAddChildren:true}};window.events.push('create:'+item.name);window.items.push(item);return Response.json(item);
     }
     const q=u.searchParams.get('q')||'';
     let values=window.items.filter(item=>item.id!=='root');
     const parent=q.match(/'([^']+)' in parents/);if(parent)values=values.filter(item=>item.parents.includes(parent[1]));
     if(q.includes("mimeType = 'application/vnd.google-apps.folder'"))values=values.filter(item=>item.mimeType===folder);
     if(q.includes("mimeType != 'application/vnd.google-apps.folder'"))values=values.filter(item=>item.mimeType!==folder);
     const name=q.match(/(?:^| and )name = '([^']+)'/);if(name)values=values.filter(item=>item.name===name[1]);
     return Response.json({files:values});
    }
    const item=window.items.find(item=>item.id===id);
    if(!item)return Response.json({error:{message:'not found'}},{status:404});
    if(options.method==='PATCH'){
     Object.assign(item,JSON.parse(options.body));item.parents=[u.searchParams.get('addParents')];window.events.push('move:'+item.id+':'+item.parents[0]);
    }
    return Response.json(item);
   };
  });
  const host=path.resolve(root,'../Gorgon PROJECT/.worktrees/frogger-drive-2026-12-03/assets');
  for(const css of ['gorgon.css','gorgon-bot-panels.css'])if(fs.existsSync(host+'/'+css))await page.addStyleTag({path:host+'/'+css});
  await page.addScriptTag({path:dir+'gorgon-frogger-drive.js'});
  await page.addScriptTag({path:dir+'gorgon-frogger.js'});
  const choose=async(key,folder)=>{
   await page.locator('[data-frogger-folder="'+key+'"]').click();
   await page.getByRole('button',{name:'Google Drive',exact:true}).click();
   await page.getByRole('button',{name:folder,exact:true}).click();
   await page.getByRole('button',{name:'Select Folder',exact:true}).click();
  };
  // Destination first reproduces the reported reverse-order flow.
  await choose('destination','Color Output');
  await choose('source','Source Artwork');
  await page.locator('[data-frogger-run]').waitFor();
  await page.waitForFunction(()=>!document.querySelector('[data-frogger-run]').disabled);
  assert.equal(await page.locator('[data-frogger-view="source"]').innerText(),'Source Artwork');
  assert.equal(await page.locator('[data-frogger-color-list] input').count(),155);
  await page.locator('[data-frogger-sort-color] summary').click();
  await page.locator('[data-frogger-new-color]').fill('Metallic Blue');
  await page.locator('[data-frogger-add-color]').click();
  assert.equal(await page.locator('[data-frogger-color-list] input').count(),156);
  await page.screenshot({path:captures+'/frogger-color-'+width+'.png',fullPage:true});
  // Prepare a real two-operation chain before running.
  await page.locator('[data-frogger-chain]').click();
  assert.match(await page.locator('[data-frogger-folder="source"]').innerText(),/Color Output.*previous destination/);
  assert.equal(await page.locator('[data-frogger-folder="source"]').isDisabled(),true);
  await page.locator('[data-frogger-sort-custom] summary').click();
  await page.locator('[data-frogger-enable-color]').uncheck();
  assert.equal(await page.locator('[data-frogger-enable-custom]').isChecked(),false,'Both criteria can be inactive');
  await page.locator('[data-frogger-custom-keywords]').fill('Bear');
  await page.locator('[data-frogger-add-keyword]').click();
  await page.locator('[data-frogger-custom-keywords]').fill('Other');
  await page.locator('[data-frogger-custom-keywords]').press('Enter');
  assert.equal(await page.locator('[data-frogger-keyword-list] li').count(),2);
  assert.equal(await page.locator('[data-frogger-custom-keywords]').inputValue(),'');
  await page.locator('[data-frogger-enable-custom]').check();
  await page.locator('[data-frogger-enable-color]').check();
  assert.match(await page.locator('[data-frogger-criteria-status]').innerText(),/16 colors · 2 keywords/);
  await page.locator('[data-frogger-enable-color]').uncheck();
  assert.match(await page.locator('[data-frogger-criteria-status]').innerText(),/0 colors · 2 keywords/);
  assert.equal(await page.locator('[data-frogger-run]').isDisabled(),true);
  await choose('destination','Custom Output');
  const over=await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth);
  if(over)throw Error('Page horizontal overflow at '+width);
  await page.screenshot({path:captures+'/frogger-dec4-'+width+'.png',fullPage:true});
  await page.locator('[data-frogger-run]').click();
  await page.waitForFunction(()=>document.querySelector('[data-frogger-folder-status]').textContent.includes('Completed 2 operations'),{timeout:10000});
  const result=await page.evaluate(()=>({events:window.events,files:window.items.filter(i=>i.id.startsWith('f')),folders:window.items.filter(i=>i.mimeType==='application/vnd.google-apps.folder')}));
  const firstCreate=result.events.findIndex(e=>e.startsWith('create:'));
  assert.ok(result.events.indexOf('move:f1:navy')<firstCreate,'Existing Navy folder receives original before any new folder');
  assert.ok(result.events.indexOf('move:f3:red')<firstCreate,'Existing Red folder receives original before any new folder');
  assert.ok(result.events.includes('create:Baby Blue'));
  const custom=result.folders.find(f=>f.name==='Bear'&&f.parents.includes('next'));
  assert.ok(custom,'Custom keyword creates destination folder');
  assert.ok(result.files.every(f=>f.parents.includes(custom.id)),'Chained Custom moves previous destination originals');
  assert.equal(result.folders.filter(f=>f.name==='Navy Blue').length,0,'Reuse existing Navy_Blue, not a duplicate');
  assert.deepEqual(errors,[]);
  console.log('PASS '+width+'px: destination-first source selection once, Color checkboxes/add, Custom multiline, locked chained source, real destinations, existing folders first, moves and Custom chain');
  // iPad/browser export must be a pending Files export, never a claimed writable handle.
  await page.evaluate(()=>{window.showDirectoryPicker=undefined;window.deviceChoice=window.GorgonFroggerDrive.chooseDestination();});
  await page.getByRole('button',{name:'Device',exact:true}).click();await page.getByRole('button',{name:'Confirm Device',exact:true}).click();
  const exportChoice=await page.evaluate(()=>window.deviceChoice);assert.equal(exportChoice.export,true);assert.equal(exportChoice.handle,undefined);assert.match(exportChoice.path,/during execution/);
  await page.close();
 }
 await browser.close();
})().catch(e=>{console.error(e);process.exit(1)});
