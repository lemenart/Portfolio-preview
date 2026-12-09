(function (root) {
  'use strict';
  const allowedProjects = ['cases/brand.html', 'cases/polytech.html', 'cases/alga.html', 'cases/type.html', 'cases/tetk.html'];
  function safeLink(value) {
    const link = String(value || '').trim();
    if (!link) return '';
    if (allowedProjects.includes(link)) return link;
    try { const url = new URL(link); if (['https:', 'http:'].includes(url.protocol)) return url.href; } catch (_) {}
    throw new Error('Выберите проект из списка или вставьте полную ссылку с https://.');
  }
  function isImage(image) {
    return typeof image === 'string' && image.length <= 22000000 &&
      (/^data:image\/(png|jpeg|webp|gif);base64,[A-Za-z0-9+/]+={0,2}$/.test(image) ||
       /^assets\/gallery\/[a-z0-9-]+\.webp$/.test(image));
  }
  function normalize(record) {
    if (!record || typeof record !== 'object') throw new Error('Неверный формат карточки.');
    const image = record.image;
    const additionalImages = record.additionalImages ?? [];
    if (!isImage(image) || !Array.isArray(additionalImages) || !additionalImages.every(isImage)) {
      throw new Error('Поддерживаются изображения JPG, PNG, WebP и GIF до 15 МБ.');
    }
    return {id: String(record.id || '').slice(0,100), title: String(record.title || '').trim().slice(0,120), link: safeLink(record.link), image, additionalImages, lightCover: record.lightCover === true, createdAt: Number.isFinite(record.createdAt) ? record.createdAt : Date.now()};
  }
  function parseBackup(text) {
    const data = JSON.parse(text);
    if (data.version !== 1 || !Array.isArray(data.items) || data.items.length > 200) throw new Error('Нужен файл копии галереи, до 200 изображений.');
    return data.items.map(normalize);
  }
  const api = {safeLink, normalize, parseBackup};
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.GalleryCore = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
