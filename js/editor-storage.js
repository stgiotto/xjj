(() => {
  "use strict";
  const key = /^#edit=([A-Za-z0-9_-]{43})$/.exec(location.hash)?.[1];
  // A pasted link may change just the fragment of this open tab.
  window.addEventListener("hashchange", () => location.reload());
  let cache;
  let loading;
  const copy = value => structuredClone(value);
  const badLink = () => Object.assign(new Error("請使用完整的後台連結。"), { badLink: true });
  async function authorized(path, changes) {
    if (!key) throw badLink();
    const headers = { "X-Edit-Key": key };
    const options = {
      headers, cache: "no-store", mode: "cors", credentials: "omit",
      redirect: "error", referrerPolicy: "no-referrer"
    };
    if (changes) {
      headers["Content-Type"] = "application/json";
      headers["X-Edit-Catalog"] = "1";
      options.method = "POST";
      options.body = JSON.stringify({ version: cache.version, ...changes });
    }
    const res = await fetch(window.XJJ_ORIGIN + path, options);
    if (res.status === 401 || res.status === 403) throw badLink();
    return res;
  }
  async function request(changes) {
    const res = await authorized("/api/admin", changes);
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "連線失敗，請重新整理頁面。");
    cache = data;
    return cache;
  }
  async function loadPhoto(path) {
    if (!/^\/media\/[a-f0-9-]{36}\.jpg$/.test(path)) throw Error("圖片路徑無效。");
    const res = await authorized(path);
    if (!res.ok || res.headers.get("Content-Type")?.split(";")[0] !== "image/jpeg") {
      throw Error("無法載入照片。");
    }
    return res.blob();
  }
  async function members() {
    if (!cache) {
      loading ||= request().finally(() => loading = null);
      await loading;
    }
    return copy(cache.members);
  }
  async function change(payload) {
    if (!cache) throw new Error("資料載入中，請稍後再試。");
    await request(payload);
    return true;
  }
  window.XinXianStore = {
    hasLink: Boolean(key),
    loadPhoto,
    getMembers:members,
    getMemberById:async id=>(await members()).find(m=>m.id===id),
    upsertMember:member=>change({action:"save",member}),
    toggleMemberActive:id=>change({action:"toggle",id}),
    deleteMember:id=>change({action:"delete",id}),
    genId:()=> "m"+crypto.randomUUID(),
    describeError:e=>e.message||"儲存失敗，請稍後再試。"
  };
})();
