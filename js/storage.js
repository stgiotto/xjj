// 全站讀取同一份公開資料。喜歡、略過與模擬配對仍屬於個別裝置。
(function (global) {
  const MATCHES_KEY = "xjj_matches_v1";
  const LIKES_KEY = "xjj_likes_v1";
  const PASSES_KEY = "xjj_passes_v1";
  const VIEWS_KEY = "xjj_visits_v1";

  function visits(){
    const stats = Object.create(null);
    try {
      const stored = JSON.parse(localStorage.getItem(VIEWS_KEY) || "{}");
      if (stored && typeof stored === "object" && !Array.isArray(stored)) {
        for (const [id, n] of Object.entries(stored)) {
          if (Number.isSafeInteger(n) && n >= 0) stats[id] = n;
        }
      }
    } catch { /* 無法讀取本機紀錄時從零開始。 */ }
    return stats;
  }
  async function getActiveMembers(){
    const rows=await global.XjjCatalog.members();
    const stats=visits();
    return rows.map(m=>({...m,views:(m.views||0)+(Number(stats[m.id])||0)}));
  }
  async function getMemberById(id){
    return (await getActiveMembers()).find(m=>m.id===id) || null;
  }
  async function bumpViews(id){
    const row=await getMemberById(id);
    if(!row)return null;
    const stats=visits();
    stats[id]=(Number(stats[id])||0)+1;
    try { localStorage.setItem(VIEWS_KEY, JSON.stringify(stats)); } catch { return row.views; }
    return row.views + 1;
  }
  function describeError(e){
    return e?.name==='AbortError' || e instanceof TypeError
      ? '連線中斷，請確認網路後重試。' : (e?.message || '讀取失敗，請稍後重試。');
  }

  function storedList(key) {
    try {
      const data = JSON.parse(localStorage.getItem(key) || "[]");
      return Array.isArray(data) ? data : [];
    } catch {
      return [];
    }
  }

  const getLikes = () => storedList(LIKES_KEY).filter(id => typeof id === "string");
  const getPasses = () => storedList(PASSES_KEY).filter(id => typeof id === "string");
  const getMatches = () => storedList(MATCHES_KEY).filter(item => typeof item?.id === "string");

  function likeMember(id) {
    const likes = getLikes();
    if (!likes.includes(id)) {
      likes.push(id);
      localStorage.setItem(LIKES_KEY, JSON.stringify(likes));
    }
    const mutualIds = ["m001", "m003", "m005", "m007", "m008", "m011"];
    const isMatch = mutualIds.includes(id) || Math.random() < 0.35;
    if (isMatch) {
      const matches = getMatches();
      if (!matches.find((x) => x.id === id)) {
        matches.push({ id, at: Date.now() });
        localStorage.setItem(MATCHES_KEY, JSON.stringify(matches));
      }
      return true;
    }
    return false;
  }

  function passMember(id) {
    const passes = getPasses();
    if (!passes.includes(id)) {
      passes.push(id);
      localStorage.setItem(PASSES_KEY, JSON.stringify(passes));
    }
  }

  async function getSwipeQueue() {
    const likes = new Set(getLikes());
    const passes = new Set(getPasses());
    const active = await getActiveMembers();
    return active.filter((m) => !likes.has(m.id) && !passes.has(m.id));
  }

  function resetMatchState() {
    localStorage.removeItem(LIKES_KEY);
    localStorage.removeItem(PASSES_KEY);
    localStorage.removeItem(MATCHES_KEY);
  }

  global.XinXianStore = {
    getActiveMembers, getMemberById, bumpViews, describeError,
    getLikes, getPasses, getMatches, likeMember, passMember, getSwipeQueue, resetMatchState
  };
})(window);
