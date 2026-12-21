// 海報文字和拱門背景分層排版，窄螢幕也能顯示所有字。
(() => {
  const poster = document.createElement("figure");
  poster.className = "rose-poster";
  poster.innerHTML = `
    <div class="poster-heading">
      <svg aria-hidden="true" class="poster-scroll" viewBox="0 0 300 45" fill="currentColor">
        <path d="M0 39 Q19 -4 92 25 C152 49 166 32 188 26 C233 14 273 4 300 37 C270 9 229 17 189 28 C138 46 120 40 83 28 Q22 7 0 39Z"/>
        <path d="M153 29q-9-12-24-10q12-6 24 10m3-1q7-12 22-9q-10-5-22 9m-2-5q-8-8 0-15q7 6 0 15Z"/>
        <circle cx="154" cy="30" r="2.5"/>
      </svg>
      <div class="poster-title">春宵秘境閣</div>
      <svg aria-hidden="true" class="poster-tail" viewBox="0 0 490 36" fill="currentColor">
        <path d="M21 4C77 37 133 -5 161 18C134 3 74 39 21 4Zm248 13c12-9 20-13 48-4c38 13 58 11 83-5c-21 23-55 22-88 8c-16-7-31-6-43 1Z"/>
      </svg>
      <div class="poster-sub"><span>一小時戀愛體驗站</span></div>
    </div>
    <div class="poster-side">
      <svg class="poster-frame" aria-hidden="true" viewBox="0 0 238 348" fill="none" stroke="currentColor">
        <defs>
          <path id="poster-flourish" d="M119 27C105 1 96 29 76 15M119 32C103 8 99 32 19 24M119 27C133 1 142 29 162 15M119 32C135 8 139 32 219 24"/>
          <path id="poster-border" d="M78 20H17Q15 35 3 41V322Q16 327 18 342H220Q222 327 235 322V41Q223 35 221 20H160"/>
          <path id="poster-inner" d="M70 25H21Q19 38 8 44V319Q18 324 22 337H216Q220 324 230 319V44Q219 38 217 25H168"/>
          <linearGradient id="poster-metal" x1="0" y1="0" x2="0.5" y2="1">
            <stop stop-color="#fff8cf"/><stop offset="0.58" stop-color="#ffe5ac"/><stop offset="1" stop-color="#f39763"/>
          </linearGradient>
          <symbol id="poster-heart" viewBox="0 0 24 24"><path stroke="none" fill="url(#poster-metal)" d="M12 22C10 19 1 13 1 7.5A5.8 5.8 0 0 1 12 5A5.8 5.8 0 0 1 23 7.5C23 13 14 19 12 22Z"/></symbol>
          <symbol id="poster-glass" viewBox="0 0 24 30">
            <path d="M3 1H21M3 29H21M5 2Q5 10 12 15Q19 20 19 28H5Q5 20 12 15Q19 10 19 2Z" stroke-width="1.6" stroke-linecap="round" fill="none"/>
            <path d="M7 7L17 6L12 14ZM6 27L12 21L18 27Z" stroke="none" fill="url(#poster-metal)"/>
          </symbol>
        </defs>
        <use href="#poster-border" fill="#29061c" fill-opacity=".35" stroke-width="1.35"/>
        <use href="#poster-inner"/><use href="#poster-flourish" stroke-width="1.4"/>
        <path d="M119 18L114 10L119 1L124 10Z" fill="currentColor"/>
        <circle cx="119" cy="25" r="2" fill="currentColor"/>
      </svg>
      <div class="poster-list">
        <div>
          <svg aria-hidden="true" viewBox="0 0 32 20" class="poster-star"><path fill="currentColor" d="M0 10L20 9Q24 9 24 1Q25 9 32 10Q25 11 24 19Q24 11 20 11Z"/></svg>
          <span>絕色</span>
          <svg aria-hidden="true" viewBox="0 0 30 30"><path fill="currentColor" d="M14 2A13 13 0 1 0 28 18A11 11 0 0 1 14 2ZM24 2Q24 9 29 9Q24 9 24 16Q23 9 18 9Q23 9 24 2Z"/></svg>
        </div>
        <div>
          <svg aria-hidden="true" viewBox="0 0 24 24"><use href="#poster-heart"/></svg>
          <span>浪漫秘境</span>
          <svg aria-hidden="true" viewBox="0 0 27 33" stroke="currentColor" stroke-width="2.3" fill="none"><circle cx="17.8" cy="9.2" r="8"/><path d="M14 16L3 31M4 28L9 31M7 24L11 27"/></svg>
        </div>
        <div>
          <svg aria-hidden="true" viewBox="0 0 24 24"><use href="#poster-heart"/></svg>
          <span>現金體驗</span>
          <svg aria-hidden="true" viewBox="0 0 24 30" stroke="currentColor"><use href="#poster-glass"/></svg>
        </div>
        <div>
          <svg aria-hidden="true" viewBox="0 0 24 24"><use href="#poster-heart"/></svg>
          <span>舒壓放鬆</span>
          <svg aria-hidden="true" viewBox="0 0 30 30">
            <circle cx="15" cy="15" r="14" fill="url(#poster-metal)"/><circle cx="15" cy="15" r="11.5" stroke="#cd873c" fill="none"/>
            <path d="M15 6V24M20 10C15 6 6 12 15 15C24 18 15 24 10 20" stroke="#a45c24" stroke-width="1.9" fill="none"/>
          </svg>
        </div>
        <div>
          <svg aria-hidden="true" viewBox="0 0 24 24"><use href="#poster-heart"/></svg>
          <span>沉浸互動</span>
          <svg aria-hidden="true" viewBox="0 0 24 30" stroke="currentColor"><use href="#poster-glass"/></svg>
        </div>
      </div>
      <div class="poster-label">預約體驗</div>
    </div>`;
  document.currentScript.before(poster);
})();
