'use strict';
/* Общие утилиты. Всё лежит в одном пространстве имён App. */
const App = {
  user: null,
  books: null,
  genres: [],
  cleanup: null, // снимает таймеры/обработчики предыдущего экрана
  root: document.getElementById('app')
};

App.esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

App.api = async (url, method = 'GET', body) => {
  let res;
  try {
    res = await fetch('/api' + url, {
      method,
      credentials: 'same-origin',
      headers: body ? { 'Content-Type': 'application/json' } : {},
      body: body ? JSON.stringify(body) : undefined
    });
  } catch {
    throw new Error('Нет соединения с сервером');
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    if (res.status === 401 && App.user) {
      App.user = null;
      location.hash = '#/login';
    }
    throw new Error(data.error || 'Что-то пошло не так');
  }
  return data;
};

App.toast = (message) => {
  const el = document.getElementById('toast');
  el.textContent = message;
  el.classList.add('show');
  clearTimeout(App.toastTimer);
  App.toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
};

/* Действие пользователя: ошибка показывается тостом, а не теряется */
App.run = async (fn) => {
  try { await fn(); } catch (err) { App.toast(err.message); }
};

App.setTheme = (theme) => {
  document.documentElement.dataset.theme = theme;
  const bg = getComputedStyle(document.documentElement).getPropertyValue('--bg').trim();
  document.querySelector('meta[name="theme-color"]').content = bg;
  try { localStorage.setItem('theme', theme); } catch { /* приватный режим */ }
};

App.setUser = (user) => {
  App.user = user;
  if (user) App.setTheme(user.theme);
};

/* Запасная обложка: рисуется CSS, поэтому работает без интернета */
App.hue = (slug) => [...slug].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 360, 7);

App.cover = (b, extra = '') => `
  <div class="cover ${extra}" style="--hue:${App.hue(b.slug)}">
    <div class="cover-fallback">
      <strong>${App.esc(b.titleLatin)}</strong>
      <em>${App.esc(b.titleCyrillic)}</em>
      <small>${App.esc(b.authorLatin)}</small>
    </div>
    ${b.coverUrl ? `<img src="${App.esc(b.coverUrl)}" alt="" loading="lazy">` : ''}
  </div>`;

/* Битая картинка удаляется и открывает запасную обложку (inline onerror запрещён CSP) */
document.addEventListener('error', (e) => {
  if (e.target.tagName === 'IMG') e.target.remove();
}, true);

App.percent = (bookId, total) => {
  const p = App.user.progress.find((x) => x.book === bookId);
  return p && total ? Math.min(100, Math.round((p.read.length / total) * 100)) : 0;
};

App.loadBooks = async () => {
  if (!App.books) {
    const data = await App.api('/books');
    App.books = data.books;
    App.genres = data.genres;
  }
};

App.toggleFavorite = async (bookId) => {
  const has = App.user.favorites.includes(bookId);
  const { user } = await App.api(`/me/favorites/${bookId}`, has ? 'DELETE' : 'PUT');
  App.setUser(user);
  App.toast(has ? 'Убрано из избранного' : 'Добавлено в избранное');
  return !has;
};
