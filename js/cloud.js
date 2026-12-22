// 公開名冊不帶登入資訊。個人的舊示範資料不會上傳或混進公開清單。
(() => {
  const api = window.XJJ_ORIGIN;
  let latest;
  let loading;
  const safeId = value => typeof value === 'string' && /^[a-zA-Z0-9_-]{1,70}$/.test(value);
  const text = (value, limit) => typeof value === 'string' ? value.slice(0, limit) : '';
  const count = value => Number.isSafeInteger(value) && value >= 0 ? value : 0;
  const mediaPattern = /^\/media\/[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}\.jpg$/;

  function photos(list, limit) {
    if (!Array.isArray(list)) return [];
    return list.slice(0, limit).filter(url =>
      typeof url === 'string' && (/^img\/demo\/[1-6]\.svg$/.test(url) ||
        (url.startsWith(api + '/') && mediaPattern.test(url.slice(api.length))))
    );
  }

  // 只保留前台需要的欄位。資料異常時，單筆會員或評價不影響其他項目。
  function publicMember(m) {
    if (m?.active !== true || !safeId(m.id) || !Number.isInteger(m.age) ||
        m.age < 18 || m.age > 80 || !text(m.name, 20).trim() || !text(m.city, 20).trim()) return null;
    const images = photos(m.photos, 6);
    const reviews = Array.isArray(m.reviews)
      ? m.reviews.slice(0, 500).filter(r => typeof r?.text === 'string')
        .map(r => ({ text:text(r.text, 400), at:text(r.at, 40), photos:photos(r.photos, 4) }))
      : [];
    return {
      id:m.id, active:true, name:text(m.name, 20), age:m.age, city:text(m.city, 20),
      bio:text(m.bio, 800), gender:text(m.gender, 20), photos:images, photo:images[0] || '', reviews,
      interests:Array.isArray(m.interests) ? m.interests.slice(0, 50).map(i => text(i, 80)) : [],
      heat:count(m.heat), views:count(m.views), createdDaysAgo:count(m.createdDaysAgo)
    };
  }

  async function read(path) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 12000);
    try {
      const res = await fetch(api + '/api/' + path, {
        cache:'no-store', credentials:'omit', signal:controller.signal, redirect:'error',
        mode:'cors', referrerPolicy:'no-referrer'
      });
      if (!res.ok) throw new Error('暫時無法讀取會員清單，請稍後重試。');
      return await res.json();
    } finally { clearTimeout(timeout); }
  }

  async function load() {
    const data = await read('catalog');
    if (!Array.isArray(data?.members) || typeof data.version !== 'string') {
      throw new Error('無法取得最新清單，請重新整理。');
    }
    const changed = latest?.version !== data.version;
    latest = { version:data.version, members:data.members.map(publicMember).filter(Boolean) };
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
