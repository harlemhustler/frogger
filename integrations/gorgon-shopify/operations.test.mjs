import {createRequire} from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
const require=createRequire(import.meta.url),{chromium}=require('playwright');
const dir=path.dirname(fileURLToPath(import.meta.url));
const captures=path.resolve(dir,'../../verification/operations-20261230');fs.mkdirSync(captures,{recursive:true});
const markup=fs.readFileSync(path.join(dir,'gorgon-frogger-demo.liquid'),'utf8').replace(/{% for step in \(1\.\.4\) %}[\s\S]*?{% endfor %}/,Array.from({length:4},(_,i)=>`<button data-frogger-step="${i}">${i+1}. Operation</button>`).join(''));
const browser=await chromium.launch({channel:'msedge',headless:true});
try{
 for(const width of [320,390,820,1440]){
  const page=await browser.newPage({viewport:{width,height:1000}}),errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.route('https://example.org/',r=>r.fulfill({body:'<html><body></body></html>',contentType:'text/html'}));await page.goto('https://example.org/');
  await page.setContent('<div data-scene="frogger">'+markup+'</div>');
  const host=path.resolve(dir,'../../../Gorgon PROJECT/.worktrees/digipro-store-20261228/assets');for(const name of ['gorgon.css','gorgon-bot-panels.css'])await page.addStyleTag({path:path.join(host,name)});
  await page.addScriptTag({path:path.join(dir,'gorgon-frogger-drive.js')});
  const engine=await page.evaluate(async()=>{
   const api=window.GorgonFroggerDrive,canvas=document.createElement('canvas');canvas.width=2;canvas.height=1;const ctx=canvas.getContext('2d');ctx.fillStyle='rgba(80,90,100,1)';ctx.fillRect(0,0,1,1);
   const png=await new Promise(resolve=>canvas.toBlob(resolve));const file=new File([png],'Art Navy_Blue.png',{type:'image/png'});file.froggerSource={id:'original-art',parent:'source'};
   window.fixtureFiles=[file,new File(['document-bytes'],'Notes Red.txt',{type:'text/plain'}),new File(['extensionless'],'README')];
   const variants=await api.variants([file],['Red','Navy Blue'],true);const pixels=[];
   for(const output of variants.outputFiles){const image=await createImageBitmap(new Blob([Uint8Array.from(atob(output.data),c=>c.charCodeAt(0))],{type:'image/png'}));ctx.clearRect(0,0,2,1);ctx.drawImage(image,0,0);pixels.push([...ctx.getImageData(0,0,2,1).data]);image.close();}
   const copies=await api.duplicate(window.fixtureFiles,[],true),filtered=await api.duplicate(window.fixtureFiles,['navy blue'],false),originals=await api.duplicate(window.fixtureFiles,['navy blue'],false,true);
   let noMatch=false;try{await api.duplicate(window.fixtureFiles,['not here']);}catch{noMatch=true;}
   window.saves=[];window.failCopies=true;window.nextDestination=0;window.nextFolders=[{drive:true,id:'duplicates',name:'Duplicate Output'},{drive:true,id:'originals',name:'Original Output'},{drive:true,id:'next',name:'Next Output'}];
   api.chooseSource=async()=>({provider:'drive'});api.chooseFolder=async kind=>kind==='source'?{drive:true,id:'source',name:'Source',path:'My Drive / Source'}:window.nextFolders[window.nextDestination++];api.chooseDestination=async()=>({provider:'drive'});api.readSource=async()=>window.fixtureFiles;
   api.save=async(result,destination,progress)=>{window.saves.push({id:destination.id,names:result.outputFiles.map(f=>f.path),sources:result.outputFiles.map(f=>f.source?.id||null),job:result.jobId});if(destination.id==='duplicates'&&window.failCopies)throw Error('Fixture duplicate save failed');result.driveReceipts||={};for(const f of result.outputFiles)result.driveReceipts[destination.id+'/'+f.path]={saved:true,id:destination.id+'-'+f.path,parent:destination.id};progress(result.outputFiles.length,result.outputFiles.length);};
   return {palette:Object.keys(api.palette),pixels,variants:variants.outputFiles.map(o=>o.path),archive:variants.archive,copies:copies.outputFiles.map(o=>({path:o.path,data:o.data,source:o.source})),filtered:filtered.outputFiles.map(o=>o.path),originals:originals.outputFiles.map(o=>o.source),noMatch};
  });
  assert.equal(engine.palette.length,16);assert.deepEqual(engine.pixels,[[255,0,0,255,0,0,0,0],[0,0,128,255,0,0,0,0]],'Actual variant PNG pixels and transparency');assert.equal(Buffer.from(engine.archive,'base64').readUInt32LE(),0x04034b50);assert.equal(engine.copies.length,3);assert.equal(Buffer.from(engine.copies[1].data,'base64').toString(),'document-bytes');assert.equal(engine.copies[0].source,undefined,'Duplicates must not carry move identity');assert.equal(engine.originals[0].id,'original-art');assert.equal(engine.filtered.length,1);assert.equal(engine.noMatch,true);
  await page.addScriptTag({path:path.join(dir,'gorgon-frogger.js')});
  assert.equal(await page.locator('[data-frogger-color]:checked').count(),16);
  await page.locator('[data-frogger-operation]').selectOption('variants');assert.equal(await page.locator('[data-frogger-swatch]').count(),155);if(!await page.locator('[data-frogger-sort-color]').evaluate(e=>e.open))await page.locator('[data-frogger-sort-color] summary').click();await page.screenshot({path:path.join(captures,'variants-'+width+'.png'),fullPage:true});
  await page.locator('[data-frogger-operation]').selectOption('duplicate');await page.locator('[data-frogger-enable-color]').uncheck();await page.locator('[data-frogger-enable-custom]').check();await page.locator('[data-frogger-sort-custom] summary').click();await page.locator('[data-frogger-custom-keywords]').fill('navy blue');await page.locator('[data-frogger-add-keyword]').click();await page.locator('[data-frogger-custom-keywords]').fill('No BG');await page.locator('[data-frogger-add-keyword]').click();assert.equal(await page.locator('[data-frogger-keyword-list] li').count(),2,'Duplicate matching supports No BG as a keyword');
  await page.locator('[data-frogger-folder=source]').click();await page.waitForFunction(()=>document.querySelector('[data-frogger-view=source]').textContent==='Source');
  await page.locator('[data-frogger-folder=destination]').click();await page.locator('[data-frogger-folder=originals]').click();
  await page.locator('[data-frogger-chain]').click();assert.equal(await page.locator('[data-frogger-input-branch]').isVisible(),true);assert.equal(await page.locator('[data-frogger-input-branch]').inputValue(),'');
  await page.locator('[data-frogger-operation]').selectOption('duplicate');await page.locator('[data-frogger-folder=destination]').click();assert.equal(await page.locator('[data-frogger-run]').isDisabled(),true,'Branch must be chosen');
  const branch=width<800?'duplicates':'originals';await page.locator('[data-frogger-input-branch]').selectOption(branch);await page.locator('[data-frogger-run]').click();await page.getByText('Fixture duplicate save failed',{exact:true}).waitFor();assert.deepEqual(await page.evaluate(()=>window.saves.map(s=>s.id)),['duplicates'],'No originals move after duplicate failure');
  await page.evaluate(()=>window.failCopies=false);await page.locator('[data-frogger-run]').click();await page.getByText('Completed 2 operations.',{exact:true}).waitFor();await page.getByRole('button',{name:'Done',exact:true}).click();const saved=await page.evaluate(()=>window.saves);assert.deepEqual(saved.map(s=>s.id),['duplicates','duplicates','originals','next']);assert.equal(saved[0].job,saved[1].job,'Retry reuses copy receipts/job');assert.equal(saved[3].names.length,1,'Chain uses selected output only');assert.ok(saved[3].names[0].startsWith('Duplicates/'));assert.deepEqual(saved[3].sources,[null]);assert.equal(saved[2].sources[0],'original-art');
  await page.locator('[data-frogger-view=source]').click();assert.equal(await page.locator('[data-frogger-folder-title]').innerText(),branch==='originals'?'Original Output':'Duplicate Output','Chosen branch feeds preview');
  await page.screenshot({path:path.join(captures,'branch-'+width+'.png'),fullPage:true});assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);assert.deepEqual(errors,[]);await page.close();console.log('PASS '+width+'px actual PNG recolor/alpha, shared16 defaults, arbitrary file copies, keyword match, safe save ordering/retry and '+branch+' chain');
 }
}finally{await browser.close();}
