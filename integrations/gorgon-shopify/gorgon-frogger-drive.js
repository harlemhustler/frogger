/* Google Drive connection for the tablet-friendly Frogger destination. */
(() => {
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
    const files = [];
    let pageToken = '';
    do {
      const params = new URLSearchParams({
        q: query + ' and trashed = false', spaces: 'drive', pageSize: '100',
        fields: 'nextPageToken,files(id,name,mimeType,sha256Checksum,appProperties,capabilities(canAddChildren))',
        supportsAllDrives: 'true', includeItemsFromAllDrives: 'true', orderBy,
      });
      if (pageToken) params.set('pageToken', pageToken);
      const page = await request('/files?' + params);
      files.push(...(page.files || []));
      pageToken = page.nextPageToken || '';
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
  function authorize() {
    if (token && Date.now() < expires) return Promise.resolve();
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
        token = result.access_token;
        expires = Date.now() + Math.max(0, Number(result.expires_in) - 60) * 1000;
        resolve();
      };
      client.error_callback = () => reject(Error('Google sign-in closed. Tap Google Drive to retry.'));
      client.requestAccessToken({prompt: 'select_account'});
    });
  }
  function chooseFolder(kind = 'destination') {
    return new Promise(resolve => {
      const dialog = document.createElement('dialog');
      dialog.setAttribute('aria-label', 'Choose Google Drive ' + kind + ' folder');
      dialog.style.cssText = 'background:#103d30;color:#fff;border:1px solid #c9a84f;border-radius:12px;width:min(92vw,540px);max-height:85dvh;padding:18px';
      const title = document.createElement('h2');
      title.textContent = 'Google Drive ' + kind;
      const status = document.createElement('p');
      status.setAttribute('role', 'status');
      const location = document.createElement('p');
      const rows = document.createElement('div');
      rows.style.cssText = 'display:grid;gap:8px;max-height:45dvh;overflow:auto;margin:12px 0';
      const actions = document.createElement('div');
      actions.style.cssText = 'display:flex;flex-wrap:wrap;gap:8px';
      function button(label, action) {
        const element = document.createElement('button');
        element.type = 'button';
        element.textContent = label;
        element.style.cssText = 'min-height:44px;background:#c9a84f;color:#103d30;border:0;border-radius:7px;padding:10px 14px;text-align:left';
        element.addEventListener('click', action);
        return element;
      }
      let current, stack = [], busy = false, revision = 0;
      const navigation = document.createElement('div');
      navigation.style.cssText = 'display:flex;flex-wrap:wrap;gap:8px;margin:12px 0';
      const search = document.createElement('form');
      search.style.cssText = 'display:flex;gap:8px;margin:12px 0';
      const query = document.createElement('input');
      query.type = 'search';
      query.placeholder = 'Search all Drive folders';
      query.setAttribute('aria-label', 'Search all Drive folders');
      query.style.cssText = 'min-width:0;flex:1;padding:10px;color:#103d30;background:#fff;border-radius:7px';
      const searchButton = button('Search', () => {});
      searchButton.type = 'submit';
      search.append(query, searchButton);
      function showRows(children) {
        rows.replaceChildren(...children.map(child => button(child.name, () => browse(child))));
      }
      async function collection(label, filter, order = 'name') {
        const version = ++revision;
        busy = true;
        current = null;
        stack = [];
        use.disabled = true;
        location.textContent = label;
        status.textContent = 'Loading folders…';
        rows.replaceChildren();
        try {
          const children = await list("mimeType = '" + folderType + "'" + (filter ? ' and ' + filter : ''), order);
          if (version !== revision || !dialog.open) return;
          showRows(children);
          status.textContent = children.length ? 'Open a folder to choose your destination.' : 'No folders found here.';
        } catch (error) {
          if (version === revision) status.textContent = error.message;
        } finally { if (version === revision) busy = false; }
      }
      navigation.append(
        button('My Drive', () => { stack = []; current = null; return browse({id:'root'}, false); }),
        button('Browse all', () => collection('All Drive folders', '')),
        button('Recents', () => collection('Recent folders', '', 'viewedByMeTime desc')),
        button('Shared with me', () => collection('Shared with me', 'sharedWithMe = true')),
        button('Starred', () => collection('Starred folders', 'starred = true'))
      );
      search.addEventListener('submit', event => {
        event.preventDefault();
        const term = query.value.trim();
        collection(term ? 'Search: ' + term : 'All Drive folders', term ? "name contains '" + quote(term) + "'" : '');
      });
      const use = button('Google Drive', () => {
        if (!busy && current) { resolve(current); dialog.close(); }
      });
      use.disabled = true;
      const cancel = button('Cancel', () => dialog.close());
      actions.append(use, cancel);
      async function browse(folder, remember = true) {
        const version = ++revision;
        busy = true;
        use.disabled = true;
        status.textContent = 'Loading folders…';
        try {
          const info = await request('/files/' + encodeURIComponent(folder.id) +
            '?fields=id,name,mimeType,capabilities(canAddChildren)&supportsAllDrives=true');
          if (info.mimeType !== folderType) throw Error('Select a Drive folder.');
          const children = await list("'" + quote(info.id) + "' in parents and mimeType = '" + folderType + "'");
          if (version !== revision || !dialog.open) return;
          if (remember && current) stack.push(current);
          current = {...info, drive: true};
          location.replaceChildren(...[...stack, current].map((item, index) =>
            button(item.name, () => {
              const path = [...stack, current];
              stack = path.slice(0, index);
              browse(item, false);
            })));
          showRows(children);
          status.textContent = children.length ? 'Open a subfolder or use the folder shown above.' : 'This folder has no subfolders. You can select it.';
          use.disabled = kind === 'destination' && info.capabilities?.canAddChildren !== true;
          if (use.disabled) status.textContent = 'You can view this folder, but cannot add files to it.';
        } catch (error) {
          status.textContent = error.message;
          use.disabled = true;
        } finally { if (version === revision) busy = false; }
      }
      dialog.addEventListener('close', () => { revision++; resolve(null); dialog.remove(); });
      dialog.append(title, status, location, rows, actions, navigation, search);
      document.body.append(dialog);
      dialog.showModal();
      if (token && Date.now() < expires) browse({id:'root'}, false);
      else status.textContent = 'Close this picker and tap Google Drive again to authorize.';
    });
  }
  async function readSource(folder) {
    const images = (await list("'" + quote(folder.id) + "' in parents")).filter(file => /\.(png|jpe?g|webp)$/i.test(file.name));
    if (!images.length || images.length > 20) throw Error('Choose a Drive folder with 1 to 20 images.');
    const files = [];
    let total = 0;
    for (const image of images) {
      const response = await fetch(api + '/files/' + encodeURIComponent(image.id) + '?alt=media&supportsAllDrives=true', {
        headers: {Authorization:'Bearer ' + token}, credentials:'omit',
      });
      if (!response.ok) { await responseData(response); }
      const blob = await response.blob();
      total += blob.size;
      if (total > 8 * 1024 * 1024) throw Error('Source images must total at most 8 MiB.');
      files.push(new File([blob], image.name, {type:blob.type}));
    }
    return files;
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
  async function save(result, destination, progress) {
    if (!destination?.drive || !destination.id) throw Error('Choose a Google Drive destination first.');
    result.driveReceipts ||= {};
    result.driveParents ||= {};
    const rootInfo = await request('/files/' + encodeURIComponent(destination.id) + '?fields=id,capabilities(canAddChildren)&supportsAllDrives=true');
    if (!rootInfo.capabilities?.canAddChildren) throw Error('You cannot save images in the selected Drive folder.');
    let saved = 0;
    for (const file of result.outputFiles) {
      const parts = file.path.split('/');
      if (parts.length !== 2 || parts.some(part => !part || part === '.' || part === '..')) throw Error('Invalid sorted output path.');
      const [color, name] = parts;
      const receiptKey = destination.id + '/' + file.path;
      const receipt = result.driveReceipts[receiptKey] ||= {};
      if (!receipt.saved) {
        const parentKey = destination.id + '/' + color;
        const parent = result.driveParents[parentKey] ||= await ensureFolder(destination.id, color);
        const bytes = Uint8Array.from(atob(file.data), char => char.charCodeAt(0));
        const digest = Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', bytes)),
          byte => byte.toString(16).padStart(2, '0')).join('');
        if (!receipt.id) {
          const existing = await list("'" + quote(parent) + "' in parents and name = '" + quote(name) + "' and mimeType != '" + folderType + "'");
          const identical = existing.find(item => (item.sha256Checksum || item.appProperties?.froggerSha256) === digest);
          if (identical) {
            receipt.id = identical.id;
            receipt.saved = true;
            saved++;
            progress(saved, result.outputFiles.length);
            continue;
          }
          let outputName = name;
          let counter = 2;
          const dot = name.lastIndexOf('.');
          while ((await list("'" + quote(parent) + "' in parents and name = '" + quote(outputName) + "'")).length) {
            outputName = name.slice(0, dot) + '_' + counter++ + name.slice(dot);
          }
          receipt.name = outputName;
          receipt.id = (await request('/files/generateIds?count=1&space=drive&type=files')).ids[0];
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
          const metadata = {id:receipt.id, name:receipt.name, parents:[parent], appProperties:{froggerJob:result.jobId, froggerSha256:digest}};
          const body = new Blob([
            '--' + boundary + '\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n',
            JSON.stringify(metadata), '\r\n--' + boundary + '\r\nContent-Type: application/octet-stream\r\n\r\n',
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
  function chooseSource() {
    return new Promise(resolve => {
      const dialog = document.createElement('dialog');
      dialog.setAttribute('aria-label', 'Choose image source');
      dialog.style.cssText = 'background:#103d30;color:#fff;border:1px solid #c9a84f;border-radius:12px;padding:18px';
      for (const [label, value] of [['Device images', 'device'], ['Google Drive folder', 'drive'], ['Cancel', null]]) {
        const button = document.createElement('button');
        button.type = 'button';
        button.textContent = label;
        button.style.cssText = 'min-height:44px;background:#c9a84f;color:#103d30;border:0;border-radius:7px;padding:10px;margin:6px';
        button.addEventListener('click', () => { resolve(value); dialog.close(); });
        dialog.append(button);
      }
      dialog.addEventListener('close', () => { resolve(null); dialog.remove(); });
      document.body.append(dialog);
      dialog.showModal();
    });
  }
  function chooseDestination() {
    return new Promise(resolve => {
      const dialog = document.createElement('dialog');
      dialog.setAttribute('aria-label', 'Choose destination');
      dialog.style.cssText = 'background:#103d30;color:#fff;border:1px solid #c9a84f;border-radius:12px;padding:18px';
      const status = document.createElement('p');
      status.setAttribute('role', 'status');
      let googleButton;
      for (const label of ['Device', 'Google Drive', 'Cancel']) {
        const button = document.createElement('button');
        button.type = 'button';
        button.textContent = label;
        if (label === 'Google Drive') { googleButton = button; button.disabled = true; }
        button.style.cssText = 'min-height:44px;background:#c9a84f;color:#103d30;border:0;border-radius:7px;padding:10px 16px;margin:6px';
        button.addEventListener('click', async () => {
          try {
            if (label === 'Device') {
              const handle = typeof window.showDirectoryPicker === 'function'
                ? await window.showDirectoryPicker({mode:'readwrite'}) : null;
              resolve({device:true, handle, name:handle?.name || 'Choose location in Save to Files after sorting', pendingLocation:!handle});
            } else if (label === 'Google Drive') {
              button.disabled = true;
              await authorize();
              resolve({provider:'drive'});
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
      dialog.append(status);
      document.body.append(dialog);
      dialog.showModal();
      prepare().then(() => { if (dialog.open) googleButton.disabled = false; })
        .catch(error => { status.textContent = error.message; });
    });
  }
  async function saveDevice(result, destination) {
    for (const file of result.outputFiles) {
      const [folderName, name] = file.path.split('/');
      const folder = await destination.handle.getDirectoryHandle(folderName, {create:true});
      const bytes = Uint8Array.from(atob(file.data), char => char.charCodeAt(0));
      let candidate = name, counter = 2, handle;
      while (true) {
        try {
          const existing = await folder.getFileHandle(candidate);
          const old = new Uint8Array(await (await existing.getFile()).arrayBuffer());
          if (old.length === bytes.length && old.every((value,index)=>value===bytes[index])) {
            handle = null;
            break;
          }
          const dot = name.lastIndexOf('.');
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
    }
  }
  window.GorgonFroggerDrive = {chooseFolder, chooseSource, chooseDestination, readSource, save, saveDevice};
})();
