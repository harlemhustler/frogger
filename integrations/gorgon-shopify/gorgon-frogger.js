(() => {
  const defaultSortColors = ["Baby Blue", "Black", "Burnt Brown", "Burnt Orange", "Deep Moss Green", "Deep Purple", "Gold", "Grey", "Lavender", "Navy Blue", "Pink", "Red", "Soft Olive", "Teal", "White", "Yellow", "aliceblue", "antiquewhite", "aqua", "aquamarine", "azure", "beige", "bisque", "blanchedalmond", "blue", "blueviolet", "brown", "burlywood", "cadetblue", "chartreuse", "chocolate", "coral", "cornflowerblue", "cornsilk", "crimson", "cyan", "darkblue", "darkcyan", "darkgoldenrod", "darkgray", "darkgreen", "darkgrey", "darkkhaki", "darkmagenta", "darkolivegreen", "darkorange", "darkorchid", "darkred", "darksalmon", "darkseagreen", "darkslateblue", "darkslategray", "darkslategrey", "darkturquoise", "darkviolet", "deeppink", "deepskyblue", "dimgray", "dimgrey", "dodgerblue", "firebrick", "floralwhite", "forestgreen", "fuchsia", "gainsboro", "ghostwhite", "goldenrod", "gray", "green", "greenyellow", "honeydew", "hotpink", "indianred", "indigo", "ivory", "khaki", "lavenderblush", "lawngreen", "lemonchiffon", "lightblue", "lightcoral", "lightcyan", "lightgoldenrodyellow", "lightgray", "lightgreen", "lightgrey", "lightpink", "lightsalmon", "lightseagreen", "lightskyblue", "lightslategray", "lightslategrey", "lightsteelblue", "lightyellow", "lime", "limegreen", "linen", "magenta", "maroon", "mediumaquamarine", "mediumblue", "mediumorchid", "mediumpurple", "mediumseagreen", "mediumslateblue", "mediumspringgreen", "mediumturquoise", "mediumvioletred", "midnightblue", "mintcream", "mistyrose", "moccasin", "navajowhite", "navy", "oldlace", "olive", "olivedrab", "orange", "orangered", "orchid", "palegoldenrod", "palegreen", "paleturquoise", "palevioletred", "papayawhip", "peachpuff", "peru", "plum", "powderblue", "purple", "rebeccapurple", "rosybrown", "royalblue", "saddlebrown", "salmon", "sandybrown", "seagreen", "seashell", "sienna", "silver", "skyblue", "slateblue", "slategray", "slategrey", "snow", "springgreen", "steelblue", "tan", "thistle", "tomato", "turquoise", "violet", "wheat", "whitesmoke", "yellowgreen"];
  const normalize = value => value.trim().toLowerCase().replace(/[_-]+/g,' ').replace(/\s+/g,' ');
  const validName = name => name && name.length <= 80 && !/[\\/:*?"<>|\x00-\x1f]/.test(name) && !name.startsWith('.') && !['unsorted','no bg'].includes(normalize(name));
  const parse = value => value.split(/[,\n]+/).map(s=>s.trim()).filter(Boolean);
  for (const scene of document.querySelectorAll('[data-scene="frogger"]')) {
    const panels = [...scene.querySelectorAll('.gorgon-frogger')];
    const newStep = () => ({operation:'sort', colorEnabled:true, customEnabled:false, colorOpen:false, customOpen:false, colors:[...defaultSortColors], selected:new Set(defaultSortColors), custom:[], source:null, destination:null, preview:null, slide:0});
    const steps = [newStep()];
    let active=0, running=false, message='', sourceRevision=0;
    const find=(panel, selector)=>panel.querySelector(selector);
    const sourceFor=index=>index ? steps[index-1].destination : steps[0].source;
    const criteria=step=>{
      const names=[...(step.colorEnabled?step.colors.filter(color=>step.selected.has(color)):[]),...(step.customEnabled?step.custom:[])];
      return [...new Map(names.map(name=>[normalize(name),name])).values()];
    };
    const valid=step=>{const names=criteria(step);return names.length>0&&names.every(validName)&&new Set(names.map(normalize)).size===names.length;};
    const realDestination=folder=>!!(folder?.drive&&folder.id||folder?.device&&(folder.export||folder.handle||folder.native&&folder.id));
    const ready=()=>!!steps[0].source&&!steps[0].source.loading&&steps[0].source.files?.length&&steps.every(step=>step.operation==='sort'&&valid(step)&&realDestination(step.destination));
    const release=folder=>{for(const entry of folder?.entries||[])if(entry.previewUrl)URL.revokeObjectURL(entry.previewUrl);};
    const entriesFor=files=>files.map(file=>({name:file.froggerRelativePath||file.webkitRelativePath||file.name,directory:false,previewUrl:URL.createObjectURL(file)}));
    const outputFiles=result=>result.outputFiles.map(item=>{const name=item.path.split('/').at(-1),file=new File([Uint8Array.from(atob(item.data),c=>c.charCodeAt(0))],name,{type:/\.webp$/i.test(name)?'image/webp':/\.jpe?g$/i.test(name)?'image/jpeg':'image/png'});file.froggerRelativePath=item.path;return file;});
    window.addEventListener('pagehide',event=>{if(!event.persisted)for(const step of steps){release(step.source);release(step.destination);}});
    window.addEventListener('frogger-drive-account-changed',()=>{sourceRevision++;for(const step of steps)for(const key of ['source','destination'])if(step[key]?.drive){release(step[key]);step[key]=null;}message='Drive account changed. Choose folders for this account.';render();});
    function render() {
      const step=steps[active];
      for(const panel of panels){
        find(panel,'[data-frogger-operation]').value=step.operation;
        find(panel,'[data-frogger-criteria]').hidden=step.operation!=='sort';
        const grid=find(panel,'[data-frogger-color-list]');
        const signature=step.colors.join('\n');
        if(grid.dataset.signature!==signature){
          grid.dataset.signature=signature;
          grid.replaceChildren(...step.colors.map(color=>{
            const label=document.createElement('label'), input=document.createElement('input'), text=document.createElement('span');
            input.type='checkbox';input.dataset.froggerColor=color;text.textContent=color;label.append(input,text);return label;
          }));
        }
        for(const input of grid.querySelectorAll('input')){input.checked=step.selected.has(input.dataset.froggerColor);input.disabled=running;}
        find(panel,'[data-frogger-sort-color]').open=step.colorOpen;
        find(panel,'[data-frogger-sort-custom]').open=step.customOpen;
        find(panel,'[data-frogger-enable-color]').checked=step.colorEnabled;
        find(panel,'[data-frogger-enable-custom]').checked=step.customEnabled;
        const keywords=find(panel,'[data-frogger-keyword-list]');
        keywords.replaceChildren(...step.custom.map((keyword,index)=>{
          const item=document.createElement('li'),text=document.createElement('span'),remove=document.createElement('button');
          text.textContent=keyword;remove.type='button';remove.textContent='×';remove.dataset.froggerRemoveKeyword=index;remove.setAttribute('aria-label','Remove '+keyword);remove.disabled=running;item.append(text,remove);return item;
        }));
        const countColor=step.colorEnabled?step.colors.filter(color=>step.selected.has(color)).length:0,countCustom=step.customEnabled?step.custom.length:0;
        find(panel,'[data-frogger-criteria-status]').textContent=valid(step)?countColor+' colors · '+countCustom+' keywords active.':'Enable Color or Custom and add at least one criterion.';
        const source=sourceFor(active);
        for(const key of ['source','destination']){
          const folder=key==='source'?source:step.destination;
          const button=find(panel,'[data-frogger-folder="'+key+'"]');
          button.disabled=running||(key==='source'&&active>0);
          button.hidden=false;
          button.textContent=key==='source'&&active>0?'Source: '+(folder?.name||'Previous destination')+' (previous destination)':(key==='source'?'Choose source':'Choose destination');
          const view=find(panel,'[data-frogger-view="'+key+'"]');
          view.hidden=!folder;view.textContent=folder?.name||'';view.disabled=running;
        }
        for(const tab of panel.querySelectorAll('[data-frogger-step]')){
          const index=Number(tab.dataset.froggerStep);tab.disabled=running||index>=steps.length;tab.setAttribute('aria-pressed',String(index===active));tab.textContent=(index+1)+'. '+(steps[index]?'Sort':'Operation');
        }
        const run=find(panel,'[data-frogger-run]');run.disabled=running||!ready();run.textContent=running?'Sorting…':steps.length>1?'Run Chain':'Run Sort';
        const chain=find(panel,'[data-frogger-chain]');chain.hidden=false;chain.disabled=running||active!==steps.length-1||steps.length>=4||!realDestination(step.destination)||!valid(step);
        for(const input of panel.querySelectorAll('[data-frogger-custom-keywords],[data-frogger-add-keyword],[data-frogger-enable-color],[data-frogger-enable-custom],[data-frogger-new-color],[data-frogger-add-color],[data-frogger-operation]'))input.disabled=running;
        const folder=step.preview==='source'?source:step.preview==='destination'?step.destination:null;
        const entries=folder?.entries||[];step.slide=Math.min(step.slide,Math.max(0,entries.length-1));
        const title=find(panel,'[data-frogger-folder-title]');title.textContent=folder?.name||'Folder contents';if(folder?.path){const path=document.createElement('small');path.textContent=folder.path;title.append(path);title.title=folder.path;}else title.title='';
        find(panel,'[data-frogger-folder-status]').textContent=message|| (source?.loading?'Loading source images…':!source?'Choose a source folder.':!step.destination?'Choose a destination folder.':!valid(step)?'Choose your sort criteria.':step.destination.export&&!step.destination.exportFile?'Run Sort, then Choose Destination → Device → Save to Files to choose the output folder.':'Ready.');
        const slide=find(panel,'[data-frogger-slide]'),entry=entries[step.slide];slide.replaceChildren();if(entry){if(entry.previewUrl){const image=document.createElement('img');image.src=entry.previewUrl;image.alt=entry.name;image.onerror=()=>{image.hidden=true;};slide.append(image);}const caption=document.createElement('span');caption.textContent=entry.name;slide.append(caption);}
        find(panel,'[data-frogger-position]').textContent=entries.length?(step.slide+1)+' / '+entries.length:'0 / 0';
        find(panel,'[data-frogger-slide-by="-1"]').disabled=step.slide===0;find(panel,'[data-frogger-slide-by="1"]').disabled=step.slide+1>=entries.length;
        const save=find(panel,'[data-frogger-download]');save.hidden=!step.destination?.exportFile;save.disabled=running;save.textContent='Location';
        const help=panel.querySelector('.frogger-run-controls > small');if(help)help.textContent='Existing matching folders first, then missing folders. Up to 20 images / 8 MiB per operation.';
      }
    }
    function setFolder(index,key,folder,files=[]){
      release(steps[index][key]);steps[index][key]={...folder,files,entries:entriesFor(files)};
      steps[index].preview=key;steps[index].slide=0;message='';render();
    }
    async function loadSource(index,folder){
      const revision=++sourceRevision;
      setFolder(index,'source',{...folder,loading:true});
      try{
        const files=await (folder.native?window.GorgonFroggerDrive.readFolder(folder):window.GorgonFroggerDrive.readSource(folder));
        if(revision!==sourceRevision)return;
        setFolder(index,'source',folder,files);
      }catch(error){if(revision===sourceRevision){steps[index].source.loading=false;message=error.message;render();}}
    }
    for(const panel of panels){
      const field=find(panel,'[data-frogger-criteria]');
      field.innerHTML='<legend>Sort By</legend><div class="frogger-sort-dropdowns"><section class="frogger-sort-option"><label class="frogger-category"><input type="checkbox" data-frogger-enable-color>Color</label><details data-frogger-sort-color><summary>Choose colors</summary><div data-frogger-color-list></div><div class="frogger-add-color"><input data-frogger-new-color aria-label="Missing color" placeholder="Add a missing color" maxlength="80"><button type="button" data-frogger-add-color>Add color</button></div></details></section><section class="frogger-sort-option"><label class="frogger-category"><input type="checkbox" data-frogger-enable-custom>Custom</label><details data-frogger-sort-custom><summary>Choose keywords</summary><form class="frogger-keyword-entry"><input data-frogger-custom-keywords aria-label="Custom keyword" placeholder="Enter a keyword or phrase" maxlength="80"><button type="submit" data-frogger-add-keyword>Add</button></form><ul data-frogger-keyword-list aria-label="Added keywords"></ul><small>Added keywords appear below. Enable Custom to include them in sorting.</small></details></section></div><p data-frogger-criteria-status role="status"></p>';
      const run=find(panel,'[data-frogger-run]'), chain=find(panel,'[data-frogger-chain]');
      const actions=document.createElement('div');actions.className='frogger-execution-actions';run.before(actions);actions.append(run,chain,find(panel,'[data-frogger-download]'));
      const picker=find(panel,'[data-frogger-picker]');let pending=null;
      picker.addEventListener('change',()=>{
        if(pending===null)return;const files=[...picker.files].filter(file=>/\.(png|jpe?g|webp)$/i.test(file.name));
        if(files.length>20||files.reduce((n,f)=>n+f.size,0)>8*1024*1024){message='Choose up to 20 images totaling at most 8 MiB.';pending=null;render();return;}
        if(files.length){const name=files[0].webkitRelativePath?.split('/')[0]||'Device images';sourceRevision++;setFolder(pending,'source',{name,path:'Device / '+name,device:true},files);}
        pending=null;
      });
      for(const category of ['color','custom'])find(panel,'[data-frogger-sort-'+category+'] summary').addEventListener('click',event=>{
        event.preventDefault();if(running)return;steps[active][category+'Open']=!steps[active][category+'Open'];render();
      });
      find(panel,'.frogger-keyword-entry').addEventListener('submit',event=>{
        event.preventDefault();if(running)return;
        const input=find(panel,'[data-frogger-custom-keywords]'),keyword=input.value.trim(),step=steps[active];
        if(!validName(keyword)){message='Enter a valid keyword or phrase.';render();return;}
        if(step.custom.some(item=>normalize(item)===normalize(keyword))){message='That keyword is already added.';render();return;}
        step.custom.push(keyword);input.value='';message='';render();input.focus();
      });
      panel.addEventListener('change',event=>{
        if(event.target.hasAttribute('data-frogger-color')){const step=steps[active],color=event.target.dataset.froggerColor;event.target.checked?step.selected.add(color):step.selected.delete(color);message='';render();}
        for(const category of ['color','custom'])if(event.target.hasAttribute('data-frogger-enable-'+category)){steps[active][category+'Enabled']=event.target.checked;message='';render();}
        if(event.target.hasAttribute('data-frogger-operation')){steps[active].operation=event.target.value;render();}
      });
      panel.addEventListener('click',async event=>{
        const button=event.target.closest('button');if(!button||button.disabled)return;
        message='';const index=active,step=steps[index];
        if(button.hasAttribute('data-frogger-add-color')){
          const input=find(panel,'[data-frogger-new-color]'),name=input.value.trim();
          if(!validName(name))message='Enter a valid color name.';
          else{const existing=step.colors.find(color=>normalize(color)===normalize(name));if(!existing)step.colors.push(name);step.selected.add(existing||name);input.value='';}
        }else if(button.hasAttribute('data-frogger-remove-keyword')){step.custom.splice(Number(button.dataset.froggerRemoveKeyword),1);
        }else if(button.hasAttribute('data-frogger-step'))active=Number(button.dataset.froggerStep);
        else if(button.hasAttribute('data-frogger-chain')){steps.push(newStep());active=steps.length-1;}
        else if(button.hasAttribute('data-frogger-view'))step.preview=button.dataset.froggerView;
        else if(button.hasAttribute('data-frogger-download')){try{const result=await window.GorgonFroggerDrive.exportDevice(step.destination);message=result.method==='share'?'Save/share sheet opened. Sorted results remain available here.':'ZIP download started. Open it in Files to extract the sorted folders.';}catch(error){message=error.name==='AbortError'?'Save cancelled. Sorted images are still ready.':error.message;}}
        else if(button.hasAttribute('data-frogger-slide-by'))step.slide+=Number(button.dataset.froggerSlideBy);
        else if(button.hasAttribute('data-frogger-folder')){
          const key=button.dataset.froggerFolder;
          try{
            if(key==='source'){
              const choice=await window.GorgonFroggerDrive.chooseSource(()=>{pending=index;picker.value='';picker.setAttribute('webkitdirectory','');picker.multiple=true;picker.click();});
              if(choice?.native)await loadSource(index,choice);
              if(choice?.provider==='drive'){const folder=await window.GorgonFroggerDrive.chooseFolder('source');if(folder)await loadSource(index,folder);}
            }else{
              let folder=await window.GorgonFroggerDrive.chooseDestination('destination',null,step.destination);
              if(folder?.provider==='device-save'){const saved=await folder.saving;message=saved.method==='share'?'Files save sheet opened. Sorted results remain available here.':'ZIP download started. Open it in Files to extract the sorted folders.';folder=null;}
              if(folder?.provider==='drive')folder=await window.GorgonFroggerDrive.chooseFolder('destination');
              if(folder&&realDestination(folder))setFolder(index,key,folder);
            }
          }catch(error){message=error.name==='AbortError'?'Save cancelled. Sorted images are still ready.':error.message;}
        }else if(button.hasAttribute('data-frogger-run')){
          running=true;render();
          try{
            if(!ready())throw Error('Choose a source, sort criteria and a real destination for every operation.');
            for(let i=0;i<steps.length;i++){
              active=i;const current=steps[i],source=sourceFor(i);
              const files=i===0?source.files:await window.GorgonFroggerDrive.readFolder(source);
              if(!files.length||files.length>20||files.reduce((sum,file)=>sum+file.size,0)>8*1024*1024)throw Error('Choose 1 to 20 images totaling at most 8 MiB.');
              message='Operation '+(i+1)+' / '+steps.length+': sorting…';render();
              const result=await window.GorgonFroggerDrive.sort(files,criteria(current),!!current.destination.export);
              const progress=(done,total)=>{message='Operation '+(i+1)+' / '+steps.length+': saved '+done+' / '+total;render();};
              if(current.destination.drive)await window.GorgonFroggerDrive.save(result,current.destination,progress);
              else await window.GorgonFroggerDrive.saveDevice(result,current.destination,progress);
              release(current.destination);current.destination.files=outputFiles(result);current.destination.entries=entriesFor(current.destination.files);
              current.preview='destination';
            }
            message=steps.some(step=>step.destination.export)?'Sorted '+steps.length+' operation'+(steps.length===1?'':'s')+'. Choose Destination → Device → Save to Files to choose a folder.':'Completed '+steps.length+' operation'+(steps.length===1?'':'s')+'.';
          }catch(error){message=error.message;}finally{running=false;}
        }
        render();
      });
    }
    scene.addEventListener('gorgon-command',event=>{event.detail.report('Frogger Sort runs directly. Choose source, destination and criteria, then Run Sort.');});
    render();
  }
})();
