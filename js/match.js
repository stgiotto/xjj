document.addEventListener("DOMContentLoaded", () => {
  const area = document.getElementById("swipe-area");
  const queueInfo = document.getElementById("queue-info");
  const matchPair = document.getElementById("match-pair");
  const matchMsg = document.getElementById("match-msg");
  const matchModal = document.getElementById("match-modal");
  let queue = [];
  let current = null;
  let animating = false;
  let queueRequest = 0;
  let matchId = null;
  let retryTimer;

  const meAvatar = `<div class="avatar avatar-lg" style="${XinXianUI.avatarStyle(265)}">我</div>`;

  function showMatch(member) {
    matchId = member.id;
    matchPair.innerHTML = `
      ${meAvatar}
      <span class="heart">♡</span>
      ${XinXianUI.avatarHtml(member, "avatar-lg")}`;
    matchMsg.textContent = `你與 ${member.name} 互相有好感，可以開始認識對方了。`;
  }

  async function refreshMatch(request) {
    if (!matchModal.classList.contains("open") || !matchId) return;
    try {
      const member = await XinXianStore.getMemberById(matchId);
      if (request !== queueRequest || !matchModal.classList.contains("open")) return;
      if (member && member.active !== false) return showMatch(member);
      XinXianUI.closeModal("match-modal");
      matchId = null;
      matchPair.replaceChildren();
      matchMsg.textContent = "";
    } catch (err) {
      if (request === queueRequest) console.warn("[match] 更新配對資料失敗", err);
    }
  }

  async function refreshQueue(request, keepId) {
    const next = (await XinXianStore.getSwipeQueue()).filter((m) => m.active !== false);
    if (request !== queueRequest) return;
    // 背景更新時保留正在看的卡片，避免新上架資料改變按鈕所指的對象。
    const index = next.findIndex((m) => m.id === keepId);
    if (index > 0) next.unshift(...next.splice(index, 1));
    while (next.length) {
      try {
        const full = await XinXianStore.getMemberById(next[0].id);
        if (request !== queueRequest) return;
        if (!full || full.active === false) {
          next.shift();
          continue;
        }
        next[0] = full;
      } catch (err) {
        if (request !== queueRequest) return;
        console.warn("[match] 讀取完整會員資料失敗，改用摘要", err);
      }
      break;
    }
    queue = next;
    current = next[0] || null;
    render();
  }

  function render() {
    const matches = XinXianStore.getMatches().length;
    queueInfo.textContent = current
      ? `剩餘 ${queue.length} 位 · 已配對 ${matches} 人`
      : `沒有更多對象 · 已配對 ${matches} 人`;

    if (!current) {
      area.innerHTML = `
        <div class="glass-card swipe-card">
          <div class="avatar avatar-xl" style="${XinXianUI.avatarStyle(220)}">✓</div>
          <h2>今天先到這裡</h2>
          <p class="bio">你可以重設配對紀錄，或到瀏覽頁看看更多會員。</p>
          <div class="swipe-actions" style="justify-content:center">
            <button type="button" class="btn btn-primary" id="empty-reset">重設並再試</button>
          </div>
        </div>`;
      const btn = document.getElementById("empty-reset");
      if (btn) btn.addEventListener("click", () => {
        XinXianStore.resetMatchState();
        refreshSafe();
      });
      return;
    }

    const m = current;
    area.innerHTML = `
      <article class="glass-card swipe-card" id="current-card">
        ${XinXianUI.avatarHtml(m, "avatar-xl")}
        <h2>${XinXianUI.escapeHtml(m.name)}，${XinXianUI.escapeHtml(m.age)}</h2>
        <div class="meta">${XinXianUI.escapeHtml(m.city)} · ${XinXianUI.escapeHtml(m.gender)}</div>
        <p class="bio">${XinXianUI.escapeHtml(m.bio)}</p>${XinXianUI.reviewsHtml(m)}
              </article>
      <div class="swipe-actions">
        <button type="button" class="btn btn-icon btn-pass" id="btn-pass" title="略過" aria-label="略過">✕</button>
        <button type="button" class="btn btn-icon btn-like" id="btn-like" title="喜歡" aria-label="喜歡">♡</button>
      </div>`;

    document.getElementById("btn-pass").addEventListener("click", () => act("pass"));
    document.getElementById("btn-like").addEventListener("click", () => act("like"));
  }

  function act(type) {
    if (!current || animating || matchModal.classList.contains("open") || document.getElementById("age-gate")) return;
    animating = true;
    ++queueRequest;
    clearTimeout(retryTimer);
    const card = document.getElementById("current-card");
    const member = current;
    if (card) card.classList.add(type === "like" ? "fly-right" : "fly-left");

    setTimeout(() => {
      if (type === "like") {
        const matched = XinXianStore.likeMember(member.id);
        if (matched) {
          showMatch(member);
          XinXianUI.openModal("match-modal");
        }
      } else {
        XinXianStore.passMember(member.id);
      }
      animating = false;
      current = null;
      refreshSafe();
    }, 320);
  }

  document.getElementById("reset-swipes").addEventListener("click", () => {
    if (animating || matchModal.classList.contains("open")) return;
    if (confirm("確定要清除喜歡／略過／配對紀錄嗎？")) {
      XinXianStore.resetMatchState();
      refreshSafe();
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") act("pass");
    if (e.key === "ArrowRight") act("like");
  });

  function refreshSafe(background = false) {
    // 動畫完成後一定會重新載入，這段時間收到的通知由該次讀取一併處理。
    if (animating) return;
    clearTimeout(retryTimer);
    const request = ++queueRequest;
    if (!background) current = null;
    refreshMatch(request);
    return refreshQueue(request, current?.id).catch((err) => {
      if (request !== queueRequest) return;
      if (background && current) {
        console.warn("[match] 更新列表失敗，稍後重試", err);
        retryTimer = setTimeout(() => refreshSafe(true), 10000);
        return;
      }
      console.error(err);
      queueInfo.textContent = "";
      XinXianUI.showLoadError(area, err, start);
    });
  }

  function start() {
    area.innerHTML = `<div class="glass-card swipe-card"><p class="bio">載入中…</p></div>`;
    return refreshSafe();
  }
  window.addEventListener("xjj-catalog-changed", () => refreshSafe(true));
  start();
});
