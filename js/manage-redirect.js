(() => {
  if (window.self !== window.top) return;
  const fragment = /^#edit=[A-Za-z0-9_-]{43}$/.test(location.hash) ? location.hash : "";
  // 僅傳給固定的後台位置，不轉交任何查詢參數。
  location.replace("https://xjj-catalog.robedglobe6.chatgpt.site/" + fragment);
})();
