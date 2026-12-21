(() => {
  const banner = document.createElement("figure");
  banner.className = "rose-poster";
  const picture = new Image(1672,941);
  picture.src = "img/wings.webp";
  picture.alt = "春宵秘境閣　一小時戀愛體驗站　絕色　圓夢仙緣、浪漫溫馨、現金驚喜、專業預約、舒壓時光";
  picture.fetchPriority = "high";
  banner.append(picture);
  document.currentScript.before(banner);
})();
