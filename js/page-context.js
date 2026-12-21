// GitHub Pages 不能在 HTML 的 CSP meta 裡設定 frame-ancestors。
// 瀏覽器端的額外保護，嵌入頁面時不啟動前台或轉送後台連結。
if (window.self !== window.top) {
  document.documentElement.hidden = true;
  window.stop();
}
