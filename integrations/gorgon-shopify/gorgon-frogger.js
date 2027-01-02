(() => {
  const defaultSortColors = ["Baby Blue", "Black", "Burnt Brown", "Burnt Orange", "Deep Moss Green", "Deep Purple", "Gold", "Grey", "Lavender", "Navy Blue", "Pink", "Red", "Soft Olive", "Teal", "White", "Yellow", "aliceblue", "antiquewhite", "aqua", "aquamarine", "azure", "beige", "bisque", "blanchedalmond", "blue", "blueviolet", "brown", "burlywood", "cadetblue", "chartreuse", "chocolate", "coral", "cornflowerblue", "cornsilk", "crimson", "cyan", "darkblue", "darkcyan", "darkgoldenrod", "darkgray", "darkgreen", "darkgrey", "darkkhaki", "darkmagenta", "darkolivegreen", "darkorange", "darkorchid", "darkred", "darksalmon", "darkseagreen", "darkslateblue", "darkslategray", "darkslategrey", "darkturquoise", "darkviolet", "deeppink", "deepskyblue", "dimgray", "dimgrey", "dodgerblue", "firebrick", "floralwhite", "forestgreen", "fuchsia", "gainsboro", "ghostwhite", "goldenrod", "gray", "green", "greenyellow", "honeydew", "hotpink", "indianred", "indigo", "ivory", "khaki", "lavenderblush", "lawngreen", "lemonchiffon", "lightblue", "lightcoral", "lightcyan", "lightgoldenrodyellow", "lightgray", "lightgreen", "lightgrey", "lightpink", "lightsalmon", "lightseagreen", "lightskyblue", "lightslategray", "lightslategrey", "lightsteelblue", "lightyellow", "lime", "limegreen", "linen", "magenta", "maroon", "mediumaquamarine", "mediumblue", "mediumorchid", "mediumpurple", "mediumseagreen", "mediumslateblue", "mediumspringgreen", "mediumturquoise", "mediumvioletred", "midnightblue", "mintcream", "mistyrose", "moccasin", "navajowhite", "navy", "oldlace", "olive", "olivedrab", "orange", "orangered", "orchid", "palegoldenrod", "palegreen", "paleturquoise", "palevioletred", "papayawhip", "peachpuff", "peru", "plum", "powderblue", "purple", "rebeccapurple", "rosybrown", "royalblue", "saddlebrown", "salmon", "sandybrown", "seagreen", "seashell", "sienna", "silver", "skyblue", "slateblue", "slategray", "slategrey", "snow", "springgreen", "steelblue", "tan", "thistle", "tomato", "turquoise", "violet", "wheat", "whitesmoke", "yellowgreen"];
  const defaultSelectedColors=defaultSortColors.slice(0,16);
  const labels={sort:'Sort',variants:'Variants',duplicate:'Duplicate',background:'Remove Background'};
  const normalize = value => value.trim().toLowerCase().replace(/[_-]+/g,' ').replace(/\s+/g,' ');
  const validName = name => name && name.length <= 80 && !/[\\/:*?"<>|\x00-\x1f]/.test(name) && !name.startsWith('.') && !['unsorted','no bg'].includes(normalize(name));
  const validKeyword=name=>!!name&&name.length<=80&&!/[\x00-\x1f]/.test(name);
  const parse = value => value.split(/[,\n]+/).map(s=>s.trim()).filter(Boolean);
  for (const scene of document.querySelectorAll('[data-scene="frogger"]')) {
    const panels = [...scene.querySelectorAll('.gorgon-frogger')];
    const newStep = () => ({operation:'sort', progress:0, phase:'Ready', variantInitialized:false, variantMode:'auto', variantBackground:'preserve', variantSourceColor:'#1E50A0', colorEnabled:true, customEnabled:false, colorOpen:false, customOpen:false, colors:[...defaultSortColors], selected:new Set(defaultSelectedColors), custom:[], swatches:{}, source:null, destination:null, originals:null, inputBranch:'', result:null, originalsResult:null, completed:false, preview:null, slide:0});
    const steps = [newStep()];
    let active=0, running=false, message='', sourceRevision=0;
    let savedScope='',saveTimer,restoring=false,pendingIdentity=null;
    function saveChain(){clearTimeout(saveTimer);if(!savedScope||restoring)return;saveTimer=setTimeout(()=>window.GorgonFroggerState?.save(savedScope,{steps,active,savedAt:Date.now()}).catch(()=>{message='This browser could not save the chain locally. Keep this tab open.';}),500);}
    async function restoreChain(identity){const scope=identity?.authenticated?identity.scope:'';if(scope===savedScope)return;if(running){pendingIdentity=identity;return;}const previous=savedScope;clearTimeout(saveTimer);savedScope=scope;if(!scope){if(previous&&!running){steps.splice(0,steps.length,newStep());active=0;message='';render();}return;}if(running)return;restoring=true;try{const snapshot=await window.GorgonFroggerState?.load(scope);if(savedScope!==scope)return;if(snapshot?.steps?.length&&snapshot.steps.length<=4){steps.splice(0,steps.length,...snapshot.steps);active=Math.min(snapshot.active||0,steps.length-1);for(const step of steps){step.selected=new Set(step.selected);for(const key of ['source','destination','originals'])if(step[key]){step[key].loading=false;step[key].entries=entriesFor(step[key].files||[]);}}if(steps.some(step=>['source','destination','originals'].some(key=>step[key]?.drive)))await window.GorgonFroggerDrive.prepareConnection?.();message='Restored your chain. Run Chain resumes unfinished operations.';}else if(previous){steps.splice(0,steps.length,newStep());active=0;message='';}}catch{}finally{restoring=false;render();}}
    window.addEventListener('gorgon-studio-account',event=>{void restoreChain(event.detail)});
    document.addEventListener('visibilitychange',()=>{if(document.hidden&&savedScope)window.GorgonFroggerState?.save(savedScope,{steps,active,savedAt:Date.now()}).catch(()=>{});});
    setTimeout(()=>{void restoreChain(window.GorgonStudioAccount)},0);

    const find=(panel, selector)=>panel.querySelector(selector);
    const sourceFor=index=>index ? (steps[index].inputBranch==='originals'?steps[index-1].originals:steps[index-1].destination) : steps[0].source;
    function invalidate(index){for(let i=index;i<steps.length;i++){steps[i].result=null;steps[i].originalsResult=null;steps[i].completed=false;steps[i].progress=0;steps[i].phase='Ready';for(const key of ['destination','originals'])if(steps[i][key]){release(steps[i][key]);steps[i][key].files=[];steps[i][key].entries=[];delete steps[i][key].exportFile;delete steps[i][key].exportFiles;delete steps[i][key].exportResult;delete steps[i][key].exportConfirmed;delete steps[i][key].exportJobId;}}}
    const colorsFor=step=>step.colors.filter(color=>step.selected.has(color));
    const criteria=step=>{
      const names=[...(step.colorEnabled?step.colors.filter(color=>step.selected.has(color)):[]),...(step.customEnabled?step.custom:[])];
      return [...new Map(names.map(name=>[normalize(name),name])).values()];
    };
    const selectionFor=step=>({...(['dark','light'].includes(step.variantMode)?{mode:'ink',polarity:step.variantMode}:{mode:step.variantMode}),background:step.variantMode==='color'?'preserve':step.variantBackground,...(step.variantMode==='color'?{sourceColor:step.variantSourceColor}:{})});
    const valid=step=>{if(step.operation==='background')return true;const names=step.operation==='variants'?colorsFor(step):criteria(step);return names.length>0&&names.every(step.operation==='duplicate'?validKeyword:validName)&&new Set(names.map(normalize)).size===names.length;};
    const realDestination=folder=>!!(folder?.drive&&folder.id||folder?.device&&(folder.export||folder.handle||folder.native&&folder.id));
    function runBlocker(){
      const source=steps[0].source;
      if(!source)return 'Choose a source folder or upload files.';
      if(source.loading)return 'Loading source files…';
      if(source.error)return source.error;
      if(!source.files?.length)return 'The selected source has no loaded files. Choose the source again.';
      for(let i=0;i<steps.length;i++){
        const step=steps[i],prefix='Operation '+(i+1)+': ';
        if(!labels[step.operation])return prefix+'choose an available operation.';
        if(!valid(step))return prefix+'select at least one color or enabled keyword.';
        if(!realDestination(step.destination))return prefix+'choose a destination (Google Drive or Device).';
        if(step.operation==='duplicate'&&!realDestination(step.originals))return prefix+'choose the Originals destination.';
        if(i&&steps[i-1].operation==='duplicate'&&!['originals','duplicates'].includes(step.inputBranch))return prefix+'choose Originals or Duplicates as the chain source.';
      }
      return '';
    }
    const ready=()=>!runBlocker();
    const release=folder=>{for(const entry of folder?.entries||[])if(entry.previewUrl)URL.revokeObjectURL(entry.previewUrl);};
    const entriesFor=files=>files.map(file=>({name:file.froggerRelativePath||file.webkitRelativePath||file.name,directory:false,previewUrl:/\.(png|jpe?g|webp)$/i.test(file.name)?URL.createObjectURL(file):null}));
    const outputFiles=(result,destination)=>result.outputFiles.map(item=>{const name=result.driveReceipts?.[destination?.id+'/'+item.path]?.name||item.path.split('/').at(-1),file=new File([Uint8Array.from(atob(item.data),c=>c.charCodeAt(0))],name,{type:/\.webp$/i.test(name)?'image/webp':/\.jpe?g$/i.test(name)?'image/jpeg':/\.png$/i.test(name)?'image/png':'application/octet-stream'});file.froggerRelativePath=item.path;const receipt=result.driveReceipts?.[destination?.id+'/'+item.path];if(receipt?.saved&&receipt.parent)file.froggerSource={id:receipt.id,parent:receipt.parent};else if(item.source&&destination?.outputFormat!=='zip')file.froggerSource={...item.source};return file;});
    window.addEventListener('pagehide',event=>{if(!event.persisted)for(const step of steps){release(step.source);release(step.destination);}});
    window.addEventListener('frogger-drive-account-changed',()=>{sourceRevision++;for(const step of steps)for(const key of ['source','destination','originals'])if(step[key]?.drive){release(step[key]);step[key]=null;}message='Drive account changed. Choose folders for this account.';render();});
    function currentLocation(source,previous,label='Current'){
      if(previous?.current&&previous.baseSource===source){previous.name=label;return previous;}
      const location={current:true,outputFormat:previous?.outputFormat||source?.outputFormat||'auto',baseSource:source,name:label,path:source?.path||'Originals location',files:[],entries:[]};
      if(source?.drive){Object.assign(location,{drive:true,id:source.driveFile?source.parents?.[0]:source.id});if(source.driveFile)location.path=source.path?.split(' / ').slice(0,-1).join(' / ')||'Source folder';}
      else if(source?.native)Object.assign(location,{device:true,native:true,id:source.id});
      else if(source?.handle)Object.assign(location,{device:true,handle:source.handle});
      else Object.assign(location,{device:true,export:true});
      return location;
    }
    function syncDefaults(){for(let i=0;i<steps.length;i++){const step=steps[i];if(step.operation==='background'){const source=sourceFor(i);if(!step.destination||step.destination.current)step.destination=currentLocation(source,step.destination);continue;}if(step.operation!=='duplicate')continue;const source=sourceFor(i);if(!step.destination||step.destination.current)step.destination=currentLocation(source,step.destination,'Source');if(!step.originals||step.originals.current)step.originals=currentLocation(source,step.originals);}}
    function renderProgress(){
      saveChain();
      const percent=Math.round(100*steps.reduce((sum,step)=>sum+(step.completed?1:step.progress||0),0)/steps.length),done=steps.filter(step=>step.completed).length;
      const currentIndex=steps.findIndex(step=>!step.completed),current=currentIndex>=0?steps[currentIndex]:null;
      for(const panel of panels){const host=find(panel,'[data-frogger-chain-progress]');if(!host)continue;host.hidden=steps.length<2&&!running&&!steps.some(step=>step.completed||step.progress>0);find(host,'[data-frogger-progress-heading]').textContent=steps.length>1?'Chain progress':'Operation progress';find(host,'[data-frogger-progress-percent]').textContent=percent+'%';const bar=find(host,'[role=progressbar]');bar.setAttribute('aria-valuenow',String(percent));bar.setAttribute('aria-valuetext',done+' of '+steps.length+' links complete. '+(current?.phase||'Complete'));find(host,'[data-frogger-progress-fill]').style.width=percent+'%';find(host,'[data-frogger-progress-phase]').textContent=current?'Link '+(currentIndex+1)+' / '+steps.length+' · '+labels[current.operation]+' · '+current.phase:'All '+steps.length+' links complete';const markers=find(host,'[data-frogger-progress-checkpoints]');markers.replaceChildren(...steps.map((step,index)=>{const item=document.createElement('li'),diamond=document.createElement('span'),number=document.createElement('b');item.style.left=((index+1)/steps.length*100)+'%';item.className=step.completed?'is-complete':running&&index===currentIndex?'is-current':'';item.setAttribute('aria-label','Link '+(index+1)+' '+labels[step.operation]+': '+(step.completed?'complete':step.phase));item.title='Link '+(index+1)+' · '+labels[step.operation];diamond.className='frogger-progress-cobra';diamond.innerHTML="<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 32 32\" aria-hidden=\"true\"><path fill=\"#D4AF37\" d=\"M4 29c-5-4 0-8 6-6l6 2c4 1 5-1 2-4l-4-4c-4-4-4-10 0-13 3-3 7-2 9 0l2 2h4l2 4-8 2-2 4c-2 3-1 4 2 7 4 6-2 10-10 8l-7-2c-3-1-4 1-2 2z\"/></svg>";number.textContent=step.completed?'✓':String(index+1);number.className='frogger-cobra-number';diamond.append(number);item.append(diamond);return item;}));}
    }
    function render() {
      syncDefaults();renderProgress();const step=steps[active];
      for(const panel of panels){
        find(panel,'[data-frogger-operation]').value=step.operation;
        find(panel,'[data-frogger-criteria]').hidden=false;
        find(panel,'[data-frogger-criteria] legend').textContent=step.operation==='variants'?'Variant colors':step.operation==='duplicate'?'Duplicate By':'Sort By';
        find(panel,'[data-frogger-sort-color]').closest('section').hidden=false;
        find(panel,'[data-frogger-sort-custom]').closest('section').hidden=step.operation==='variants';
        const branch=find(panel,'[data-frogger-input-branch]');branch.hidden=!active||steps[active-1].operation!=='duplicate';branch.value=step.inputBranch;branch.disabled=running;
        find(panel,'[data-frogger-folder=originals]').closest('.frogger-folder').hidden=step.operation!=='duplicate';
        const grid=find(panel,'[data-frogger-color-list]');
        const signature=step.operation+'\n'+step.colors.join('\n');
        if(grid.dataset.signature!==signature){
          grid.dataset.signature=signature;
          grid.replaceChildren(...step.colors.map(color=>{
            const label=document.createElement('label'), input=document.createElement('input'), text=document.createElement('span');
            input.type='checkbox';input.dataset.froggerColor=color;text.textContent=color;label.append(input,text);if(step.operation==='variants'){const swatch=document.createElement('input');swatch.type='color';swatch.dataset.froggerSwatch=color;swatch.setAttribute('aria-label',color+' color value');const value=step.swatches[color]||window.GorgonFroggerDrive.palette[color];swatch.value=value||'#808080';if(!value){const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');ctx.fillStyle=color;if(/^#[0-9a-f]{6}$/i.test(ctx.fillStyle))swatch.value=ctx.fillStyle;}label.append(swatch);}return label;
          }));
        }
        for(const input of grid.querySelectorAll('input')){if(input.type==='checkbox'){input.checked=step.selected.has(input.dataset.froggerColor);input.closest('label').classList.toggle('is-selected',input.checked);}else if(step.swatches[input.dataset.froggerSwatch])input.value=step.swatches[input.dataset.froggerSwatch];input.disabled=running;}
        find(panel,'[data-frogger-sort-color]').open=step.colorOpen;
        const selectedCount=colorsFor(step).length,defaultsSelected=selectedCount===16&&defaultSelectedColors.every(color=>step.selected.has(color));find(panel,'[data-frogger-sort-color] summary').textContent=step.operation==='variants'&&defaultsSelected?'16 default colors selected':selectedCount+' colors selected';
        find(panel,'[data-frogger-sort-custom]').open=step.customOpen;
        find(panel,'[data-frogger-enable-color]').checked=step.colorEnabled;
        find(panel,'[data-frogger-enable-custom]').checked=step.customEnabled;
        find(panel,'[data-frogger-enable-custom]').hidden=false;
        find(panel,'[data-frogger-enable-color]').hidden=step.operation==='variants';
        const keywordHelp=find(panel,'[data-frogger-sort-custom] small');if(keywordHelp)keywordHelp.textContent=step.operation==='duplicate'?'Enable Custom to include these keywords. Files matching any selected color or enabled keyword are duplicated.':'Added keywords appear below. Enable Custom to include them in sorting.';
        const keywords=find(panel,'[data-frogger-keyword-list]');
        keywords.replaceChildren(...step.custom.map((keyword,index)=>{
          const item=document.createElement('li'),text=document.createElement('span'),remove=document.createElement('button');
          text.textContent=keyword;remove.type='button';remove.textContent='×';remove.dataset.froggerRemoveKeyword=index;remove.setAttribute('aria-label','Remove '+keyword);remove.disabled=running;item.append(text,remove);return item;
        }));
        const countColor=step.colorEnabled?step.colors.filter(color=>step.selected.has(color)).length:0,countCustom=step.customEnabled?step.custom.length:0;
        find(panel,'[data-frogger-criteria-status]').textContent=step.operation==='variants'?'Preserves artwork detail. Auto rejects ambiguous images; select an ink mode or source color. '+colorsFor(step).length+' colors selected.':valid(step)?countColor+' colors · '+countCustom+' keywords active.':'Enable Color or Custom and add at least one criterion.';
        find(panel,'[data-frogger-criteria]').hidden=step.operation==='background';const settings=find(panel,'[data-frogger-variant-settings]');settings.hidden=step.operation!=='variants';find(settings,'[data-frogger-variant-mode]').value=step.variantMode;find(settings,'[data-frogger-variant-background]').value=step.variantBackground;find(settings,'[data-frogger-variant-background]').disabled=running||step.variantMode==='color';find(settings,'[data-frogger-variant-source-color]').value=step.variantSourceColor;find(settings,'[data-frogger-variant-source-label]').hidden=step.variantMode!=='color';for(const input of settings.querySelectorAll('input,select'))if(input.dataset.froggerVariantBackground===undefined)input.disabled=running;
        const source=sourceFor(active);
        for(const key of ['source','destination','originals']){
          const folder=key==='source'?source:step[key];
          const button=find(panel,'[data-frogger-folder="'+key+'"]');
          button.disabled=running||(key==='source'&&active>0);
          button.hidden=key==='originals'&&step.operation!=='duplicate';
          button.textContent=key==='source'&&active>0?'Source: '+(folder?.name||'Previous destination')+(steps[active-1].operation==='duplicate'?' ('+(step.inputBranch||'choose branch')+')':' (previous destination)'):(key==='source'?'Choose source':key==='originals'?'Originals Destination':step.operation==='duplicate'?'Duplicates Destination':'Destination');
          const view=find(panel,'[data-frogger-view="'+key+'"]');
          view.hidden=!folder;view.textContent=folder?.name||'';view.disabled=running;
        }
        for(const tab of panel.querySelectorAll('[data-frogger-step]')){
          const index=Number(tab.dataset.froggerStep);tab.disabled=running||index>=steps.length;tab.setAttribute('aria-pressed',String(index===active));tab.textContent=(index+1)+'. '+(steps[index]?labels[steps[index].operation]||'Operation':'Operation');
        }
        const run=find(panel,'[data-frogger-run]');run.disabled=running||!ready()||steps.every(step=>step.completed);run.title=steps.every(step=>step.completed)?'Complete. Change the source or criteria to run again.':runBlocker();run.textContent=running?'Working…':steps.length>1?'Run Chain':'Run '+labels[step.operation];
        const chain=find(panel,'[data-frogger-chain]');chain.hidden=false;chain.disabled=running||active!==steps.length-1||steps.length>=4||!realDestination(step.destination)||step.operation==='duplicate'&&!realDestination(step.originals)||!valid(step);
        for(const input of panel.querySelectorAll('[data-frogger-custom-keywords],[data-frogger-add-keyword],[data-frogger-enable-color],[data-frogger-enable-custom],[data-frogger-new-color],[data-frogger-add-color],[data-frogger-operation]'))input.disabled=running;
        const folder=step.preview==='source'?source:step.preview==='destination'?step.destination:step.preview==='originals'?step.originals:null;
        const entries=folder?.entries||[];step.slide=Math.min(step.slide,Math.max(0,entries.length-1));
        const title=find(panel,'[data-frogger-folder-title]');title.textContent=folder?.name||'Folder contents';if(folder?.path){const path=document.createElement('small');path.textContent=folder.path;title.append(path);title.title=folder.path;}else title.title='';
        find(panel,'[data-frogger-folder-status]').textContent=message|| (source?.loading?'Loading source images…':!source?'Choose a source folder.':!step.destination?'Choose a destination folder.':!valid(step)?'Choose your sort criteria.':step.destination.export&&!step.destination.exportFile?'Run the operation. The chain will pause to choose and confirm each device save location.':'Ready.');
        if(step.operation!=='sort')find(panel,'[data-frogger-folder-status]').textContent=find(panel,'[data-frogger-folder-status]').textContent.replaceAll('Run Sort','Run '+labels[step.operation]);
        const slide=find(panel,'[data-frogger-slide]'),entry=entries[step.slide];slide.dataset.gorgonCarousel='';slide.gorgonCarousel=entries.filter(row=>row.previewUrl).map(row=>({src:row.previewUrl,alt:row.name}));slide.replaceChildren();if(entry){if(entry.previewUrl){const image=document.createElement('img');image.src=entry.previewUrl;image.alt=entry.name;image.onerror=()=>{image.hidden=true;};slide.append(image);}const caption=document.createElement('span');caption.textContent=entry.name;slide.append(caption);}
        find(panel,'[data-frogger-position]').textContent=entries.length?(step.slide+1)+' / '+entries.length:'0 / 0';
        find(panel,'[data-frogger-slide-by="-1"]').disabled=step.slide===0;find(panel,'[data-frogger-slide-by="1"]').disabled=step.slide+1>=entries.length;
        const save=find(panel,'[data-frogger-download]');save.hidden=!(step.preview==='originals'?step.originals:step.destination)?.exportFile;save.disabled=running;save.textContent='Location';
        const warning=find(panel,'[data-frogger-device-warning]');warning.hidden=!(step.destination?.export||!step.originals?.current&&step.originals?.export);warning.textContent='Device selected. After each operation runs, choose and confirm the destination for each Device output before the chain continues.';
        if(!running&&runBlocker())find(panel,'[data-frogger-folder-status]').textContent=runBlocker();
        const help=panel.querySelector('.frogger-run-controls > small');if(help)help.textContent=step.operation==='variants'?'Up to 20 input images / 8 MiB, 32 colors, 320 output variants / 32 MiB.':step.operation==='duplicate'?'Duplicates default to Source. Originals stay at Current; select another Originals Destination to move them after copies save.':'Up to 20 input files / 8 MiB. Chain uses only the previous output, up to 320 files / 32 MiB.';
      }
    }
    function setFolder(index,key,folder,files=[]){
      invalidate(index);release(steps[index][key]);steps[index][key]={...folder,files,entries:entriesFor(files)};
      steps[index].preview=key;steps[index].slide=0;message='';render();
    }
    async function loadSource(index,folder){
      const revision=++sourceRevision;
      setFolder(index,'source',{...folder,loading:true});
      try{
        let files=await (folder.native?window.GorgonFroggerDrive.readFolder(folder,true):window.GorgonFroggerDrive.readSource(folder,true));
        if(files.some(file=>/\.zip$/i.test(file.name)))files=await window.GorgonFroggerZip.expand(files);
        if(revision!==sourceRevision)return;
        setFolder(index,'source',folder,files);
      }catch(error){if(revision===sourceRevision){steps[index].source.loading=false;steps[index].source.error=error.message;message=error.message;render();}}
    }
    for(const panel of panels){
      const select=find(panel,'[data-frogger-operation]');for(const [value,label] of Object.entries(labels)){let option=[...select.options].find(o=>o.value===value);if(!option){option=document.createElement('option');option.value=value;select.add(option,select.options[2]||null);}option.textContent=label;option.disabled=false;}for(const option of [...select.options])if(option.value==='duplicate_move'||option.disabled&&(option.textContent==='Duplicate'||/background/i.test(option.textContent)))option.remove();for(const value of Object.keys(labels).reverse()){const option=[...select.options].find(o=>o.value===value);select.insertBefore(option,select.options[1]||null);}
      const original=document.createElement('div');original.className='frogger-folder';original.innerHTML='<button type="button" data-frogger-folder="originals">Originals destination</button><button type="button" data-frogger-view="originals" hidden></button>';find(panel,'[data-frogger-folder=destination]').closest('.frogger-folder').after(original);
      const branch=document.createElement('select');branch.dataset.froggerInputBranch='';branch.setAttribute('aria-label','Chain source output');branch.innerHTML='<option value="">Choose previous output</option><option value="originals">Originals</option><option value="duplicates">Duplicates</option>';find(panel,'[data-frogger-folder=source]').after(branch);
      const field=find(panel,'[data-frogger-criteria]');
      field.innerHTML='<legend>Sort By</legend><div class="frogger-sort-dropdowns"><section class="frogger-sort-option"><label class="frogger-category"><input type="checkbox" data-frogger-enable-color>Color</label><details data-frogger-sort-color><summary>Choose colors</summary><div data-frogger-color-list></div><div class="frogger-add-color"><input data-frogger-new-color aria-label="Missing color" placeholder="Add a missing color" maxlength="80"><button type="button" data-frogger-add-color>Add color</button></div></details></section><section class="frogger-sort-option"><label class="frogger-category"><input type="checkbox" data-frogger-enable-custom>Custom</label><details data-frogger-sort-custom><summary>Choose keywords</summary><form class="frogger-keyword-entry"><input data-frogger-custom-keywords aria-label="Custom keyword" placeholder="Enter a keyword or phrase" maxlength="80"><button type="submit" data-frogger-add-keyword>Add</button></form><ul data-frogger-keyword-list aria-label="Added keywords"></ul><small>Added keywords appear below. Enable Custom to include them in sorting.</small></details></section></div><p data-frogger-criteria-status role="status"></p>';
      const settings=document.createElement('div');settings.dataset.froggerVariantSettings='';settings.className='frogger-variant-settings';settings.hidden=true;settings.innerHTML='<label>Artwork <select aria-label="Variant artwork mode" data-frogger-variant-mode><option value="auto">Auto</option><option value="dark">Dark ink</option><option value="light">Light ink</option><option value="color">Match source color</option></select></label><label>Background <select aria-label="Variant background" data-frogger-variant-background><option value="preserve">Keep background</option><option value="transparent">Transparent matte</option></select></label><label data-frogger-variant-source-label hidden>Source color <input type="color" aria-label="Variant source color" data-frogger-variant-source-color></label>';field.before(settings);
      const run=find(panel,'[data-frogger-run]'), chain=find(panel,'[data-frogger-chain]');
      const actions=document.createElement('div');actions.className='frogger-execution-actions';run.before(actions);actions.append(run,chain,find(panel,'[data-frogger-download]'));
      const progressHost=document.createElement('section');progressHost.dataset.froggerChainProgress='';progressHost.className='frogger-chain-progress';progressHost.hidden=true;progressHost.innerHTML='<div class="frogger-progress-heading"><span data-frogger-progress-heading>Chain progress</span><strong data-frogger-progress-percent>0%</strong></div><div class="frogger-progress-rail"><div class="frogger-progress-track" role="progressbar" aria-label="Chain progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><div data-frogger-progress-fill></div></div><ol data-frogger-progress-checkpoints aria-label="Chain checkpoints"></ol></div><small data-frogger-progress-phase></small>';actions.before(progressHost);
      const deviceWarning=document.createElement('p');deviceWarning.dataset.froggerDeviceWarning='';deviceWarning.setAttribute('role','note');deviceWarning.hidden=true;actions.after(deviceWarning);
      const picker=find(panel,'[data-frogger-picker]');let pending=null;
      picker.addEventListener('change',async()=>{
        if(pending===null)return;const index=pending;pending=null;let files=[...picker.files];if(!files.length)return;
        const revision=++sourceRevision,name=files[0].webkitRelativePath?.split('/')[0]||files.length===1&&files[0].name||'Device files',folder={name,path:'Device / '+name,device:true};
        setFolder(index,'source',{...folder,loading:true});
        try{if(files.length>20||files.reduce((n,file)=>n+file.size,0)>8*1024*1024)throw Error('Choose up to 20 files totaling at most 8 MiB.');if(files.some(file=>/\.zip$/i.test(file.name)))files=await window.GorgonFroggerZip.expand(files);if(revision===sourceRevision)setFolder(index,'source',folder,files);}
        catch(error){if(revision===sourceRevision){steps[index].source.loading=false;steps[index].source.error=error.message;message=error.message;render();}}
      });
      for(const category of ['color','custom'])find(panel,'[data-frogger-sort-'+category+'] summary').addEventListener('click',event=>{
        event.preventDefault();if(running)return;steps[active][category+'Open']=!steps[active][category+'Open'];render();
      });
      find(panel,'.frogger-keyword-entry').addEventListener('submit',event=>{
        event.preventDefault();if(running)return;
        invalidate(active);const input=find(panel,'[data-frogger-custom-keywords]'),keyword=input.value.trim(),step=steps[active];
        if(!(step.operation==='duplicate'?validKeyword(keyword):validName(keyword))){message='Enter a valid keyword or phrase.';render();return;}
        if(step.custom.some(item=>normalize(item)===normalize(keyword))){message='That keyword is already added.';render();return;}
        step.custom.push(keyword);input.value='';message='';render();input.focus();
      });
      panel.addEventListener('change',event=>{
        if(running)return;invalidate(active);
        for(const [attr,key] of [['data-frogger-variant-mode','variantMode'],['data-frogger-variant-background','variantBackground'],['data-frogger-variant-source-color','variantSourceColor']])if(event.target.hasAttribute(attr)){steps[active][key]=event.target.value;render();}
        if(event.target.hasAttribute('data-frogger-input-branch')){steps[active].inputBranch=event.target.value;render();}
        if(event.target.hasAttribute('data-frogger-swatch')){steps[active].swatches[event.target.dataset.froggerSwatch]=event.target.value;render();}
        if(event.target.hasAttribute('data-frogger-color')){const step=steps[active],color=event.target.dataset.froggerColor;event.target.checked?step.selected.add(color):step.selected.delete(color);message='';render();}
        for(const category of ['color','custom'])if(event.target.hasAttribute('data-frogger-enable-'+category)){steps[active][category+'Enabled']=event.target.checked;message='';render();}
        if(event.target.hasAttribute('data-frogger-operation')){if(event.target.value!=='duplicate'&&steps[active].destination?.current){release(steps[active].destination);steps[active].destination=null;}steps[active].operation=event.target.value;if(event.target.value==='variants'){const variant=steps[active];if(!variant.variantInitialized){variant.selected=new Set(defaultSelectedColors);variant.variantInitialized=true;}variant.colorEnabled=true;variant.colorOpen=true;}render();}
      });
      panel.addEventListener('click',async event=>{
        const button=event.target.closest('button');if(!button||button.disabled)return;
        message='';const index=active,step=steps[index];
        if(button.hasAttribute('data-frogger-add-color')){invalidate(index);
          const input=find(panel,'[data-frogger-new-color]'),name=input.value.trim();
          if(!validName(name))message='Enter a valid color name.';
          else{const existing=step.colors.find(color=>normalize(color)===normalize(name));if(!existing){step.colors.push(name);step.swatches[name]='#808080';}step.selected.add(existing||name);input.value='';}
        }else if(button.hasAttribute('data-frogger-remove-keyword')){invalidate(index);step.custom.splice(Number(button.dataset.froggerRemoveKeyword),1);
        }else if(button.hasAttribute('data-frogger-step'))active=Number(button.dataset.froggerStep);
        else if(button.hasAttribute('data-frogger-chain')){steps.push(newStep());active=steps.length-1;}
        else if(button.hasAttribute('data-frogger-view')){step.preview=button.dataset.froggerView;step.slide=0;}
        else if(button.hasAttribute('data-frogger-download')){try{const result=await window.GorgonFroggerDrive.exportDevice(step.preview==='originals'?step.originals:step.destination);message=result.method==='folder'?'Files saved to the selected folder.':result.method==='share'?'Save/share sheet opened. Sorted results remain available here.':'Download started. Results remain available here.';}catch(error){message=error.name==='AbortError'?'Save cancelled. Sorted images are still ready.':error.message;}}
        else if(button.hasAttribute('data-frogger-slide-by'))step.slide+=Number(button.dataset.froggerSlideBy);
        else if(button.hasAttribute('data-frogger-folder')){
          const key=button.dataset.froggerFolder;
          try{
            if(key==='source'){
              const choice=await window.GorgonFroggerDrive.chooseSource((mode)=>{pending=index;picker.value='';if(mode==='zip'){picker.removeAttribute('webkitdirectory');picker.accept='.zip,application/zip';}else if(['variants','background'].includes(step.operation)){picker.removeAttribute('webkitdirectory');picker.accept='image/png,image/jpeg,image/webp';}else{picker.setAttribute('webkitdirectory','');picker.removeAttribute('accept');}picker.multiple=true;picker.click();},{imagesOnly:['variants','background'].includes(step.operation)});
              if(choice?.provider==='paste')setFolder(index,'source',{device:true,name:'Pasted screenshot',path:'Device / Clipboard'},choice.files);if(choice?.native)await loadSource(index,choice);
              if(choice?.provider==='drive'){const folder=await window.GorgonFroggerDrive.chooseFolder('source',{files:['variants','background'].includes(step.operation),imagesOnly:['variants','background'].includes(step.operation)});if(folder)await loadSource(index,folder);}
            }else{
              let folder=await window.GorgonFroggerDrive.chooseDestination('destination',null,step[key],['duplicate','background'].includes(step.operation)?{allowCurrent:true,currentLabel:step.operation==='duplicate'&&key==='destination'?'Source':'Current'}:null);
              if(folder?.provider==='current'){const format=folder.outputFormat;folder=currentLocation(sourceFor(index),null,key==='destination'?'Source':'Current');folder.outputFormat=format;}
              if(folder?.provider==='device-save'){const saved=await folder.saving;message=saved.method==='share'?'Files save sheet opened. Sorted results remain available here.':'Download started. Results remain available here.';folder=null;}
              if(folder?.provider==='drive'){const format=folder.outputFormat;folder=await window.GorgonFroggerDrive.chooseFolder('destination');if(folder)folder.outputFormat=format;}
              if(folder&&realDestination(folder))setFolder(index,key,folder);
            }
          }catch(error){message=error.name==='AbortError'?'Save cancelled. Sorted images are still ready.':error.message;}
        }else if(button.hasAttribute('data-frogger-run')){
          if(steps.every(step=>step.completed))return;let completedRun=false;running=true;render();
          try{
            if(!ready())throw Error(runBlocker());
            if(steps.some(step=>!step.completed&&(step.destination?.drive||step.originals?.drive&&!step.originals.current)))await window.GorgonFroggerDrive.ensureConnection?.();
            for(let i=0;i<steps.length;i++){
              active=i;const current=steps[i],source=sourceFor(i);if(current.completed)continue;
              const rawFiles=i===0?source.files:(source?.files||[]);
              const files=rawFiles.filter(file=>current.operation==='duplicate'?!window.GorgonFroggerDrive.isTextArtifact(file):/\.(png|jpe?g|webp)$/i.test(file.name));
              if(!files.length)throw Error('No supported output files. Text files are excluded; Sort and Variants require PNG, JPEG or WebP images.');
              const maxFiles=i?320:20,maxBytes=(i?32:8)*1024*1024;
              if(!files.length||files.length>maxFiles||files.reduce((sum,file)=>sum+file.size,0)>maxBytes)throw Error('Operation '+(i+1)+': source is empty or exceeds '+maxFiles+' files / '+(i?32:8)+' MiB.');
              if(current.operation==='duplicate'&&!current.originals.current&&source.drive&&!current.originals.drive)throw Error('Choose a Drive Originals Destination to move Drive originals.');
              current.phase='Processing';current.progress=Math.max(current.progress||0,current.result?0.3:0);message='Operation '+(i+1)+' / '+steps.length+': '+labels[current.operation]+'…';render();
              const processed=(done,total)=>{current.progress=Math.max(current.progress||0,(current.operation==='duplicate'?0.3:0.5)*done/Math.max(1,total));renderProgress();};
              if(!current.result){current.result=current.operation==='background'?await window.GorgonFroggerDrive.background(files,!!current.destination.export,processed):current.operation==='sort'?await window.GorgonFroggerDrive.sort(files,criteria(current),!!current.destination.export,processed):current.operation==='variants'?await window.GorgonFroggerDrive.variants(files,colorsFor(current),!!current.destination.export,current.swatches,processed,selectionFor(current)):await window.GorgonFroggerDrive.duplicate(files,criteria(current),!!current.destination.export,false,processed);if(current.operation==='duplicate')current.result.flat=true;}
              if(current.operation==='duplicate'&&!current.originalsResult){current.originalsResult=await window.GorgonFroggerDrive.duplicate(files,criteria(current),!!current.originals.export&&!current.originals.current,true,(done,total)=>{current.progress=Math.max(current.progress||0,0.3+0.2*done/Math.max(1,total));renderProgress();});current.originalsResult.flat=true;}
              current.progress=Math.max(current.progress||0,0.5);let savedOutputs=0;const outputCount=1+(current.originalsResult&&!current.originals.current?1:0);
              const saveOutput=async(result,destination,label)=>{
                current.phase='Saving '+label;renderProgress();
                const progress=(done,total)=>{current.progress=Math.max(current.progress||0,0.5+0.45*(savedOutputs+done/Math.max(1,total))/outputCount);renderProgress();message='Operation '+(i+1)+' / '+steps.length+': '+label+' saved '+done+' / '+total;render();};
                if(destination.drive)await window.GorgonFroggerDrive.save(result,destination,progress);else await window.GorgonFroggerDrive.saveDevice(result,destination,progress);
                current.progress=Math.max(current.progress||0,0.5+0.45*(savedOutputs+1)/outputCount);renderProgress();release(destination);destination.files=outputFiles(result,destination);destination.entries=entriesFor(destination.files);
                if(destination.export){current.preview=destination===current.originals?'originals':'destination';current.phase='Waiting for Device save confirmation';message='Waiting for device destination confirmation.';render();await window.GorgonFroggerDrive.confirmDeviceSave(destination,'Operation '+(i+1)+' — '+label);}
                savedOutputs++;
              };
              // Copy every matching file successfully before any original is moved.
              await saveOutput(current.result,current.destination,current.operation==='duplicate'?'Duplicates':'Output');
              if(current.originalsResult){if(!current.originals.current)await saveOutput(current.originalsResult,current.originals,'Originals');else{release(current.originals);current.originals.files=outputFiles(current.originalsResult,current.originals);current.originals.entries=entriesFor(current.originals.files);}}
              current.completed=true;current.progress=1;current.phase='Complete';current.preview='destination';renderProgress();
            }
            message=steps.some(step=>step.destination.export||!step.originals?.current&&step.originals?.export)?'Completed '+steps.length+' operation'+(steps.length===1?'':'s')+'. Device outputs confirmed.':'Completed '+steps.length+' operation'+(steps.length===1?'':'s')+'.';
            completedRun=true;
          }catch(error){steps[active].phase=error.name==='AbortError'?'Paused — confirm Device save to resume':'Stopped: '+error.message;message=error.message;}finally{running=false;renderProgress();if(pendingIdentity){const identity=pendingIdentity;pendingIdentity=null;void restoreChain(identity);}}
          if(completedRun){render();const dialog=document.createElement('dialog');dialog.className='frogger-browser frogger-provider';dialog.setAttribute('aria-label','Frogger completion');const title=document.createElement('h2'),body=document.createElement('p'),done=document.createElement('button');title.textContent=steps.length>1?'Chain complete':'Operation complete';body.textContent=steps.length>1?'All '+steps.length+' operations finished. Your outputs are ready.':'Your operation finished. Output is ready.';done.type='button';done.textContent='Done';done.addEventListener('click',()=>dialog.close());dialog.addEventListener('close',()=>dialog.remove());dialog.append(title,body,done);document.body.append(dialog);dialog.showModal();}
        }
        render();
      });
    }
    scene.addEventListener('gorgon-command',event=>{event.detail.report('Choose an operation, source, destination and criteria. Duplicate moves originals only when Originals Destination differs from Current, with Originals/Duplicates chain branches.');});
    render();
  }
})();
