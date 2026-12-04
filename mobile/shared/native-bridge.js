/* Installed-app bridge. Browsers without the native host gain no filesystem access. */
(() => {
  if (window.FroggerNative) return;
  const apple = window.webkit?.messageHandlers?.froggerFiles;
  const android = window.froggerFiles;
  if (!apple && !android) return;
  const pending = new Map();
  if (android) android.onmessage = event => {
    const reply = JSON.parse(event.data);
    const request = pending.get(reply.id);
    if (!request) return;
    pending.delete(reply.id);
    clearTimeout(request.timer);
    if (reply.error) request.reject(Object.assign(Error(reply.error.message), {name: reply.error.code === 'CANCELLED' ? 'AbortError' : 'Error'}));
    else request.resolve(reply.result);
  };
  function call(method, params = {}) {
    if (apple) return apple.postMessage({method, params}).catch(error => {
      if (String(error.message).includes('CANCELLED')) error.name = 'AbortError';
      throw error;
    });
    return new Promise((resolve, reject) => {
      const id = crypto.randomUUID();
      const timer = setTimeout(() => { pending.delete(id); reject(Error('Device request timed out. Reopen the folder picker.')); }, 300000);
      pending.set(id, {resolve, reject, timer});
      android.postMessage(JSON.stringify({id, method, params}));
    });
  }
  window.FroggerNative = Object.freeze({
    chooseDirectory: params => call('chooseDirectory', params),
    readFiles: params => call('readFiles', params),
    writeFiles: params => call('writeFiles', params),
  });
})();
