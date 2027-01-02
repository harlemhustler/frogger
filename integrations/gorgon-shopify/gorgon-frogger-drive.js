/* Google Drive connection for the tablet-friendly Frogger destination. */
(() => {
  const browserStyle = document.createElement('style');
  browserStyle.textContent = "\ndialog.frogger-browser{box-sizing:border-box!important;width:calc(100% - 24px)!important;max-width:680px!important;max-height:90vh!important;max-height:90dvh!important;margin:auto!important;padding:16px!important;border:1px solid #567367!important;border-radius:8px!important;background:#103d30!important;color:#f3f4ef!important;font:16px/1.4 Arial,sans-serif!important;text-align:left!important;overflow:auto!important;box-shadow:0 12px 40px #0004!important}\ndialog.frogger-browser::backdrop{background:#0007}\n.frogger-browser *{box-sizing:border-box!important;letter-spacing:normal!important;text-transform:none!important}\n.frogger-browser h2{margin:0 0 12px!important;font:600 18px/1.4 Arial,sans-serif!important;color:#f3f4ef!important}\n.frogger-browser button{appearance:none!important;display:inline-flex!important;align-items:center!important;justify-content:flex-start!important;min-height:44px!important;width:auto!important;max-width:100%!important;margin:0!important;padding:10px 12px!important;border:1px solid #567367!important;border-radius:4px!important;background:#103d30!important;color:#f3f4ef!important;font:400 14px/1.4 Arial,sans-serif!important;white-space:normal!important;overflow-wrap:anywhere!important;box-shadow:none!important;cursor:pointer!important}\n.frogger-browser button:hover{background:#1a4b3b!important}\n.frogger-browser button:disabled{opacity:.45!important;cursor:default!important}\n.frogger-browser button:focus-visible,.frogger-browser input:focus-visible{outline:2px solid #c9a84f!important;outline-offset:2px!important}\n.frogger-browser .frogger-browser-nav{display:flex!important;flex-wrap:wrap!important;gap:4px!important;margin:0 0 12px!important;padding:0 0 12px!important;border-bottom:1px solid #567367!important}\n.frogger-browser .frogger-browser-search{display:flex!important;gap:8px!important;margin:0 0 12px!important}\n.frogger-browser input{appearance:none!important;min-width:0!important;width:100%!important;flex:1!important;min-height:44px!important;margin:0!important;padding:10px!important;border:1px solid #567367!important;border-radius:4px!important;background:#103d30!important;color:#f3f4ef!important;font:16px/1.4 Arial,sans-serif!important}\n.frogger-browser .frogger-browser-path{display:flex!important;flex-wrap:wrap!important;gap:4px!important;align-items:center!important;margin:0 0 8px!important;font-size:14px!important;overflow-wrap:anywhere!important}\n.frogger-browser-path button{border:0!important;padding:6px!important;color:#e5c771!important;min-height:44px!important}\n.frogger-browser-path button+button:before{content:' / ';color:#b9c9be;margin-right:8px}\n.frogger-browser .frogger-browser-rows{display:flex!important;flex-direction:column!important;gap:0!important;min-height:100px!important;max-height:38vh!important;overflow:auto!important;border:1px solid #567367!important;border-radius:4px!important;margin:0!important}\n.frogger-browser-rows button{flex-shrink:0!important;width:100%!important;border:0!important;border-bottom:1px solid #567367!important;border-radius:0!important;text-align:left!important}\n.frogger-browser-rows button:before{content:'';display:block;flex:0 0 18px;width:18px;height:13px;margin-right:12px;border:1px solid #b9c9be;border-radius:2px;background:#1a4b3b}\n.frogger-browser .frogger-browser-status{margin:10px 0!important;color:#b9c9be!important;font:14px/1.4 Arial,sans-serif!important;overflow-wrap:anywhere!important}\n.frogger-browser .frogger-browser-actions{display:flex!important;flex-wrap:wrap!important;justify-content:flex-end!important;gap:8px!important;padding-top:12px!important;border-top:1px solid #567367!important;margin-top:12px!important}\n.frogger-browser-actions button:first-child{background:#c9a84f!important;border-color:#c9a84f!important;color:#103d30!important}\ndialog.frogger-provider{max-width:400px!important;display:revert!important}\n.frogger-provider>button{margin:4px!important}\n";
  browserStyle.textContent+='.frogger-browser [hidden]{display:none!important}.frogger-browser select{appearance:auto!important;min-height:44px!important;min-width:0!important;max-width:100%!important;background:#103d30!important;color:#f3f4ef!important;border:1px solid #567367!important;border-radius:4px!important;padding:8px!important;font:14px Arial,sans-serif!important}.frogger-browser-nav>form{flex-basis:100%;flex-wrap:wrap}';
  browserStyle.textContent+='.gorgon-frogger .frogger-variant-settings[hidden]{display:none!important}.gorgon-frogger .frogger-variant-settings:not([hidden]){display:flex;gap:8px;flex-wrap:wrap;margin:8px 0}.frogger-variant-settings label{max-width:100%;font-size:13px}.frogger-variant-settings select{max-width:100%;min-height:36px;background:#103d30;color:#e5c771;border:1px solid #567367;border-radius:4px}.frogger-variant-settings input[type=color]{width:44px;height:36px;padding:2px}';
  document.head.append(browserStyle);
  const criteriaStyle=document.createElement('style');
  criteriaStyle.textContent='.gorgon-frogger .frogger-sort-dropdowns{display:grid;grid-template-columns:1fr 1fr;gap:12px}.gorgon-frogger .frogger-sort-dropdowns details{min-width:0;border:1px solid #567367;border-radius:6px;padding:12px;background:#103d30;color:#f3f4ef}.gorgon-frogger .frogger-sort-dropdowns summary{cursor:pointer;color:#e5c771;font-weight:600;min-height:32px}.gorgon-frogger [data-frogger-color-list]{display:grid!important;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:8px!important;max-height:280px;overflow:auto;margin:12px 0}.gorgon-frogger [data-frogger-color-list] label{display:flex!important;align-items:center;gap:8px;margin:0!important;min-height:36px;font-size:14px}.gorgon-frogger [data-frogger-color-list] input{appearance:auto!important;width:18px!important;height:18px!important;min-height:0!important;flex:0 0 18px;accent-color:#c9a84f;margin:0!important}.gorgon-frogger .frogger-add-color{display:flex;gap:8px;flex-wrap:wrap}.gorgon-frogger .frogger-add-color input{min-width:100px;flex:1}.gorgon-frogger [data-frogger-custom-keywords]{width:100%;margin:10px 0;padding:10px;box-sizing:border-box;background:#103d30;color:#fff;border:1px solid #567367;border-radius:4px;font:16px/1.4 Arial,sans-serif}.gorgon-frogger .frogger-execution-actions{display:flex!important;flex-wrap:wrap;gap:10px;grid-column:1/-1}.gorgon-frogger .frogger-execution-actions button{width:auto!important;min-width:100px}.gorgon-frogger .frogger-sort-dropdowns small{display:block}@media(max-width:640px){.gorgon-frogger .frogger-sort-dropdowns{grid-template-columns:1fr}.gorgon-frogger [data-frogger-color-list]{grid-template-columns:repeat(2,minmax(0,1fr))}}';
  criteriaStyle.textContent += '.gorgon-frogger .frogger-sort-option{min-width:0}.gorgon-frogger .frogger-category{display:flex!important;align-items:center;gap:8px;min-height:44px;margin:0 0 6px!important;font-weight:600;color:#e5c771}.gorgon-frogger .frogger-category input{appearance:auto!important;width:18px!important;height:18px!important;min-height:0!important;flex:0 0 18px;accent-color:#c9a84f;margin:0!important}.gorgon-frogger .frogger-keyword-entry{display:flex;align-items:center;gap:8px;margin:12px 0}.gorgon-frogger .frogger-keyword-entry input{min-width:0;flex:1;width:auto!important;margin:0!important;min-height:44px}.gorgon-frogger .frogger-keyword-entry button{flex:0 0 auto;width:auto!important;min-height:44px!important;height:44px!important}.gorgon-frogger [data-frogger-keyword-list]{list-style:none;margin:8px 0;padding:0;display:flex;flex-wrap:wrap;gap:8px}.gorgon-frogger [data-frogger-keyword-list] li{display:flex;align-items:center;gap:8px;padding:4px 8px;border:1px solid #567367;border-radius:4px;overflow-wrap:anywhere;max-width:100%}.gorgon-frogger [data-frogger-keyword-list] button{width:auto!important;min-width:32px;min-height:32px;padding:4px 8px}';
  criteriaStyle.textContent+='.gorgon-frogger [data-frogger-color-list] input[type=color]{width:30px!important;height:26px!important;flex:0 0 30px}.gorgon-frogger [data-frogger-input-branch]{width:100%;min-width:0}.gorgon-frogger .frogger-folder{min-width:0}.gorgon-frogger [hidden]{display:none!important}';
  criteriaStyle.textContent+='.gorgon-frogger [data-frogger-color-list] label.is-selected{background:#28513f;box-shadow:inset 0 0 0 1px #c9a84f;border-radius:4px}';
  criteriaStyle.textContent+='.gorgon-frogger .frogger-chain-progress{grid-column:1/-1;width:100%;min-width:0;margin:8px 0;padding:4px 0;color:var(--gold,#c9a84f)}.gorgon-frogger .frogger-progress-heading{display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:12px}.gorgon-frogger .frogger-progress-rail{position:relative;margin:12px 10px;height:14px}.gorgon-frogger .frogger-progress-track{height:14px;border:1px solid var(--gold,#c9a84f);border-radius:4px;background:var(--emerald,#206c50);overflow:hidden}.gorgon-frogger [data-frogger-progress-fill]{height:100%;width:0;background:var(--serpent,#2e8b57);transition:width .2s ease}.gorgon-frogger [data-frogger-progress-checkpoints]{position:absolute;inset:0;list-style:none;margin:0;padding:0}.gorgon-frogger [data-frogger-progress-checkpoints] li{position:absolute;top:50%;margin:0;padding:0;transform:translate(-50%,-50%)}.gorgon-frogger .frogger-progress-diamond{display:flex;align-items:center;justify-content:center;width:16px;height:16px;background:var(--emerald,#206c50);border:1px solid var(--gold,#c9a84f);transform:rotate(45deg);color:var(--gold,#c9a84f)}.gorgon-frogger .frogger-progress-diamond b{display:block;font:700 9px Arial,sans-serif;transform:rotate(-45deg)}.gorgon-frogger li.is-complete .frogger-progress-diamond{background:var(--gold,#c9a84f);color:#05281d}.gorgon-frogger li.is-current .frogger-progress-diamond{box-shadow:0 0 6px #c9a84f}.gorgon-frogger [data-frogger-progress-phase]{display:block;font-size:11px;overflow-wrap:anywhere;color:#d6dfd8}@media(prefers-reduced-motion:reduce){.gorgon-frogger [data-frogger-progress-fill]{transition:none}}';
  document.head.append(criteriaStyle);
  browserStyle.textContent+='dialog.frogger-browser:not(.frogger-provider){display:flex!important;flex-direction:column!important;height:90dvh!important;overflow:hidden!important}.frogger-browser>h2,.frogger-browser>.frogger-browser-nav,.frogger-browser>.frogger-browser-search,.frogger-browser>.frogger-browser-path,.frogger-browser>.frogger-browser-status,.frogger-browser>.frogger-browser-actions{flex-shrink:0!important}.frogger-browser .frogger-browser-rows{flex:1 1 auto!important;min-height:80px!important;max-height:none!important;overflow-y:scroll!important;scrollbar-gutter:stable;scrollbar-width:thin;scrollbar-color:#c9a84f #103d30}.frogger-browser-account{font-size:12px;overflow-wrap:anywhere;align-self:center}.gorgon-frogger [data-frogger-folder-title]{display:flex;flex-wrap:wrap;align-items:baseline;gap:8px;overflow-wrap:anywhere}.gorgon-frogger [data-frogger-folder-title] small{font-size:12px;font-weight:400;overflow-wrap:anywhere}.gorgon-frogger [data-frogger-slide]{display:flex;flex-direction:column;gap:8px;min-height:0;overflow:hidden}.gorgon-frogger [data-frogger-slide] img{width:100%;max-width:100%;height:clamp(100px,32dvh,420px);max-height:100%;flex:1 1 auto;min-height:0;object-fit:contain}.gorgon-frogger [data-frogger-slide] span{flex:none;font-size:12px;overflow-wrap:anywhere}';
  const shortcutType='application/vnd.google-apps.shortcut';
  const folderFilter="(mimeType = 'application/vnd.google-apps.folder' or mimeType = 'application/vnd.google-apps.shortcut')";
  const isFolder=item=>item.mimeType===folderType||(item.mimeType===shortcutType&&item.shortcutDetails?.targetMimeType===folderType);
  const metadata=new Map();let driveRootId='';
  async function folderPath(info){const names=[info.name],seen=new Set([info.id]);let parent=info.parents?.[0],partial=false;while(parent&&names.length<64){if(seen.has(parent)){partial=true;break;}seen.add(parent);try{let item=metadata.get(parent);if(!item){item=await request('/files/'+encodeURIComponent(parent)+'?fields=id,name,parents&supportsAllDrives=true');metadata.set(item.id,item);}names.unshift(item.name);parent=item.parents?.[0];}catch{partial=true;break;}}return (partial||parent?'Drive / … / ':'')+names.join(' / ');}
  const scope = 'https://www.googleapis.com/auth/drive';
  const api = 'https://www.googleapis.com/drive/v3';
  const folderType = 'application/vnd.google-apps.folder';
  let token = '', expires = 0, client, loading, authorizationReject;
  const quote = value => String(value).replace(/\\/g, '\\\\').replace(/'/g, "\\'");
  async function responseData(response) {
    if (response.status === 401) {
      token = '';
      throw Error('Google Drive access expired. Choose the destination again to reconnect.');
    }
    const value = await response.json();
    if (!response.ok) {
      const reason = value.error?.errors?.[0]?.reason;
      if (reason === 'accessNotConfigured' || reason === 'serviceDisabled') {
        throw Error('The Google Drive API must be enabled for GORGON’s Google app.');
      }
      throw Error(value.error?.message || 'Google Drive could not complete this request.');
    }
    return value;
  }
  async function request(path, options = {}) {
    if (!token || Date.now() >= expires) throw Error('Choose a Google Drive folder to connect first.');
    const headers = new Headers(options.headers || {});
    headers.set('Authorization', 'Bearer ' + token);
    return responseData(await fetch(api + path, {...options, headers, credentials: 'omit'}));
  }
  async function list(query, orderBy = 'name') {
    const files = [],seen=new Set(),pages=new Set();
    let pageToken = '';
    do {
      const params = new URLSearchParams({
        q: query + ' and trashed = false', spaces: 'drive', pageSize: '1000', corpora:'user',
        fields: 'nextPageToken,incompleteSearch,files(id,name,mimeType,parents,shortcutDetails(targetId,targetMimeType),sha256Checksum,appProperties,capabilities(canAddChildren))',
        supportsAllDrives: 'true', includeItemsFromAllDrives: 'true', orderBy,
      });
      if (pageToken) params.set('pageToken', pageToken);
      const page = await request('/files?' + params);
      if(page.incompleteSearch)throw Error('Drive returned an incomplete listing. Open My Drive or search a specific folder.');
      for(const file of page.files||[])if(!seen.has(file.id)){seen.add(file.id);files.push(file);metadata.set(file.id,file);}
      pageToken = page.nextPageToken || '';if(pageToken&&pages.has(pageToken))throw Error('Drive repeated a page. Reopen the folder to retry.');if(pageToken)pages.add(pageToken);
    } while (pageToken);
    return files;
  }
  async function prepare() {
    if (client) return;
    if (!loading) loading = (async () => {
      if (!window.google?.accounts?.oauth2) {
        await new Promise((resolve, reject) => {
          const script = document.createElement('script');
          script.src = 'https://accounts.google.com/gsi/client';
          script.onload = resolve;
          script.onerror = () => reject(Error('Google authorization could not load. Please retry.'));
          document.head.append(script);
        });
      }
      const result = await fetch('https://g0rg0n1t3-auth.gorgon-dashboard.workers.dev/api/auth/challenge', {
        method: 'POST', credentials: 'omit',
      });
      const config = await result.json();
      if (!result.ok || !config.clientId) throw Error('GORGON Google configuration is unavailable.');
      client = window.google.accounts.oauth2.initTokenClient({
        client_id: config.clientId, scope, include_granted_scopes: false,
        callback() {},
        error_callback() { authorizationReject?.(Error('Google sign-in closed. Tap Google Drive to retry.')); },
      });
    })().catch(error => { loading = null; throw error; });
    await loading;
  }
  function authorize(force=false) {
    if (!force && token && Date.now() < expires) return Promise.resolve();
    return new Promise((resolve, reject) => {
      authorizationReject = reject;
      client.callback = result => {
        if (result.error || !result.access_token) {
          reject(Error('Google Drive authorization was not completed.'));
          return;
        }
        if (!window.google.accounts.oauth2.hasGrantedAllScopes(result, scope)) {
          reject(Error('Allow Drive access to browse folders and save sorted images.'));
          return;
        }
        metadata.clear();driveRootId='';
        token = result.access_token;
        expires = Date.now() + Math.max(0, Number(result.expires_in) - 60) * 1000;
        resolve();
      };
      client.error_callback = () => reject(Error('Google sign-in closed. Tap Google Drive to retry.'));
      client.requestAccessToken({prompt: 'select_account'});
    });
  }
  function chooseFolder(kind = 'destination', options = {}) {
    return new Promise(resolve => {
      const dialog = document.createElement('dialog');
      dialog.setAttribute('aria-label','Choose Google Drive '+kind+(options.files?' file':' folder'));
      dialog.className = 'frogger-browser';
      const title = document.createElement('h2');
      title.textContent = options.imagesOnly?'Source image':options.files?'Source file':kind === 'source' ? 'Source folder' : 'Destination folder';
      const status = document.createElement('p');
      status.setAttribute('role', 'status');
      status.className = 'frogger-browser-status';
      const location = document.createElement('nav');
      location.className = 'frogger-browser-path';
      location.setAttribute('aria-label', 'Folder path');
      const rows = document.createElement('div');
      rows.className = 'frogger-browser-rows';
      const actions = document.createElement('div');
      actions.className = 'frogger-browser-actions';
      function button(label, action) {
        const element = document.createElement('button');
        element.type = 'button';
        element.textContent = label;

        element.addEventListener('click', action);
        return element;
      }
      let current, selectedFile=null, stack = [], busy = false, revision = 0, lastCollection=null;
      const imageFile=item=>!isFolder(item)&&item.mimeType!==shortcutType&&(!options.imagesOnly||/\.(png|jpe?g|webp)$/i.test(item.name));
      const visibleFilter=options.files?"(mimeType != 'application/vnd.google-apps.folder' or "+folderFilter+')':folderFilter;
      let sortOrder='name';
      const navigation = document.createElement('div');
      navigation.className = 'frogger-browser-nav';
      const search = document.createElement('form');
      search.className = 'frogger-browser-search';
      const query = document.createElement('input');
      query.type = 'search';
      query.placeholder = options.imagesOnly?'Search Drive images and folders':options.files?'Search Drive files and folders':'Search all Drive folders';
      query.setAttribute('aria-label',options.files?'Search Drive files and folders':'Search all Drive folders');

      const searchButton = button('Search', () => {});
      searchButton.type = 'submit';
      search.append(query, searchButton);
      function showRows(children) {
        rows.replaceChildren(...children.filter(item=>isFolder(item)||options.files&&imageFile(item)).map(child=>button(child.name,async()=>{if(isFolder(child))return browse(child);busy=true;use.disabled=true;try{const path=await folderPath(child);selectedFile={...child,drive:true,driveFile:true,path};status.textContent='Selected file: '+child.name;use.disabled=false;}catch(error){status.textContent=error.message;}finally{busy=false;}})));
      }
      async function collection(label, filter, order = sortOrder) {
        lastCollection={label,filter};
        const version = ++revision;
        busy = true;
        current = null;selectedFile=null;up.disabled=true;newFolder.disabled=true;
        stack = [];
        use.disabled = true;
        location.textContent = label;
        status.textContent = 'Loading folders…';
        rows.replaceChildren();
        try {
          const children = (await list(visibleFilter + (filter ? ' and ' + filter : ''), order)).filter(item=>isFolder(item)||options.files&&imageFile(item));
          if (version !== revision || !dialog.open) return;
          showRows(children);
          status.textContent = children.length ? children.length+' folders. Scroll the list to see all folders.' : 'No folders found here.';
        } catch (error) {
          if (version === revision) status.textContent = error.message;
        } finally { if (version === revision) busy = false; }
      }
      const account=document.createElement('span');account.className='frogger-browser-account';
      async function accountLabel(){try{const info=await request('/about?fields=user(emailAddress,displayName)');if(dialog.open)account.textContent=info.user?.emailAddress||'Google Drive';}catch{account.textContent='Google Drive';}}
      navigation.append(
        button('My Drive', () => { stack = []; current = null; return browse({id:'root'}, false); }),
        button('Browse all', () => collection('All Drive folders', '')),
        button('Recents', () => collection('Recent folders', '', 'viewedByMeTime desc')),
        button('Shared with me', () => collection('Shared with me', 'sharedWithMe = true')),
        button('Starred', () => collection('Starred folders', 'starred = true')),
        button('Switch account', async()=>{try{await authorize(true);if(typeof window.dispatchEvent==='function')window.dispatchEvent(new Event('frogger-drive-account-changed'));stack=[];current=null;await accountLabel();await browse({id:'root'},false);}catch(error){status.textContent=error.message;}}),account
      );
      search.addEventListener('submit', event => {
        event.preventDefault();
        const term = query.value.trim();
        collection(term ? 'Search: ' + term : 'All Drive folders', term ? "name contains '" + quote(term) + "'" : '');
      });

      const up=button('Up',()=>{if(!busy&&current?.parents?.[0]){stack=[];return browse({id:current.parents[0]},false);}});up.disabled=true;
      const refresh=button('Refresh',()=>{if(busy)return;if(current)return browse(current,false);if(lastCollection)return collection(lastCollection.label,lastCollection.filter);});
      const newFolder=button('New Folder',()=>{createForm.hidden=!createForm.hidden;if(!createForm.hidden)folderName.focus?.();});newFolder.disabled=true;
      const sort=document.createElement('select');sort.setAttribute('aria-label','Sort folders');
      for(const [value,label] of [['name','Name A–Z'],['name desc','Name Z–A'],['modifiedTime desc','Recently modified']]){const option=document.createElement('option');option.value=value;option.textContent=label;sort.append(option);}
      sort.addEventListener('change',()=>{sortOrder=sort.value;if(current)return browse(current,false);if(lastCollection)return collection(lastCollection.label,lastCollection.filter);});
      const createForm=document.createElement('form');createForm.className='frogger-browser-search';createForm.hidden=true;
      const folderName=document.createElement('input');folderName.setAttribute('aria-label','New folder name');folderName.placeholder='New folder name';folderName.maxLength=80;
      const create=button('Create',()=>{});create.type='submit';const cancelCreate=button('Cancel new folder',()=>{createForm.hidden=true;folderName.value='';});createForm.append(folderName,create,cancelCreate);
      createForm.addEventListener('submit',async event=>{
        event.preventDefault();if(busy||!current||current.capabilities?.canAddChildren!==true)return;
        const name=folderName.value.trim();if(!name||name.length>80||/[\\/:*?"<>|\x00-\x1f]/.test(name)||name==='.'||name==='..'){status.textContent='Enter a valid folder name (up to 80 characters).';return;}
        busy=true;create.disabled=true;use.disabled=true;const parent=current.id;
        try{
          const existing=await list("'"+quote(parent)+"' in parents and mimeType = '"+folderType+"'");if(existing.some(item=>normalizeName(item.name)===normalizeName(name)))throw Error('A folder with that name already exists.');
          const made=await request('/files?supportsAllDrives=true&fields=id,name,mimeType,parents,capabilities(canAddChildren)',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name,mimeType:folderType,parents:[parent]})});
          if(!dialog.open)return;folderName.value='';createForm.hidden=true;metadata.set(made.id,made);busy=false;await browse(made);
        }catch(error){if(dialog.open){status.textContent=error.message;use.disabled=!!options.files||kind==='destination'&&current?.capabilities?.canAddChildren!==true;}}finally{busy=false;create.disabled=false;}
      });navigation.append(up,refresh,newFolder,sort,createForm);

      const use = button(options.files?'Select File':'Select Folder', () => {
        if(!busy&&(options.files?selectedFile:current)){resolve(options.files?selectedFile:current);dialog.close();}
      });
      use.disabled = true;
      const cancel = button('Cancel', () => dialog.close());
      actions.append(use, cancel);
      async function browse(folder, remember = true) {
        const version = ++revision;
        busy = true;
        use.disabled = true;
        status.textContent = options.files?'Loading files and folders…':'Loading folders…';newFolder.disabled=true;selectedFile=null;
        try {
          const target=folder.shortcutDetails?.targetId||folder.id;
          const info = await request('/files/' + encodeURIComponent(target) +
            '?fields=id,name,mimeType,parents,capabilities(canAddChildren)&supportsAllDrives=true');
          metadata.set(info.id,info);if(folder.id==='root')driveRootId=info.id;
          if (info.mimeType !== folderType) throw Error('Select a Drive folder.');
          const children = (await list("'" + quote(info.id) + "' in parents and "+visibleFilter,sortOrder)).filter(item=>isFolder(item)||options.files&&imageFile(item));
          const displayPath=await folderPath(info);
          if (version !== revision || !dialog.open) return;
          if (remember && current) stack.push(current);
          lastCollection=null;current = {...info, drive: true, path:displayPath};
          location.replaceChildren(...[...stack, current].map((item, index) =>
            button(item.name, () => {
              const path = [...stack, current];
              stack = path.slice(0, index);
              browse(item, false);
            })));
          showRows(children);
          status.textContent = children.length ? children.length+' folders. Scroll the list, open a subfolder, or select this folder.' : 'This folder has no subfolders. You can select it.';
          use.disabled = options.files||kind === 'destination' && info.capabilities?.canAddChildren !== true;
          if(options.files)status.textContent=options.imagesOnly?'Open a folder, then select a PNG, JPEG or WebP image.':'Open a folder, then select a file.';else if (use.disabled) status.textContent = 'You can view this folder, but cannot add files to it.';up.disabled=!info.parents?.length;newFolder.disabled=info.capabilities?.canAddChildren!==true;
        } catch (error) {
          status.textContent = error.message;
          use.disabled = true;
        } finally { if (version === revision) busy = false; }
      }
      dialog.addEventListener('close', () => { revision++; resolve(null); dialog.remove(); });
      dialog.append(title, navigation, search, location, rows, status, actions);
      document.body.append(dialog);
      dialog.showModal();
      if (token && Date.now() < expires) {browse({id:'root'}, false);accountLabel();}
      else status.textContent = 'Close this picker and tap Google Drive again to authorize.';
    });
  }
  async function readSource(folder, allFiles = false) {
    const images=[], visited=new Set();
    async function walk(id){
      if(visited.has(id))return;visited.add(id);
      for(const item of await list("'"+quote(id)+"' in parents")){
        if(item.mimeType===folderType){if(allFiles||normalizeName(item.name)!=='no bg')await walk(item.id);}
        else if(item.mimeType!==shortcutType&&(allFiles||/\.(png|jpe?g|webp)$/i.test(item.name)&&!/(?:^| )(?:nobg|no bg)$/.test(normalizeName(item.name.replace(/\.[^.]+$/,''))))){
          images.push({...item,parent:id});if(images.length>20)throw Error('Choose a source containing at most 20 files.');
        }
      }
    }
    if(folder.driveFile)images.push({...folder,parent:folder.parents?.[0]});else await walk(folder.id);
    if(!images.length)throw Error(allFiles?'This source folder contains no files.':'This source folder contains no supported images.');
    const files=[];let total=0;
    for(const image of images){
      const response=await fetch(api+'/files/'+encodeURIComponent(image.id)+'?alt=media&supportsAllDrives=true',{headers:{Authorization:'Bearer '+token},credentials:'omit'});
      if(!response.ok)await responseData(response);
      const blob=await response.blob();total+=blob.size;
      if(total>8*1024*1024)throw Error('Source images must total at most 8 MiB.');
      const file=new File([blob],image.name,{type:blob.type});file.froggerSource={id:image.id,parent:image.parent};files.push(file);
    }
    return files;
  }
  const normalizeName=value=>value.toLowerCase().replace(/[_-]+/g,' ').replace(/\s+/g,' ').trim();
  async function readFolder(folder, allFiles = false){
    if(folder.export)return folder.files||[];
    if(folder.native){
      const response=await window.FroggerNative.readFiles({directoryId:folder.id});
      return response.files.map(file=>new File([Uint8Array.from(atob(file.data),char=>char.charCodeAt(0))],file.name));
    }
    if(folder.drive)return readSource(folder,allFiles);
    const files=[];
    async function walk(handle){for await(const item of handle.values()){
      if(item.kind==='directory'){if(allFiles||normalizeName(item.name)!=='no bg')await walk(item);}
      else if(allFiles||/\.(png|jpe?g|webp)$/i.test(item.name)){files.push(await item.getFile());if(files.length>20)throw Error('Choose at most 20 images.');}
    }}
    await walk(folder.handle);return files;
  }
  async function ensureFolder(parent, name) {
    const found = await list("'" + quote(parent) + "' in parents and name = '" + quote(name) + "' and mimeType = '" + folderType + "'");
    if (found.length > 1) throw Error('Multiple "' + name + '" folders exist. Resolve them before saving.');
    if (found.length) return found[0].id;
    const created = await request('/files?supportsAllDrives=true&fields=id', {
      method:'POST', headers:{'Content-Type':'application/json'},
      body:JSON.stringify({name, mimeType:folderType, parents:[parent]}),
    });
    return created.id;
  }
  const isTextArtifact=file=>{const name=String(file.path||file.name||'').split('/').pop();return file.type==='text/plain'||/\.(txt|text|log)$/i.test(name)||/^(text|frogger[-_]report(?:\.json)?)$/i.test(name);};
  function cleanOutput(result){const files=result.outputFiles||[];const clean=files.filter(file=>!isTextArtifact(file));if(clean.length!==files.length){result.outputFiles=clean;delete result.archive;delete result.packagedResult;delete result.exportFile;delete result.exportFiles;}return result;}
  async function save(result, destination, progress) {
    cleanOutput(result);
    if (!destination?.drive || !destination.id) throw Error('Choose a Google Drive destination first.');
    if(destination.outputFormat==='zip'){const packed=await archiveResult(result);return save(packed,{...destination,outputFormat:'folder',current:false},progress);}
    result.driveReceipts ||= {};
    result.driveParents ||= {};
    const rootInfo = await request('/files/' + encodeURIComponent(destination.id) + '?fields=id,capabilities(canAddChildren)&supportsAllDrives=true');
    if (!rootInfo.capabilities?.canAddChildren) throw Error('You cannot save images in the selected Drive folder.');
    const existingFolders=result.flat?[]:await list("'"+quote(destination.id)+"' in parents and mimeType = '"+folderType+"'");
    const existingFor=name=>{
      const matches=existingFolders.filter(folder=>normalizeName(folder.name)===normalizeName(name));
      if(matches.length>1)throw Error('Multiple matching destination folders exist for '+name+'.');
      return matches[0];
    };
    const ordered=[...result.outputFiles].sort((a,b)=>Number(!!existingFor(b.path.split('/')[0]))-Number(!!existingFor(a.path.split('/')[0])));
    let saved = 0;
    for (const file of ordered) {
      const parts = file.path.split('/');
      if (parts.length !== 2 || parts.some(part => !part || part === '.' || part === '..')) throw Error('Invalid sorted output path.');
      const [color, name] = parts;
      const receiptKey = destination.id + '/' + file.path;
      const receipt = result.driveReceipts[receiptKey] ||= {};
      if (!receipt.saved) {
        const parentKey = destination.id + '/' + color;
        const parent = result.flat?(destination.current&&file.originalParent||destination.id):(result.driveParents[parentKey] ||= existingFor(color)?.id || await ensureFolder(destination.id, color));
        if(result.flat&&parent!==destination.id){const info=await request('/files/'+encodeURIComponent(parent)+'?fields=id,capabilities(canAddChildren)&supportsAllDrives=true');if(!info.capabilities?.canAddChildren)throw Error('Cannot add duplicates beside an original in this folder.');}
        receipt.parent=parent;
        const bytes = Uint8Array.from(atob(file.data), char => char.charCodeAt(0));
        const digest = Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', bytes)),
          byte => byte.toString(16).padStart(2, '0')).join('');
        if (!receipt.id) {
          const existing = await list("'" + quote(parent) + "' in parents and name = '" + quote(name) + "' and mimeType != '" + folderType + "'");
          const identical = !result.forceCopy && !file.source && existing.find(item => (item.sha256Checksum || item.appProperties?.froggerSha256) === digest);
          if (identical) {
            receipt.id = identical.id;
            receipt.saved = true;
            saved++;
            progress(saved, result.outputFiles.length);
            continue;
          }
          let outputName = name;
          let counter = 2;
          const dot = name.lastIndexOf('.')>0?name.lastIndexOf('.'):name.length;
          while ((await list("'" + quote(parent) + "' in parents and name = '" + quote(outputName) + "'")).length) {
            outputName = name.slice(0, dot) + '_' + counter++ + name.slice(dot);
          }
          receipt.name = outputName;
          receipt.id = (await request('/files/generateIds?count=1&space=drive&type=files')).ids[0];
        }
        if(file.source&&!result.forceCopy){
          const info=await request('/files/'+encodeURIComponent(file.source.id)+'?fields=id,name,parents&supportsAllDrives=true');if(info.parents?.includes(parent))receipt.name=info.name;
          if(!info.parents?.includes(parent)){
            const params=new URLSearchParams({addParents:parent,removeParents:(info.parents||[]).join(','),supportsAllDrives:'true',fields:'id,parents'});
            const moved=await request('/files/'+encodeURIComponent(file.source.id)+'?'+params,{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:receipt.name})});
            if(!moved.parents?.includes(parent))throw Error('Drive move verification failed.');
          }
          receipt.id=file.source.id;receipt.saved=true;saved++;progress(saved,result.outputFiles.length);continue;
        }
        // A known ID permits a safe retry if the previous upload succeeded but its response was lost.
        const existing = await fetch(api + '/files/' + encodeURIComponent(receipt.id) + '?fields=id,parents,appProperties&supportsAllDrives=true', {
          headers:{Authorization:'Bearer ' + token}, credentials:'omit',
        });
        if (existing.ok) {
          const info = await existing.json();
          if (!info.parents?.includes(parent) || info.appProperties?.froggerJob !== result.jobId) throw Error('Drive upload identity mismatch.');
          receipt.saved = true;
        } else {
          if (existing.status !== 404) await responseData(existing);
          const boundary = 'frogger_' + crypto.randomUUID();
          const metadata = {id:receipt.id, name:receipt.name, mimeType:/\.png$/i.test(receipt.name)?'image/png':/\.jpe?g$/i.test(receipt.name)?'image/jpeg':/\.webp$/i.test(receipt.name)?'image/webp':/\.zip$/i.test(receipt.name)?'application/zip':'application/octet-stream', parents:[parent], appProperties:{froggerJob:result.jobId, froggerSha256:digest}};
          const body = new Blob([
            '--' + boundary + '\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n',
            JSON.stringify(metadata), '\r\n--' + boundary + '\r\nContent-Type: '+metadata.mimeType+'\r\n\r\n',
            bytes, '\r\n--' + boundary + '--',
          ], {type:'multipart/related; boundary=' + boundary});
          const uploaded = await fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&supportsAllDrives=true&fields=id,parents,appProperties', {
            method:'POST', headers:{Authorization:'Bearer ' + token}, body, credentials:'omit',
          });
          const info = await responseData(uploaded);
          if (info.id !== receipt.id || !info.parents?.includes(parent)) throw Error('Drive upload verification failed.');
          receipt.saved = true;
        }
      }
      saved++;
      progress(saved, result.outputFiles.length);
    }
    return saved;
  }
  function pasteImages(){return new Promise(resolve=>{const dialog=document.createElement('dialog');dialog.className='frogger-browser frogger-provider';dialog.setAttribute('aria-label','Paste screenshot');const title=document.createElement('h3');title.textContent='Paste screenshot';const input=document.createElement('textarea');input.placeholder='Paste an image here (Ctrl/⌘+V or touch and hold).';input.setAttribute('aria-label','Paste screenshot here');const status=document.createElement('p');status.setAttribute('role','status');const accept=files=>{const images=files.filter(file=>/^image\/(png|jpeg|webp)$/.test(file.type));if(!images.length){status.textContent='Paste a PNG, JPEG or WebP image.';return;}resolve(images.map((file,index)=>new File([file],file.name||'Screenshot_'+Date.now()+'_'+index+'.png',{type:file.type})));dialog.close();};input.addEventListener('paste',event=>{event.preventDefault();accept([...event.clipboardData.items].filter(item=>item.kind==='file').map(item=>item.getAsFile()).filter(Boolean));});const read=document.createElement('button');read.type='button';read.textContent='Paste from clipboard';read.onclick=async()=>{try{const items=await navigator.clipboard.read(),files=[];for(const item of items){const type=item.types.find(type=>/^image\/(png|jpeg|webp)$/.test(type));if(type)files.push(await item.getType(type));}if(dialog.open)accept(files);}catch{status.textContent='Use the paste field above to paste your screenshot.';input.focus();}};const cancel=document.createElement('button');cancel.type='button';cancel.textContent='Cancel';cancel.onclick=()=>dialog.close();dialog.addEventListener('close',()=>{resolve(null);dialog.remove();});dialog.append(title,input,read,cancel,status);document.body.append(dialog);dialog.showModal();input.focus();});}
  function chooseSource(onDevice,options=null) {
    return chooseDestination('source',onDevice,null,options);
  }
  function chooseDestination(kind = 'destination', onDevice = null, existing = null, options = null) {
    return new Promise(resolve => {
      const dialog = document.createElement('dialog');
      dialog.setAttribute('aria-label', 'Choose ' + kind);
      dialog.className = 'frogger-browser frogger-provider';
      const status = document.createElement('p');
      status.setAttribute('role', 'status');
      let googleButton;
      const format=document.createElement('select');format.setAttribute('aria-label','Output format');
      for(const [value,text] of [['auto','Default: Google Drive folder / Device ZIP'],['folder','Folder contents'],['zip','ZIP file']]){const option=document.createElement('option');option.value=value;option.textContent=text;format.append(option);}
      format.value=existing?.outputFormat||'auto';
      const outputFormat=(device=false)=>format.value!=='auto'?format.value:device&&typeof window.showDirectoryPicker!=='function'&&!window.FroggerNative?'zip':'folder';
      for (const label of [...(options?.allowCurrent?[options.currentLabel||'Current']:[]),'Device',...(kind==='source'&&!options?.imagesOnly?['ZIP file']:[]),'Google Drive',...(kind==='source'&&options?.imagesOnly?['Paste']:[]),'Cancel']) {
        const button = document.createElement('button');
        button.type = 'button';
        button.textContent = label;
        if (label === 'Google Drive') { googleButton = button; button.disabled = true; }

        button.addEventListener('click', async () => {
          try {
            if(options?.allowCurrent&&label===(options.currentLabel||'Current')){resolve({provider:'current',outputFormat:outputFormat()});dialog.close();return;}
            if(label==='Paste'){const files=await pasteImages();if(files){resolve({provider:'paste',files});dialog.close();}return;}if(label==='ZIP file'){onDevice?.('zip');resolve({provider:'device'});dialog.close();return;}
            if (label === 'Device') {
              if (window.FroggerNative) {
                const folder = await window.FroggerNative.chooseDirectory({mode:kind});
                resolve({...folder, device:true, native:true,...(kind==='destination'?{outputFormat:outputFormat(true)}:{})});
                dialog.close();
                return;
              }
              if (kind === 'source') {
                onDevice?.();
                resolve({provider:'device'});
                dialog.close();
                return;
              }
              // Setup declares a Device output only. Each link chooses its own location after processing.
              resolve({device:true,export:true,outputFormat:outputFormat(true),name:'Device · confirm during run',path:'Device / location chosen during execution'});dialog.close();return;
            } else if (label === 'Google Drive') {
              button.disabled = true;
              await authorize();
              resolve({provider:'drive',...(kind==='destination'?{outputFormat:outputFormat()}:{})});
            } else resolve(null);
            dialog.close();
          } catch (error) {
            if (error.name !== 'AbortError') {
              status.textContent = error.message || 'Could not open that destination.';
              if (googleButton) googleButton.disabled = false;
            }
          }
        });
        dialog.append(button);
      }
      dialog.addEventListener('close', () => { resolve(null); dialog.remove(); });
      if(kind==='destination'){const label=document.createElement('label');label.textContent='Save as';label.style.display='block';label.style.marginTop='12px';format.style.display='block';format.style.width='100%';format.style.marginTop='4px';label.append(format);dialog.append(label);const note=document.createElement('p');note.style.fontSize='14px';note.textContent='Choose a format, then a location. Google Drive folders contain browsable files. On iPad, folder contents saves individual files through the share sheet, without nested folders.';dialog.append(note);}
      dialog.append(status);
      document.body.append(dialog);
      dialog.showModal();
      prepare().then(() => { if (dialog.open) googleButton.disabled = false; })
        .catch(error => { if(dialog.open)status.textContent = error.message; });
    });
  }
  async function exportDevice(destination){
    if(!destination?.exportFile)throw Error('Run Sort before choosing the save location.');
    const file=destination.exportFile,navigator=window.navigator;
    if(typeof window.showDirectoryPicker==='function'&&destination.exportResult){
      const handle=await window.showDirectoryPicker({mode:'readwrite',id:'frogger-output',startIn:'documents'});
      await saveDevice(destination.exportResult,{device:true,handle,outputFormat:destination.outputFormat});
      return {method:'folder'};
    }
    if(destination.outputFormat==='folder'){
      const files=destination.exportFiles||[];
      if(navigator?.share&&navigator.canShare?.({files})){await navigator.share({files});return {method:'share'};}
      if(files.length!==1)throw Error('This browser cannot save multiple individual files together. Select ZIP file or use a browser with folder access.');
      const url=URL.createObjectURL(files[0]),link=document.createElement('a');link.href=url;link.download=files[0].name;document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);return {method:'download'};
    }
    if(navigator?.share&&navigator.canShare?.({files:[file]})){await navigator.share({files:[file]});return {method:'share'};}
    const url=URL.createObjectURL(file),link=document.createElement('a');link.href=url;link.download=file.name;document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);return {method:'download'};
  }
  function confirmDeviceSave(destination,label){
    if(destination.exportConfirmed)return Promise.resolve();
    return new Promise((resolve,reject)=>{
      const dialog=document.createElement('dialog');dialog.className='frogger-browser frogger-provider';dialog.setAttribute('aria-label','Confirm device destination');
      const title=document.createElement('h2');title.textContent=label;
      const note=document.createElement('p');note.textContent='Choose this output’s destination, finish saving, then confirm below to continue the chain. Each Device output chooses its own location.';
      const status=document.createElement('p');status.setAttribute('role','status');
      const choose=document.createElement('button'),confirm=document.createElement('button'),cancel=document.createElement('button');
      choose.type=confirm.type=cancel.type='button';choose.textContent='Choose location';confirm.textContent='Saved — Continue';cancel.textContent='Cancel chain';confirm.disabled=true;let settled=false;
      choose.addEventListener('click',async()=>{choose.disabled=true;confirm.disabled=true;try{const result=await exportDevice(destination);status.textContent=result.method==='folder'?'Files written to your selected folder. Confirm to continue.':result.method==='share'?'Confirm only after saving the file to your chosen folder.':'Download requested. Confirm only after saving the file to your chosen folder.';confirm.disabled=false;}catch(error){status.textContent=error.name==='AbortError'?'Save cancelled. Choose a location to try again.':error.message;}finally{choose.disabled=false;}});
      confirm.addEventListener('click',()=>{destination.exportConfirmed=true;settled=true;resolve();dialog.close();});
      cancel.addEventListener('click',()=>dialog.close());dialog.addEventListener('close',()=>{dialog.remove();if(!settled){const error=Error('Chain paused. Device results remain available. Run again to resume saving.');error.name='AbortError';reject(error);}});
      dialog.append(title,note,choose,confirm,cancel,status);document.body.append(dialog);dialog.showModal();
    });
  }
  async function saveDevice(result, destination, progress = () => {}) {
    cleanOutput(result);
    if(destination.export)destination.exportResult=result;
    if(destination.outputFormat==='zip'&&!destination.export)return saveDevice(await archiveResult(result),{...destination,outputFormat:'folder'},progress);
    if(destination.export&&destination.outputFormat==='folder'){
      if(destination.exportJobId!==result.jobId){destination.exportConfirmed=false;destination.exportJobId=result.jobId;}
      const used=new Set();destination.exportFiles=result.outputFiles.map(item=>{let name=item.path.split('/').at(-1),counter=2;const base=name,dot=base.lastIndexOf('.')>0?base.lastIndexOf('.'):base.length;while(used.has(name))name=base.slice(0,dot)+'_'+(counter++)+base.slice(dot);used.add(name);return new File([Uint8Array.from(atob(item.data),c=>c.charCodeAt(0))],name,{type:/\.png$/i.test(name)?'image/png':/\.jpe?g$/i.test(name)?'image/jpeg':/\.webp$/i.test(name)?'image/webp':'application/octet-stream'});});
      destination.exportFile=destination.exportFiles[0];return {pendingExport:true};
    }
    if(destination.export){if(!result.archive)throw Error('Sorted ZIP is unavailable. Run Sort again.');const bytes=Uint8Array.from(atob(result.archive),c=>c.charCodeAt(0));if(destination.exportJobId!==result.jobId){destination.exportConfirmed=false;destination.exportJobId=result.jobId;}destination.exportFile=new File([bytes],'Frogger-'+(result.kind||'sorted-images')+'.zip',{type:'application/zip'});return {pendingExport:true};}

    if(destination.native){
      const response=await window.FroggerNative.writeFiles({directoryId:destination.id,files:result.outputFiles.map(({path,data})=>({path,data}))});
      progress(response.saved,result.outputFiles.length);
      if(response.errors?.length)throw Error(response.saved+' saved; '+response.errors.length+' failed: '+response.errors.map(item=>item.path+': '+item.error).join('; '));
      return response;
    }
    result.deviceReceipts ||= new WeakMap();
    let receipts=result.deviceReceipts.get(destination.handle);if(!receipts){receipts=new Set();result.deviceReceipts.set(destination.handle,receipts);}
    const folders=[];
    for await(const entry of destination.handle.values())if(entry.kind==='directory')folders.push(entry);
    const existingFor=name=>folders.find(folder=>normalizeName(folder.name)===normalizeName(name));
    const ordered=[...result.outputFiles].sort((a,b)=>Number(!!existingFor(b.path.split('/')[0]))-Number(!!existingFor(a.path.split('/')[0])));
    let saved=0;
    for (const file of ordered) {
      if(receipts.has(file.path)){progress(++saved,result.outputFiles.length);continue;}
      const [folderName, name] = file.path.split('/');
      const folder = result.flat?destination.handle:existingFor(folderName) || await destination.handle.getDirectoryHandle(folderName, {create:true});
      const bytes = Uint8Array.from(atob(file.data), char => char.charCodeAt(0));
      let candidate = name, counter = 2, handle;
      while (true) {
        try {
          const existing = await folder.getFileHandle(candidate);
          const old = new Uint8Array(await (await existing.getFile()).arrayBuffer());
          if (!result.forceCopy && old.length === bytes.length && old.every((value,index)=>value===bytes[index])) {
            handle = null;
            break;
          }
          const dot = name.lastIndexOf('.')>0?name.lastIndexOf('.'):name.length;
          candidate = name.slice(0,dot) + '_' + counter++ + name.slice(dot);
        } catch (error) {
          if (error.name !== 'NotFoundError') throw error;
          handle = await folder.getFileHandle(candidate, {create:true});
          break;
        }
      }
      if (handle) {
        const stream = await handle.createWritable();
        try { await stream.write(bytes); await stream.close(); }
        catch(error) { await stream.abort().catch(()=>{}); throw error; }
      }
      receipts.add(file.path);progress(++saved,result.outputFiles.length);
    }
  }

  // Filename sorting needs no remote worker or second GORGON login.
  async function sort(files, folders, archive = false, progress = () => {}) {
    const normalize = value => value.toLowerCase().replace(/[_-]+/g,' ').replace(/\s+/g,' ').trim();
    const outputFiles = [], occupied = new Set();
    let unsorted = 0,processed=0;
    for (const file of files) {
      const stem = file.name.replace(/\.[^.]+$/, '');
      if (/(?:^| )(?:nobg|no bg)$/.test(normalize(stem))){progress(++processed,files.length);continue;}
      const name = ' ' + normalize(stem) + ' ';
      const matches = [];
      for (const folder of folders) {
        const color = normalize(folder);
        for (const phrase of color === 'deep moss green' ? [color,'moss green'] : [color]) {
          if (name.includes(' ' + phrase + ' ')) matches.push({folder,length:phrase.length,exact:phrase===color});
        }
      }
      matches.sort((a,b)=>b.length-a.length || Number(b.exact)-Number(a.exact));
      const color = matches[0]?.folder || 'Unsorted';
      if (!matches.length) unsorted++;
      let filename = file.name, counter = 2;
      const dot = filename.lastIndexOf('.');
      while (occupied.has(color+'/'+filename)) filename = file.name.slice(0,dot)+'_'+counter+++file.name.slice(dot);
      const path = color+'/'+filename;
      occupied.add(path);
      const bytes = new Uint8Array(await file.arrayBuffer());
      let binary = '';
      for (let i=0;i<bytes.length;i+=32768) binary += String.fromCharCode(...bytes.subarray(i,i+32768));
      outputFiles.push({path,data:btoa(binary),source:file.froggerSource});progress(++processed,files.length);
    }
    const result = {jobId:crypto.randomUUID(),status:'completed',outputFiles,unsorted};
    return finishResult(result,archive);
  }
  async function archiveResult(result){
    if(!result.archive)await finishResult(result,true);
    result.packagedResult ||= {jobId:result.jobId+'-zip',flat:true,forceCopy:!!result.forceCopy,outputFiles:[{path:'Output/Frogger-'+(result.kind||'sorted-images')+'.zip',data:result.archive}]};
    return result.packagedResult;
  }
  async function finishResult(result, archive) {
    cleanOutput(result);
    const outputFiles=result.outputFiles;
    if (archive) {
      // ZIP STORE preserves original bytes, without a network dependency.
      const chunks=[], central=[]; let offset=0;
      const encoder = new TextEncoder();
      for (const file of outputFiles) {
        const name=encoder.encode(file.path), data=Uint8Array.from(atob(file.data),c=>c.charCodeAt(0));
        let crc=0xffffffff;
        for(const byte of data){crc^=byte;for(let j=0;j<8;j++)crc=(crc>>>1)^((crc&1)?0xedb88320:0);}
        crc=(crc^0xffffffff)>>>0;
        const local=new Uint8Array(30+name.length), v=new DataView(local.buffer);
        v.setUint32(0,0x04034b50,true);v.setUint16(4,20,true);v.setUint16(6,0x800,true);v.setUint16(12,0x21,true);
        v.setUint32(14,crc,true);v.setUint32(18,data.length,true);v.setUint32(22,data.length,true);v.setUint16(26,name.length,true);local.set(name,30);
        const entry=new Uint8Array(46+name.length), c=new DataView(entry.buffer);
        c.setUint32(0,0x02014b50,true);c.setUint16(4,20,true);c.setUint16(6,20,true);c.setUint16(8,0x800,true);c.setUint16(14,0x21,true);
        c.setUint32(16,crc,true);c.setUint32(20,data.length,true);c.setUint32(24,data.length,true);c.setUint16(28,name.length,true);c.setUint32(42,offset,true);entry.set(name,46);
        chunks.push(local,data);central.push(entry);offset+=local.length+data.length;
      }
      const size=central.reduce((sum,item)=>sum+item.length,0), end=new Uint8Array(22), v=new DataView(end.buffer);
      v.setUint32(0,0x06054b50,true);v.setUint16(8,central.length,true);v.setUint16(10,central.length,true);v.setUint32(12,size,true);v.setUint32(16,offset,true);
      const bytes=new Uint8Array(await new Blob([...chunks,...central,end]).arrayBuffer());
      let binary='';for(let i=0;i<bytes.length;i+=32768)binary+=String.fromCharCode(...bytes.subarray(i,i+32768));
      result.archive=btoa(binary);
    }
    return result;
  }

  criteriaStyle.textContent+=".gorgon-frogger .frogger-progress-cobra{display:block;position:relative;width:22px;height:22px;transform:none;background:transparent}.frogger-progress-cobra svg{width:100%;height:100%;overflow:visible}.frogger-cobra-number{position:absolute;left:-2px;bottom:-2px;font:700 8px Arial;color:#f5df96;text-shadow:0 1px #062c20}.gorgon-frogger li.is-current .frogger-progress-cobra{filter:drop-shadow(0 0 3px #00ad70)}.gorgon-frogger .frogger-progress-rail{margin-top:13px;margin-bottom:12px}";
  // BEGIN RECOVERED VARIANTS
