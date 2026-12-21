// 公開名冊不帶登入資訊。個人的舊示範資料不會上傳或混進公開清單。
(() => {
  const api = window.XJJ_ORIGIN;
  let latest;
  let loading;
  function photos(list) {
    return Array.isArray(list) ? list.filter(url =>
      typeof url === 'string' && (/^img\/demo\/[1-6]\.svg$/.test(url) ||
        (url.startsWith(api + '/') && /^\/media\/[a-f0-9-]{36}\.jpg$/.test(url.slice(api.length))))
    ) : [];
  }

  async function read(path) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 12000);
    try {
      const res = await fetch(api + '/api/' + path, {
        cache:'no-store', credentials:'omit', signal:controller.signal, redirect:'error'
      });
      if (!res.ok) throw new Error('暫時無法讀取會員清單，請稍後重試。');
      return await res.json();
    } finally { clearTimeout(timeout); }
  }

  async function load() {
    const data = await read('catalog');
    if (!Array.isArray(data.members) || typeof data.version !== 'string') {
      throw new Error('無法取得最新清單，請重新整理。');
    }
    data.members = data.members.filter(m => m.active !== false).map(m => {
      const images = photos(m.photos);
      const reviews = Array.isArray(m.reviews)
        ? m.reviews.map(r => ({...r, photos:photos(r.photos)})) : [];
      return {...m, photos:images, photo:images[0] || '', reviews};
    });
    const changed = latest?.version !== data.version;
    latest = data;
    return changed;
  }

  function refresh(checkVersion) {
    loading ||= (async () => {
      if (checkVersion && latest && (await read('version')).version === latest.version) return false;
      return load();
    })().finally(() => { loading = null; });
    return loading;
  }

  async function recheck() {
    if (document.hidden || loading) return;
    try {
      if (await refresh(true)) window.dispatchEvent(new Event('xjj-catalog-changed'));
    } catch (_) { /* 斷線時保留畫面，連線恢復後重新同步。 */ }
  }
  window.addEventListener('focus', recheck);
  window.addEventListener('online', recheck);
  window.addEventListener('pageshow', e => { if(e.persisted) recheck(); });
  document.addEventListener('visibilitychange', recheck);
  setInterval(recheck, 15000);

  window.XjjCatalog = {
    async members() {
      if (!latest) await refresh(false);
      return latest.members;
    }
  };
})();
