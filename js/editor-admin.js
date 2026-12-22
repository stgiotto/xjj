(() => {
  "use strict";
  const store = window.XinXianStore;
  const { memberPhotos, photo, compress } = window.XinXianUI;
  const $ = (id) => document.getElementById(id);
  const tbody = $("admin-tbody");
  const edit = $("edit-modal");
  const review = $("review-modal");
  const search = $("admin-search");
  const add = $("btn-add");
  const reload = $("btn-reload");
  const catalog = document.querySelector("main");
  const access = $("access");
  const retry = $("btn-retry");
  let members = [];
  let busy = false;
  let editing;
  let reviewing;

  function showAccess(retryable = false) {
    for (const dialog of [edit, review]) if (dialog.open) dialog.close();
    catalog.hidden = true;
    access.hidden = false;
    retry.hidden = !retryable;
    $("access-title").textContent = retryable ? "暫時無法開啟後台" :
      store.hasLink ? "這條連結已失效" : "請使用完整的後台連結";
    $("access-help").textContent = retryable ? "無法取得會員資料，請檢查網路連線後再試一次。" :
      "請從收到的訊息或書籤開啟完整網址，包含 #edit= 後面的內容。若連結失效，請向分享者索取最新連結。";
  }
  retry.onclick = () => location.reload();
  if (!store.hasLink) return showAccess();

  function element(tag, value, cls) {
    const el = document.createElement(tag);
    if (value != null) el.textContent = value;
    if (cls) el.className = cls;
    return el;
  }

  function button(label, action, cls) {
    const btn = element("button", label, cls);
    btn.type = "button";
    btn.addEventListener("click", action);
    return btn;
  }

  function notify(text, error = false, area = document.querySelector("dialog[open]") || document) {
    const box = area.querySelector(".notice");
    box.textContent = text;
    box.classList.toggle("error", error);
  }

  // Serialise saves, reads and image preparation to avoid losing pending file changes.
  async function task(work, pending = "儲存中…") {
    if (busy) return;
    busy = true;
    const scope = document.querySelector("dialog[open]") || document.querySelector("main");
    const controls = [...scope.querySelectorAll("button:enabled,input:enabled,textarea:enabled,select:enabled")];
    controls.forEach(el => el.disabled = true);
    notify(pending);
    try {
      await work();
    } catch (err) {
      if (err.badLink) return showAccess();
      const message = err.message || "操作失敗，請重試。";
      notify(/409|衝突|其他裝置|版本|conflict/i.test(message) ?
        "其他頁面已更新資料，請關閉視窗並重新載入，再試一次。" : message, true);
    } finally {
      controls.forEach(el => el.disabled = false);
      busy = false;
    }
  }

  for (const dialog of [edit, review]) {
    dialog.addEventListener("cancel", event => { if (busy) event.preventDefault(); });
    dialog.querySelectorAll(".modal-close,.cancel").forEach(btn => {
      btn.onclick = () => { if (!busy) dialog.close(); };
    });
  }

  function photoEditor(prefix, max) {
    const input = $(prefix + "-photo");
    const grid = $(prefix + "-photo-grid");
    let sources = [];
    let hidden = false;
    function draw() {
      grid.replaceChildren();
      sources.forEach((src, i) => {
        const tile = element("div", null, "thumb");
        const remove = button("✕", () => {
          if (busy) return;
          sources.splice(i, 1);
          draw();
        }, "remove");
        remove.setAttribute("aria-label", "移除第 " + (i + 1) + " 張");
        tile.append(photo(src, "照片 " + (i + 1), hidden) || element("small", "無預覽"), remove);
        grid.append(tile);
      });
    }
    input.onchange = () => {
      const files = Array.from(input.files);
      input.value = "";
      task(async () => {
        const errors = [];
        for (const file of files) {
          if (sources.length >= max) {
            errors.push("最多可放 " + max + " 張圖片。");
            break;
          }
          if (!/^image\/(jpeg|png|webp)$/.test(file.type)) {
            errors.push("請選擇 JPG、PNG 或 WebP 圖片。");
            continue;
          }
          try { sources.push(await compress(file)); }
          catch { errors.push("無法讀取圖片，請換一張再試。"); }
        }
        draw();
        notify([...new Set(errors)].join(" "), errors.length > 0);
      }, "處理圖片中…");
    };
    const set = (list = [], isHidden = false) => {
      hidden = isHidden;
      sources = list.slice(0, max);
      draw();
    };
    $(prefix + "-photo-clear").onclick = () => set();
    return { set, get: () => sources.slice() };
  }

  const photos = photoEditor("e", 6);
  const reviewPhotos = photoEditor("r", 4);
  (window.XINXIAN_CITIES || []).forEach(city => $("e-city").add(new Option(city, city)));
  const countBio = () => { $("e-bio-count").textContent = $("e-bio").value.length; };
  $("e-bio").oninput = countBio;
  function openEditor(member) {
    editing = member;
    $("edit-title").textContent = member ? "編輯會員" : "新增會員";
    $("e-id").value = member?.id || "";
    $("e-name").value = member?.name || "";
    $("e-age").value = member?.age || "";
    $("e-city").value = member?.city || "";
    $("e-bio").value = member?.bio || "";
    $("edit-visibility").textContent = member?.active === false ?
      "此會員已停用，重新啟用後訪客才能看到更新。" : "儲存後，這份會員檔案會公開顯示於前台。";
    photos.set(memberPhotos(member), member?.active === false);
    countBio();
    notify("", false, edit);
    edit.showModal();
  }

  function drawReviews(member) {
    reviewing = member;
    const list = $("review-list");
    const reviews = [...(member.reviews || [])].reverse();
    $("review-subtitle").textContent = member.name + " · " + reviews.length + " 則評價 · " +
      (member.active === false ? "目前已隱藏" : "儲存後公開");
    list.replaceChildren();
    if (!reviews.length) list.append(element("p", "尚無評價。"));
    reviews.forEach(r => {
      const entry = element("article");
      const remove = button("刪除", () => {
        if (!confirm("確定刪除這則評價及附圖？")) return;
        task(() => saveReviews(reviews.filter(item => item.id !== r.id).reverse(), "評價已刪除。"));
      }, "danger");
      remove.dataset.rmReview = r.id;
      entry.append(remove, element("p", r.text), element("small", r.at || ""));
      const pics = element("div", null, "pics");
      (r.photos || []).forEach(src => {
        const img = photo(src, "評價圖片", member.active === false);
        if (img) pics.append(img);
      });
      entry.append(pics);
      list.append(entry);
    });
  }

  function openReviews(member) {
    $("r-member-id").value = member.id;
    $("r-text").value = "";
    reviewPhotos.set();
    drawReviews(member);
    notify("", false, review);
    review.showModal();
  }

  function render() {
    const q = search.value.trim().toLowerCase();
    const list = members.filter(m => [m.name, m.city, m.bio, m.gender].join(" ").toLowerCase().includes(q));
    $("count").textContent = "共 " + list.length + " 位會員，已啟用 " + list.filter(m => m.active !== false).length + " 位";
    tbody.replaceChildren();
    if (!list.length) {
      const row = tbody.insertRow();
      const cell = row.insertCell();
      cell.colSpan = 5;
      cell.className = "empty";
      cell.textContent = q ? "沒有符合的會員。" : "尚無會員，請新增第一份檔案。";
    }
    for (const m of list) {
      const on = m.active !== false;
      const row = tbody.insertRow();
      row.dataset.id = m.id;
      const user = element("div", null, "cell-user");
      const pics = memberPhotos(m);
      const summary = element("div");
      summary.append(element("strong", m.name), element("p", m.bio),
        element("small", pics.length + " 張照片 · " + (m.reviews?.length || 0) + " 則評價"));
      user.append(photo(pics[0], "", !on) || element("span", (m.name || "？").slice(0, 1), "initial"), summary);
      row.insertCell().append(user);
      row.insertCell().textContent = m.age + " 歲";
      row.insertCell().textContent = m.city;
      row.insertCell().append(element("span", on ? "已啟用" : "已停用", on ? "badge on" : "badge"));
      const actions = element("div", null, "actions-cell");
      const options = [
        ["edit", "編輯", () => openEditor(m)],
        ["review", "評價", () => openReviews(m)],
        ["toggle", on ? "停用" : "啟用", () => task(async () => {
          await store.toggleMemberActive(m.id);
          await refresh(on ? "已停用，前台將隱藏這份會員檔案。" : "已啟用，前台將顯示這份會員檔案。");
        })],
        ["delete", "刪除", () => {
          if (!confirm("確定永久刪除「" + m.name + "」的檔案、照片及評價？此操作無法復原。")) return;
          task(async () => {
            await store.deleteMember(m.id);
            await refresh("會員已刪除。");
          });
        }]
      ];
      for (const [act, label, fn] of options) {
        const btn = button(label, () => { if (!busy) fn(); }, act === "delete" ? "danger" : "");
        btn.dataset.act = act;
        actions.append(btn);
      }
      row.insertCell().append(actions);
    }
  }

  async function refresh(message = "") {
    try {
      members = await store.getMembers();
      window.updateCapacity();
      render();
      access.hidden = true;
      catalog.hidden = false;
      add.disabled = false;
      if (review.open) {
        const m = members.find(m => m.id === reviewing.id);
        if (m) drawReviews(m);
        else review.close();
      }
      notify(message);
    } catch (err) {
      if (err.badLink || catalog.hidden) return showAccess(!err.badLink);
      if (!members.length) tbody.replaceChildren();
      notify(message + " 清單無法更新，請重新載入。" + (err.message || ""), true);
    }
  }

  $("edit-form").onsubmit = event => {
    event.preventDefault();
    const name = $("e-name").value.trim();
    const bio = $("e-bio").value.trim();
    if (!name || !bio) return notify("請填寫姓名與介紹文字。", true);
    const m = {
      id: store.genId(), gender: "女", avatarHue: 210, interests: [], active: true,
      createdDaysAgo: 0, heat: 50, views: 0, reviews: [], ...editing,
      name, age: Number($("e-age").value), city: $("e-city").value, bio,
      photos: photos.get(), photo: photos.get()[0] || ""
    };
    task(async () => {
      await store.upsertMember(m);
      edit.close();
      if (!editing) search.value = "";
      await refresh(m.active === false ? "已儲存，會員仍維持停用。" : "已儲存，會員檔案已公開。");
    });
  };

  async function saveReviews(reviews, message, clearDraft = false) {
    await store.upsertMember({ ...reviewing, reviews });
    if (clearDraft) {
      $("r-text").value = "";
      reviewPhotos.set();
    }
    await refresh(message);
  }
  $("review-form").onsubmit = event => {
    event.preventDefault();
    const text = $("r-text").value.trim();
    if (!text) return notify("請先輸入評價內容。", true);
    const at = new Date().toLocaleString("zh-TW", { timeZone: "Asia/Taipei", hour12: false });
    const r = { id: store.genId(), text, photos: reviewPhotos.get(), at };
    task(() => saveReviews([...(reviewing.reviews || []), r], "評價已新增。", true));
  };
  search.oninput = render;
  $("btn-copy").onclick = async () => {
    try {
      await navigator.clipboard.writeText(location.href);
      notify("已複製後台連結，請妥善保存。");
    } catch {
      notify("請從瀏覽器網址列複製完整連結。", true);
    }
  };
  add.onclick = () => openEditor(null);
  reload.onclick = () => location.reload();
  task(() => refresh(), "載入中…");
})();