// Pure RGBA processing. No DOM, dependencies, credentials, or model assets.
const DEFAULT_COLORS = Object.freeze([
 ["Baby Blue","#89CFF0"],["Black","#000000"],["Burnt Brown","#8B5A2B"],
 ["Burnt Orange","#EB9F34"],["Deep Moss Green","#4B6F44"],["Deep Purple","#6A4E82"],
 ["Gold","#D4AF37"],["Grey","#808080"],["Lavender","#B59BC0"],
 ["Navy Blue","#000080"],["Pink","#FFC0CB"],["Red","#FF0000"],
 ["Soft Olive","#A8C57E"],["Teal","#008080"],["White","#FFFFFF"],["Yellow","#FFFF00"]
].map(([name,hex])=>Object.freeze({name,hex})));
const clamp=(v,lo=0,hi=1)=>Math.max(lo,Math.min(hi,v));
function hexRGB(hex) {
 if(typeof hex!=="string" || !/^#[0-9a-f]{6}$/i.test(hex)) throw new TypeError("Expected #RRGGBB");
 return [1,3,5].map(i=>parseInt(hex.slice(i,i+2),16));
}
const lum=(r,g,b)=>(299*r+587*g+114*b)/255000;
function hsl(r,g,b) {
 r/=255;g/=255;b/=255;
 const max=Math.max(r,g,b),min=Math.min(r,g,b),d=max-min,l=(max+min)/2;
 if(!d) return [0,0,l];
 const s=d/(1-Math.abs(2*l-1));
 let h=max===r?(g-b)/d:max===g?(b-r)/d+2:(r-g)/d+4;
 return [((h*60+360)%360),s,l];
}
const smooth=(v)=>{v=clamp(v);return v*v*(3-2*v);};
const within=(d,full,fade)=>1-smooth((d-full)/Math.max(fade,1e-6));
function validate(rgba,w,h) {
 if(!Number.isSafeInteger(w)||!Number.isSafeInteger(h)||w<1||h<1||w*h>24e6 ||
    !(rgba instanceof Uint8Array||rgba instanceof Uint8ClampedArray)||rgba.length!==4*w*h)
   throw new RangeError("Expected RGBA8 and dimensions up to 24 megapixels");
}
// Conservative helper for opaque, high-contrast grayscale graphics only.
// It cannot infer semantic intent; ambiguous art must use explicit selection.
function inferInk(rgba,w,h) {
 validate(rgba,w,h);
 let visible=0,neutral=0,extreme=0,black=0,white=0,edge=0,edgeBlack=0,edgeWhite=0,transparent=0;
 for(let p=0;p<w*h;p++){
  let i=p*4,a=rgba[i+3]; if(a!==255)transparent++; if(!a)continue;
  let r=rgba[i],g=rgba[i+1],b=rgba[i+2],l=lum(r,g,b);
  visible++; if(Math.max(r,g,b)-Math.min(r,g,b)<=12)neutral++;
  if(l<=.08){black++;extreme++;} if(l>=.92){white++;extreme++;}
  let x=p%w,y=Math.floor(p/w);
  if(x===0||x===w-1||y===0||y===h-1){edge++;if(l<=.08)edgeBlack++;if(l>=.92)edgeWhite++;}
 }
 if(!visible||neutral/visible<.99||extreme/visible<.8)throw new Error("Ambiguous source: specify target color or region mask.");
 if(transparent){
  if(black/visible>.95)return "dark";
  if(white/visible>.95)return "light";
  throw new Error("Transparent mixed-tone art: specify ink polarity or region.");
 }
 if(Math.min(black,white)/visible<.005)throw new Error("No distinct ink and matte found.");
 if(edgeWhite/edge>.95)return "dark";
 if(edgeBlack/edge>.95)return "light";
 throw new Error("Ambiguous matte: specify ink polarity or target color.");
}
// Prepare immutable selection and tone information once per source.
// mask: width*height bytes, 0 outside, 255 inside, feathered values allowed.
function prepareSelection(rgba,width,height,options={}) {
 validate(rgba,width,height);
 const source=new Uint8ClampedArray(rgba);
 const {mask}=options;
 if(mask!=null && (!(mask instanceof Uint8Array||mask instanceof Uint8ClampedArray)||mask.length!==width*height))
   throw new TypeError("Mask must be one byte per source pixel");
 const mode=options.mode??"auto";
 if(!["auto","ink","color","region"].includes(mode))throw new Error("Unknown selection mode");
 if(mode==="auto"&&mask)throw new Error("Use explicit selection mode with a mask");
 const m=mode==="auto"?"ink":mode;
 const polarity=mode==="auto"?inferInk(source,width,height):options.polarity;
 const background=options.background??"preserve";
 if(m==="ink"&&!["dark","light"].includes(polarity))throw new Error("Ink polarity required");
 if(!["preserve","transparent","white","black"].includes(background))throw new Error("Invalid background");
 if(m!=="ink"&&background!=="preserve")throw new Error("Only ink mode can change the matte");
 if(m==="ink"&&mask)throw new Error("Use region or color mode for a spatial mask; ink mode processes the full design.");
 if(m==="region"&&!mask)throw new Error("Region requires a spatial mask");
 const ref=m==="ink"?null:hsl(...hexRGB(options.sourceColor));
 const hueTolerance=options.hueTolerance??20,hueFeather=options.hueFeather??14;
 if(!Number.isFinite(hueTolerance)||hueTolerance<0||hueTolerance>180||!Number.isFinite(hueFeather)||hueFeather<0||hueFeather>180)throw new Error("Invalid hue tolerance");
 const weights=new Float32Array(width*height), tones=m==="ink"?null:new Float32Array(width*height);
 let selected=0;
 for(let p=0;p<weights.length;p++){
  const i=p*4,r=source[i],g=source[i+1],b=source[i+2],a=source[i+3];
  if(!a)continue;
  if(m==="ink"){
   // Canvas unpremultiplication has up to one 8-bit quantum of channel spread at low alpha.
   if(Math.max(r,g,b)-Math.min(r,g,b)>24+255/a)throw new Error("Ink mode is for grayscale art; use color or region for multicolor images.");
   const l=lum(r,g,b);
   weights[p]=polarity==="dark"?1-l:l;
  }else{
   const [h,s,l]=hsl(r,g,b); tones[p]=l;
   let weight=1;
   if(m==="color"){
    if(ref[1]<.15) {
     // Neutral target: limit saturation and lightness proximity.
     weight=within(s,.12,.15)*within(Math.abs(l-ref[2]),.15,.20);
    }else{
     const dh=Math.min(Math.abs(h-ref[0]),360-Math.abs(h-ref[0]));
     weight=within(dh,hueTolerance,hueFeather)*smooth((s-.07)/.15);
    }
   }
   weights[p]=weight*(mask?mask[p]/255:1);
  }
  if(weights[p]>.001)selected++;
 }
 if(!selected)throw new Error("Selection is empty; check target color or mask.");
 return {source,width,height,mode:m,polarity,background,weights,tones,referenceLightness:ref?.[2]};
}
// Darker/lighter pixels become shades of the target swatch. Black/white need
// headroom, otherwise one half of the tonal range collapses into a flat fill.
function shade(target,l,ref) {
 const anchor=target.every(v=>v===0)?[38,38,38]:target.every(v=>v===255)?[217,217,217]:target;
 if(l<ref) {const t=ref>0?l/ref:1;return anchor.map(v=>v*t);}
 const t=ref<1?(l-ref)/(1-ref):0;
 return anchor.map(v=>v+(255-v)*t);
}
function renderVariant(plan,hex) {
 const target=hexRGB(hex),{source,weights,tones,mode,background,polarity,referenceLightness}=plan;
 const out=new Uint8ClampedArray(source);
 for(let p=0;p<weights.length;p++){
  const i=p*4,w=weights[p],a=source[i+3]/255;
  if(mode==="ink"){
   if(background==="transparent"){
    out[i]=target[0];out[i+1]=target[1];out[i+2]=target[2];out[i+3]=Math.round(255*w*a);
   }else if(background==="preserve"){
    const matte=polarity==="dark"?255:0;
    for(let k=0;k<3;k++)out[i+k]=Math.round(target[k]*w+matte*(1-w));
    // The original geometric alpha is untouched.
   }else{
    const matte=background==="white"?255:0;
    for(let k=0;k<3;k++)out[i+k]=Math.round(target[k]*w*a+matte*(1-w*a));
    out[i+3]=255;
   }
  }else if(w>0){
   const color=shade(target,tones[p],referenceLightness);
   for(let k=0;k<3;k++)out[i+k]=Math.round(source[i+k]*(1-w)+color[k]*w);
   // Never replace or bake the original alpha for selective recoloring.
  }
 }
 return out;
}
function variantFilename(sourceName,color) {
 const stem=String(sourceName).split(/[\\/]/).pop().replace(/\.[^.]+$/,"").replace(/[^a-zA-Z0-9_-]+/g,"_")||"image";
 const name=String(color.name??color.hex).trim().replace(/[^a-zA-Z0-9_-]+/g,"_")||"Color";
 return stem+"_"+name+".png";
}
function validateColors(colors) {
 if(!Array.isArray(colors)||!colors.length)throw new TypeError("Select at least one color");
 for(const c of colors)hexRGB(c.hex);
 const names=colors.map(c=>variantFilename("image",c).toLowerCase());
 if(new Set(names).size!==names.length)throw new Error("Duplicate color filenames");
}

// Each yield is one PNG File. The existing caller owns progress, save, and chain.
async function* generateVariants(sourceFile,colors=DEFAULT_COLORS,selection={}) {
 validateColors(colors);
 // use browser decoder for PNG/JPEG/WebP (static inputs only).
 const bitmap=await createImageBitmap(sourceFile,{imageOrientation:"from-image"});
 let canvas;
 try {
  const {width,height}=bitmap;
  if(width*height>16e6)throw new Error("Image exceeds 16 megapixels");
  canvas=document.createElement("canvas");canvas.width=width;canvas.height=height;
  const ctx=canvas.getContext("2d",{willReadFrequently:true,colorSpace:"srgb"});
  if(!ctx)throw new Error("Canvas unavailable");
  ctx.drawImage(bitmap,0,0);
  const plan=prepareSelection(ctx.getImageData(0,0,width,height).data,width,height,selection);
  for(const color of colors){
   ctx.putImageData(new ImageData(renderVariant(plan,color.hex),width,height),0,0);
   const blob=await new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(new Error("PNG encoding failed")),"image/png"));
   yield new File([blob],variantFilename(sourceFile.name??"image",color),{type:"image/png"});
  }
 } finally {bitmap.close();if(canvas)canvas.width=canvas.height=0;}
}
  // END RECOVERED VARIANTS
  const palette = Object.freeze(Object.fromEntries(DEFAULT_COLORS.map(color=>[color.name,color.hex])));
  const base64=bytes=>{let binary='';for(let i=0;i<bytes.length;i+=32768)binary+=String.fromCharCode(...bytes.subarray(i,i+32768));return btoa(binary);};
  const safeName=name=>name&&name.length<=180&&!/[\\/:*?"<>|\x00-\x1f]/.test(name)&&!name.startsWith('.');
  function checkFiles(files){if(!files.length||files.length>320||files.reduce((n,f)=>n+f.size,0)>32*1024*1024)throw Error('Operation input exceeds 320 files / 32 MiB or is empty.');}
  async function duplicate(files, keywords = [], archive = false, originals = false, progress = () => {}) {
    checkFiles(files);
    let processed=0;
    const terms=keywords.map(normalizeName).filter(Boolean).flatMap(term=>term==='deep moss green'?[term,'moss green']:[term]),outputFiles=[],occupied=new Set();
    for(const file of files){
      const stem=' '+normalizeName(file.name.replace(/\.[^.]+$/,''))+' ';
      if(terms.length&&!terms.some(term=>stem.includes(' '+term+' '))){progress(++processed,files.length);continue;}
      if(!safeName(file.name))throw Error('Unsupported filename: '+file.name);
      const folder=originals?'Originals':'Duplicates';let name=file.name,n=2;const dot=file.name.lastIndexOf('.'),cut=dot>0?dot:file.name.length;
      while(occupied.has(name))name=file.name.slice(0,cut)+'_'+n+++file.name.slice(cut);
      occupied.add(name);outputFiles.push({path:folder+'/'+name,originalParent:file.froggerSource?.parent||file.froggerOriginalParent,data:base64(new Uint8Array(await file.arrayBuffer())),...(originals&&file.froggerSource?{source:file.froggerSource}:{})});progress(++processed,files.length);
    }
    if(!outputFiles.length)throw Error('No files match the keywords. Nothing was copied or moved.');
    return finishResult({jobId:crypto.randomUUID(),status:'completed',kind:originals?'originals':'duplicates',forceCopy:!originals,outputFiles},archive);
  }
  function colorValue(name, overrides={}) {
    const value=overrides[name]||palette[name]||name;
    if(!CSS.supports('color',value))throw Error('Choose a color value for '+name+'.');
    if(/^#[0-9a-f]{6}$/i.test(value))return value;
    const canvas=document.createElement('canvas');canvas.width=canvas.height=1;const context=canvas.getContext('2d');context.fillStyle=value;context.fillRect(0,0,1,1);const rgba=context.getImageData(0,0,1,1).data;canvas.width=canvas.height=0;if(rgba[3]!==255)throw Error('Use an opaque color for '+name+'.');return '#'+[...rgba.slice(0,3)].map(v=>v.toString(16).padStart(2,'0')).join('');
  }
  async function variants(files, colors, archive = false, overrides = {}, progress = () => {}, selection = {mode:'auto',background:'preserve'}) {
    checkFiles(files);
    if(!colors.length||colors.length>32||files.length*colors.length>320)throw Error('Select 1 to 32 colors, up to 320 variants.');
    const targets=colors.map(name=>{if(!safeName(name))throw Error('Invalid color name.');return {name,hex:colorValue(name,overrides)};});
    const outputFiles=[],occupied=new Set();let total=0;
    for(const file of files){
      if(!/\.(png|jpe?g|webp)$/i.test(file.name))throw Error('Variants supports PNG, JPEG and WebP images.');
      let colorIndex=0;
      try{for await(const generated of generateVariants(file,targets,selection)){
        const color=colors[colorIndex++];total+=generated.size;if(total>32*1024*1024)throw Error('Variant output exceeds 32 MiB. Choose fewer images/colors.');
        const stem=file.name.replace(/\.[^.]+$/,'');let name=stem+' '+color+'.png',n=2;
        if(!safeName(name))throw Error('Image filename is too long for variants.');
        while(occupied.has(color+'/'+name))name=stem+' '+color+'_'+n+++'.png';
        occupied.add(color+'/'+name);outputFiles.push({path:color+'/'+name,data:base64(new Uint8Array(await generated.arrayBuffer()))});progress(outputFiles.length,files.length*colors.length);
      }}catch(error){throw Error(file.name+': '+error.message+' Select Dark ink, Light ink or Match source color if Auto cannot identify the artwork.');}
    }
    return finishResult({jobId:crypto.randomUUID(),status:'completed',kind:'variants',outputFiles},archive);
  }

  const backgroundJobs=new WeakMap();
  async function background(files,archive=false,progress=()=>{}) {
    let token;try{token=sessionStorage.getItem('gorgon-account-session-v1');}catch{}
    if(!token)throw Error('Sign in using the Gorgon navbar to remove backgrounds.');
    const send=async body=>{let response;for(let attempt=0;attempt<3;attempt++){try{response=await fetch('https://g0rg0n1t3-auth.gorgon-dashboard.workers.dev/api/account/frogger/background',{method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify(body),credentials:'omit',signal:AbortSignal.timeout(45000)});if(![502,503,504].includes(response.status)||attempt===2)break;}catch(error){if(attempt===2)throw error;}await new Promise(resolve=>setTimeout(resolve,600*(attempt+1)));}const value=await response.json();if(!response.ok)throw Error(value.error||'Background removal failed.');if(token!==sessionStorage.getItem('gorgon-account-session-v1'))throw Error('Gorgon account changed.');return value;};
    const outputFiles=[];let done=0;
    for(const file of files){let result;const pending=backgroundJobs.get(file);
      if(pending?.token===token&&pending.id)result={jobId:pending.id,status:'processing'};
      else {let binary='';const bytes=new Uint8Array(await file.arrayBuffer());for(let i=0;i<bytes.length;i+=32768)binary+=String.fromCharCode(...bytes.subarray(i,i+32768));const requestId=pending?.requestId||crypto.randomUUID();backgroundJobs.set(file,{token,requestId});result=await send({operation:'background',requestId,files:[{name:file.name,data:btoa(binary)}]});if(result.jobId)backgroundJobs.set(file,{token,id:result.jobId,requestId:backgroundJobs.get(file)?.requestId});}
      const deadline=Date.now()+10*60*1000;
      while(['processing','queued'].includes(result.status)){if(Date.now()>deadline)throw Error('Background processing is taking longer than expected. Run again to check the same image job.');await new Promise(resolve=>setTimeout(resolve,1500));result=await send({operation:'background-status',jobId:result.jobId});}
      if(result.status!=='completed'||!result.outputFiles?.length){backgroundJobs.delete(file);throw Error(result.error||'Background removal returned no images.');}
      for(const output of result.outputFiles){const base=output.path.split('/').pop();let name=base,counter=2;while(outputFiles.some(row=>row.path==='No Background/'+name))name=base.replace(/_nobg\.png$/i,'_'+counter+++'_nobg.png');outputFiles.push({...output,path:'No Background/'+name});}
      backgroundJobs.delete(file);progress(++done,files.length);
    }
    return finishResult({jobId:crypto.randomUUID(),status:'completed',kind:'background',outputFiles},archive);
  }
  window.GorgonFroggerDrive = {prepareConnection:prepare, ensureConnection:authorize, sort, duplicate, variants, background, isTextArtifact, palette, confirmDeviceSave, exportDevice, readFolder, chooseFolder, chooseSource, chooseDestination, readSource, save, saveDevice};
})();
