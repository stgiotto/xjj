/* Only same-origin images and local compressed JPEG previews are displayed. */
window.XinXianUI = (() => {
  function photo(src, alt = "", hidden = false) {
    if (typeof src !== "string" || !src) return null;
    try {
      const url = new URL(src, location.href);
      const media = src.startsWith(window.XJJ_ORIGIN + "/media/") && /^\/media\/[a-f0-9-]{36}\.jpg$/.test(src.slice(window.XJJ_ORIGIN.length));
      if (!media && !/^img\/demo\/[1-6]\.svg$/.test(src) && !src.startsWith("data:image/jpeg;base64,")) return null;
      const img = new Image();
      img.alt = alt;
      if (hidden && media) {
        // Keep the saved URL intact. The edit key must never be added to an image URL.
        window.XinXianStore.loadPhoto(src.slice(window.XJJ_ORIGIN.length)).then(blob => {
          if (!img.isConnected) return;
          const preview = URL.createObjectURL(blob);
          img.onload = img.onerror = () => URL.revokeObjectURL(preview);
          img.src = preview;
        }).catch(() => { img.alt = "圖片載入失敗"; });
      } else {
        img.loading = "lazy";
        img.src = url.href;
      }
      return img;
    } catch {
      return null;
    }
  }

  function memberPhotos(m) {
    if (Array.isArray(m?.photos)) return m.photos.filter(Boolean);
    return m?.photo ? [m.photo] : [];
  }

  async function compress(file) {
    const img = new Image();
    const uri = URL.createObjectURL(file);
    try {
      img.src = uri;
      await img.decode();
      const scale = Math.min(1, 720 / Math.max(img.naturalWidth, img.naturalHeight));
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
      canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
      const ctx = canvas.getContext("2d");
      ctx.fillStyle = "#fff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      return canvas.toDataURL("image/jpeg", 0.76);
    } finally {
      URL.revokeObjectURL(uri);
    }
  }
  return { photo, memberPhotos, compress };
})();
