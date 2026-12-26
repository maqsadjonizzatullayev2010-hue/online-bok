'use strict';
const normalizeText = (s) => String(s).replace(/[‘’ʻʼ`´']/g, "'").toLowerCase().trim();

App.card = (b) => {
  const fav = App.user.favorites.includes(b._id);
  const pct = App.percent(b._id, b.chapterCount);
  return `
    <article class="book-card">
      <button class="open" data-open="${b.slug}" aria-label="Подробнее: ${App.esc(b.titleLatin)}">${App.cover(b)}</button>
      <button class="fav" data-fav="${b._id}" aria-pressed="${fav}" aria-label="Избранное">♥</button>
      <h3>${App.esc(b.titleLatin)}</h3>
      <p class="cyr">${App.esc(b.titleCyrillic)}</p>
      <p class="meta">${App.esc(b.authorLatin)}</p>
      <span class="tag">${App.esc(b.genre)}</span>
      ${pct ? `<div class="bar"><i style="width:${pct}%"></i></div><p class="meta">Прочитано ${pct}%</p>` : ''}
    </article>`;
};

App.bookModal = (book) => {
  const modal = document.getElementById('modal');
  modal.innerHTML = `
    <form method="dialog"><button class="icon-btn close" aria-label="Закрыть">✕</button></form>
    <div class="modal-head">${App.cover(book, 'mini')}
      <div><h2>${App.esc(book.titleLatin)}</h2><p class="cyr">${App.esc(book.titleCyrillic)}</p>
      <p class="meta">${App.esc(book.authorLatin)} · ${App.esc(book.authorCyrillic)}</p>
      <span class="tag">${App.esc(book.genre)}</span></div>
    </div>
    <p>${App.esc(book.descriptionLatin)}</p>
    <p class="cyr">${App.esc(book.descriptionCyrillic)}</p>
    <p class="hint">${book.contentType === 'full' ? 'Полный текст' : 'Читательский гид (не текст произведения)'} · глав: ${book.chapterCount}</p>
    <a class="btn primary" href="#/read/${book.slug}">Читать</a>`;
  modal.showModal();
};

/* onlyFavorites = true для вкладки «Избранное» */
App.library = async (onlyFavorites) => {
  await App.loadBooks();
  const state = { q: '', genre: '' };
  App.root.innerHTML = `
    <section class="page">
      <header class="top">
        <h1>${onlyFavorites ? 'Избранное' : 'Библиотека'}</h1>
        <a class="avatar" href="#/profile" aria-label="Профиль">${App.esc(App.user.avatar)}</a>
      </header>
      <input class="search" type="search" placeholder="Название или автор (lotin / кирилл)" aria-label="Поиск книг">
      <div class="chips" role="group" aria-label="Жанры">
        <button data-genre="" aria-pressed="true">Все</button>
        ${App.genres.map((g) => `<button data-genre="${App.esc(g)}" aria-pressed="false">${App.esc(g)}</button>`).join('')}
      </div>
      <div class="grid"></div>
    </section>`;

  const grid = App.root.querySelector('.grid');
  let request = 0;

  async function render() {
    const current = ++request;
    let list = App.books;
    if (state.q || state.genre) {
      const params = new URLSearchParams({ q: state.q, genre: state.genre });
      list = (await App.api(`/books?${params}`)).books;
    }
    if (current !== request) return; // пришёл устаревший ответ
    if (onlyFavorites) list = list.filter((b) => App.user.favorites.includes(b._id));
    grid.innerHTML = list.length
      ? list.map(App.card).join('')
      : `<p class="empty">${onlyFavorites && !state.q && !state.genre ? 'Нажмите ♥ на книге, чтобы сохранить её здесь.' : 'Ничего не найдено.'}</p>`;
  }

  let debounce;
  App.root.querySelector('.search').addEventListener('input', (e) => {
    clearTimeout(debounce);
    debounce = setTimeout(() => { state.q = normalizeText(e.target.value); App.run(render); }, 250);
  });

  App.root.querySelector('.chips').addEventListener('click', (e) => {
    const chip = e.target.closest('[data-genre]');
    if (!chip) return;
    state.genre = chip.dataset.genre;
    App.root.querySelectorAll('[data-genre]').forEach((c) => c.setAttribute('aria-pressed', String(c === chip)));
    App.run(render);
  });

  grid.addEventListener('click', (e) => {
    const open = e.target.closest('[data-open]');
    const fav = e.target.closest('[data-fav]');
    if (open) App.bookModal(App.books.find((b) => b.slug === open.dataset.open));
    if (fav) {
      App.run(async () => {
        const added = await App.toggleFavorite(fav.dataset.fav);
        fav.setAttribute('aria-pressed', String(added));
        if (onlyFavorites) await render();
      });
    }
  });

  App.cleanup = () => clearTimeout(debounce);
  await render();
};
