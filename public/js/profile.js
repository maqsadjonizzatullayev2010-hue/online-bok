'use strict';
App.profile = async () => {
  await App.loadBooks();
  const { user } = await App.api('/me');
  App.setUser(user);

  const themes = [['dark', 'Тёмная'], ['light', 'Светлая'], ['sepia', 'Сепия'], ['emerald', 'Изумруд и золото']];
  const avatars = ['📚', '🦉', '🌙', '🖋️', '🌿', '⭐', '🐪', '🏛️'];
  const byId = new Map(App.books.map((b) => [b._id, b]));
  const reading = [...user.progress]
    .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))
    .filter((p) => byId.has(p.book));
  const marks = user.bookmarks.filter((m) => byId.has(m.book));

  App.root.innerHTML = `
    <section class="page">
      <header class="top"><h1>Профиль</h1></header>
      <div class="card who">
        <div class="avatar big">${App.esc(user.avatar)}</div>
        <div><h2>${App.esc(user.name)}</h2><p class="meta">${App.esc(user.email)}</p><p class="meta">Возраст: ${user.age}</p></div>
      </div>
      <div class="stats">
        <div><b>${user.favorites.length}</b><span>сохранено книг</span></div>
        <div><b>${reading.length}</b><span>читаю</span></div>
        <div><b>${marks.length}</b><span>закладок</span></div>
      </div>
      <div class="card">
        <h3>Тема оформления</h3>
        <div class="themes">${themes.map(([id, label]) => `<button data-theme-pick="${id}" data-theme="${id}" aria-pressed="${user.theme === id}">${label}</button>`).join('')}</div>
      </div>
      <div class="card">
        <h3>Аватар</h3>
        <div class="avatars">${avatars.map((a) => `<button data-avatar="${a}" aria-pressed="${user.avatar === a}">${a}</button>`).join('')}</div>
      </div>
      <div class="card">
        <h3>Прогресс чтения</h3>
        ${reading.length ? reading.map((p) => {
          const b = byId.get(p.book);
          const pct = App.percent(b._id, b.chapterCount);
          return `<a class="row" href="#/read/${b.slug}"><span>${App.esc(b.titleLatin)} · ${pct}%</span><span class="bar"><i style="width:${pct}%"></i></span></a>`;
        }).join('') : '<p class="meta">Вы ещё не начали читать.</p>'}
      </div>
      <div class="card">
        <h3>Закладки</h3>
        ${marks.length ? marks.map((m) => {
          const b = byId.get(m.book);
          return `<div class="mark-row"><a href="#/read/${b.slug}/${m.chapter}/${m.paragraph}">${App.esc(b.titleLatin)} — глава ${m.chapter + 1}, абзац ${m.paragraph + 1}</a>
            <button class="icon-btn" data-del="${m.id}" aria-label="Удалить закладку">✕</button></div>`;
        }).join('') : '<p class="meta">Закладок пока нет.</p>'}
      </div>
      <button class="btn danger" id="logout">Выйти</button>
    </section>`;

  App.root.querySelector('.page').addEventListener('click', (e) => {
    const theme = e.target.closest('[data-theme-pick]');
    const avatar = e.target.closest('[data-avatar]');
    const del = e.target.closest('[data-del]');
    if (theme) {
      App.run(async () => {
        const previous = App.user.theme;
        App.setTheme(theme.dataset.themePick); // применяется сразу
        try {
          const res = await App.api('/me/settings', 'PATCH', { theme: theme.dataset.themePick });
          App.setUser(res.user);
        } catch (err) {
          App.setTheme(previous);
          throw err;
        }
        App.root.querySelectorAll('[data-theme-pick]').forEach((b) => b.setAttribute('aria-pressed', String(b === theme)));
      });
    }
    if (avatar) {
      App.run(async () => {
        const res = await App.api('/me/settings', 'PATCH', { avatar: avatar.dataset.avatar });
        App.setUser(res.user);
        App.root.querySelector('.avatar.big').textContent = res.user.avatar;
        App.root.querySelectorAll('[data-avatar]').forEach((b) => b.setAttribute('aria-pressed', String(b === avatar)));
      });
    }
    if (del) {
      App.run(async () => {
        const res = await App.api(`/me/bookmarks/${del.dataset.del}`, 'DELETE');
        App.setUser(res.user);
        await App.profile();
      });
    }
    if (e.target.id === 'logout') {
      App.run(async () => {
        await App.api('/auth/logout', 'POST');
        App.user = null;
        location.hash = '#/';
      });
    }
  });
};
