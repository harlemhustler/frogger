(() => {
  const defaultSortColors = ["Baby Blue", "Black", "Burnt Brown", "Burnt Orange", "Deep Moss Green", "Deep Purple", "Gold", "Grey", "Lavender", "Navy Blue", "Pink", "Red", "Soft Olive", "Teal", "White", "Yellow", "aliceblue", "antiquewhite", "aqua", "aquamarine", "azure", "beige", "bisque", "blanchedalmond", "blue", "blueviolet", "brown", "burlywood", "cadetblue", "chartreuse", "chocolate", "coral", "cornflowerblue", "cornsilk", "crimson", "cyan", "darkblue", "darkcyan", "darkgoldenrod", "darkgray", "darkgreen", "darkgrey", "darkkhaki", "darkmagenta", "darkolivegreen", "darkorange", "darkorchid", "darkred", "darksalmon", "darkseagreen", "darkslateblue", "darkslategray", "darkslategrey", "darkturquoise", "darkviolet", "deeppink", "deepskyblue", "dimgray", "dimgrey", "dodgerblue", "firebrick", "floralwhite", "forestgreen", "fuchsia", "gainsboro", "ghostwhite", "goldenrod", "gray", "green", "greenyellow", "honeydew", "hotpink", "indianred", "indigo", "ivory", "khaki", "lavenderblush", "lawngreen", "lemonchiffon", "lightblue", "lightcoral", "lightcyan", "lightgoldenrodyellow", "lightgray", "lightgreen", "lightgrey", "lightpink", "lightsalmon", "lightseagreen", "lightskyblue", "lightslategray", "lightslategrey", "lightsteelblue", "lightyellow", "lime", "limegreen", "linen", "magenta", "maroon", "mediumaquamarine", "mediumblue", "mediumorchid", "mediumpurple", "mediumseagreen", "mediumslateblue", "mediumspringgreen", "mediumturquoise", "mediumvioletred", "midnightblue", "mintcream", "mistyrose", "moccasin", "navajowhite", "navy", "oldlace", "olive", "olivedrab", "orange", "orangered", "orchid", "palegoldenrod", "palegreen", "paleturquoise", "palevioletred", "papayawhip", "peachpuff", "peru", "plum", "powderblue", "purple", "rebeccapurple", "rosybrown", "royalblue", "saddlebrown", "salmon", "sandybrown", "seagreen", "seashell", "sienna", "silver", "skyblue", "slateblue", "slategray", "slategrey", "snow", "springgreen", "steelblue", "tan", "thistle", "tomato", "turquoise", "violet", "wheat", "whitesmoke", "yellowgreen"];
  const normalize = value => value.trim().toLowerCase().replace(/[_-]+/g,' ').replace(/\s+/g,' ');
  const validName = name => name && name.length <= 80 && !/[\\/:*?"<>|\x00-\x1f]/.test(name) && !name.startsWith('.') && !['unsorted','no bg'].includes(normalize(name));
  const parse = value => value.split(/[,\n]+/).map(s=>s.trim()).filter(Boolean);
  for (const scene of document.querySelectorAll('[data-scene="frogger"]')) {
    const panels = [...scene.querySelectorAll('.gorgon-frogger')];
    const newStep = () => ({operation:'sort', mode:'color', colors:[...defaultSortColors], selected:new Set(defaultSortColors), custom:'', source:null, destination:null, preview:null, slide:0});
    const steps = [newStep()];
    let active=0, running=false, message='', sourceRevision=0;
    const find=(panel, selector)=>panel.querySelector(selector);
    const sourceFor=index=>index ? steps[index-1].destination : steps[0].source;
    const criteria=step=>step.mode==='custom' ? parse(step.custom) : step.colors.filter(color=>step.selected.has(color));
    const valid=step=>{const names=criteria(step);return names.length>0&&names.every(validName)&&new Set(names.map(normalize)).size===names.length;};
    const realDestination=folder=>!!(folder?.drive&&folder.id||folder?.device&&folder.handle);
    const ready=()=>!!steps[0].source&&!steps[0].source.loading&&steps[0].source.files?.length&&steps.every(step=>step.operation==='sort'&&valid(step)&&realDestination(step.destination));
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
        find(panel,'[data-frogger-sort-color]').open=step.mode==='color';
        find(panel,'[data-frogger-sort-custom]').open=step.mode==='custom';
        const custom=find(panel,'[data-frogger-custom-keywords]');
        if(document.activeElement!==custom)custom.value=step.custom;
        find(panel,'[data-frogger-criteria-status]').textContent=valid(step)?criteria(step).length+' '+(step.mode==='color'?'colors':'keywords')+' selected.':'Choose at least one valid '+(step.mode==='color'?'color.':'keyword.');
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
        for(const input of panel.querySelectorAll('[data-frogger-custom-keywords],[data-frogger-new-color],[data-frogger-add-color],[data-frogger-operation]'))input.disabled=running;
        const folder=step.preview==='source'?source:step.preview==='destination'?step.destination:null;
        const entries=folder?.entries||[];step.slide=Math.min(step.slide,Math.max(0,entries.length-1));
        find(panel,'[data-frogger-folder-title]').textContent=folder?.name||'Folder contents';
        find(panel,'[data-frogger-folder-status]').textContent=message|| (source?.loading?'Loading source images…':!source?'Choose a source folder.':!step.destination?'Choose a destination folder.':!valid(step)?'Choose your sort criteria.':'Ready.');
        find(panel,'[data-frogger-slide]').textContent=entries[step.slide]?.name||'';
        find(panel,'[data-frogger-position]').textContent=entries.length?(step.slide+1)+' / '+entries.length:'0 / 0';
        find(panel,'[data-frogger-slide-by="-1"]').disabled=step.slide===0;find(panel,'[data-frogger-slide-by="1"]').disabled=step.slide+1>=entries.length;
        find(panel,'[data-frogger-download]').hidden=true;
        const help=panel.querySelector('.frogger-run-controls > small');if(help)help.textContent='Existing matching folders first, then missing folders. Up to 20 images / 8 MiB per operation.';
      }
    }
    function setFolder(index,key,folder,files=[]){
      steps[index][key]={...folder,files,entries:files.map(file=>({name:file.name,directory:false}))};
      steps[index].preview=key;steps[index].slide=0;message='';render();
    }
    async function loadSource(index,folder){
      const revision=++sourceRevision;
      setFolder(index,'source',{...folder,loading:true});
      try{
        const files=await window.GorgonFroggerDrive.readSource(folder);
        if(revision!==sourceRevision)return;
        setFolder(index,'source',folder,files);
      }catch(error){if(revision===sourceRevision){steps[index].source.loading=false;message=error.message;render();}}
    }
    for(const panel of panels){
      const field=find(panel,'[data-frogger-criteria]');
      field.innerHTML='<legend>Sort By</legend><div class="frogger-sort-dropdowns"><details data-frogger-sort-color open><summary>Color</summary><div data-frogger-color-list></div><div class="frogger-add-color"><input data-frogger-new-color aria-label="Missing color" placeholder="Add a missing color" maxlength="80"><button type="button" data-frogger-add-color>Add color</button></div></details><details data-frogger-sort-custom><summary>Custom</summary><label>Keywords in file titles<textarea data-frogger-custom-keywords placeholder="One keyword or phrase per line" rows="4"></textarea></label><small>Separate keywords with a new line or comma. Each match uses that keyword as its folder name.</small></details></div><p data-frogger-criteria-status role="status"></p>';
      const run=find(panel,'[data-frogger-run]'), chain=find(panel,'[data-frogger-chain]');
      const actions=document.createElement('div');actions.className='frogger-execution-actions';run.before(actions);actions.append(run,chain);
      const picker=find(panel,'[data-frogger-picker]');let pending=null;
      picker.addEventListener('change',()=>{
        if(pending===null)return;const files=[...picker.files].filter(file=>/\.(png|jpe?g|webp)$/i.test(file.name));
        if(files.length){sourceRevision++;setFolder(pending,'source',{name:files[0].webkitRelativePath?.split('/')[0]||'Device images',device:true},files);}
        pending=null;
      });
      for(const mode of ['color','custom'])find(panel,'[data-frogger-sort-'+mode+'] summary').addEventListener('click',event=>{
        event.preventDefault();if(running)return;steps[active].mode=mode;message='';render();
      });
      panel.addEventListener('input',event=>{
        if(event.target.hasAttribute('data-frogger-custom-keywords')){steps[active].custom=event.target.value;steps[active].mode='custom';message='';render();}
      });
      panel.addEventListener('change',event=>{
        if(event.target.hasAttribute('data-frogger-color')){const step=steps[active],color=event.target.dataset.froggerColor;event.target.checked?step.selected.add(color):step.selected.delete(color);step.mode='color';message='';render();}
        if(event.target.hasAttribute('data-frogger-operation')){steps[active].operation=event.target.value;render();}
      });
      panel.addEventListener('click',async event=>{
        const button=event.target.closest('button');if(!button||button.disabled)return;
        message='';const index=active,step=steps[index];
        if(button.hasAttribute('data-frogger-add-color')){
          const input=find(panel,'[data-frogger-new-color]'),name=input.value.trim();
          if(!validName(name))message='Enter a valid color name.';
          else{const existing=step.colors.find(color=>normalize(color)===normalize(name));if(!existing)step.colors.push(name);step.selected.add(existing||name);step.mode='color';input.value='';}
        }else if(button.hasAttribute('data-frogger-step'))active=Number(button.dataset.froggerStep);
        else if(button.hasAttribute('data-frogger-chain')){steps.push(newStep());active=steps.length-1;}
        else if(button.hasAttribute('data-frogger-view'))step.preview=button.dataset.froggerView;
        else if(button.hasAttribute('data-frogger-slide-by'))step.slide+=Number(button.dataset.froggerSlideBy);
        else if(button.hasAttribute('data-frogger-folder')){
          const key=button.dataset.froggerFolder;
          try{
            if(key==='source'){
              const choice=await window.GorgonFroggerDrive.chooseSource(()=>{pending=index;picker.value='';picker.setAttribute('webkitdirectory','');picker.multiple=true;picker.click();});
              if(choice?.provider==='drive'){const folder=await window.GorgonFroggerDrive.chooseFolder('source');if(folder)await loadSource(index,folder);}
            }else{
              let folder=await window.GorgonFroggerDrive.chooseDestination();
              if(folder?.provider==='drive')folder=await window.GorgonFroggerDrive.chooseFolder('destination');
              if(folder&&realDestination(folder))setFolder(index,key,folder);
            }
          }catch(error){message=error.message;}
        }else if(button.hasAttribute('data-frogger-run')){
          running=true;render();
          try{
            if(!ready())throw Error('Choose a source, sort criteria and a real destination for every operation.');
            for(let i=0;i<steps.length;i++){
              active=i;const current=steps[i],source=sourceFor(i);
              const files=i===0?source.files:await window.GorgonFroggerDrive.readFolder(source);
              if(!files.length||files.length>20||files.reduce((sum,file)=>sum+file.size,0)>8*1024*1024)throw Error('Choose 1 to 20 images totaling at most 8 MiB.');
              message='Operation '+(i+1)+' / '+steps.length+': sorting…';render();
              const result=await window.GorgonFroggerDrive.sort(files,criteria(current));
              const progress=(done,total)=>{message='Operation '+(i+1)+' / '+steps.length+': saved '+done+' / '+total;render();};
              if(current.destination.drive)await window.GorgonFroggerDrive.save(result,current.destination,progress);
              else await window.GorgonFroggerDrive.saveDevice(result,current.destination,progress);
              current.destination.files=files;current.destination.entries=result.outputFiles.map(file=>({name:file.path,directory:false}));
              current.preview='destination';
            }
            message='Completed '+steps.length+' operation'+(steps.length===1?'':'s')+'.';
          }catch(error){message=error.message;}finally{running=false;}
        }
        render();
      });
    }
    scene.addEventListener('gorgon-command',event=>{event.detail.report('Frogger Sort runs directly. Choose source, destination and criteria, then Run Sort.');});
    render();
  }
})();
