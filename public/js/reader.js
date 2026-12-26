'use strict';
App.reader = async (slug, chapterParam, paragraphParam) => {
  await App.loadBooks();
  const { book } = await App.api(`/books/${encodeURIComponent(slug)}`);
  const saved = App.user.progress.find((p) => p.book === book._id);
  const total = book.chapters.length;
  let chapter = chapterParam !== undefined ? Number(chapterParam) : (saved ? saved.chapter : 0);
  if (!Number.isInteger(chapter) || chapter < 0 || chapter >= total) chapter = 0;
  let query = '';

  App.root.innerHTML = `
    <section class="reader">
      <header class="reader-top">
        <a class="icon-btn" href="#/library" aria-label="Назад">←</a>
        <div class="reader-title"><b>${App.esc(book.titleLatin)}</b><small>${App.esc(book.titleCyrillic)}</small></div>
        <button class="fav static" id="fav" aria-pressed="${App.user.favorites.includes(book._id)}" aria-label="Избранное">♥</button>
      </header>
      <div class="toolbar">
        <div class="segment" role="group" aria-label="Письмо">
          <button data-script="latin">Lotin</button>
          <button data-script="cyrillic">Кирилл</button>
          <button data-script="both">Оба</button>
        </div>
        <div class="segment" role="group" aria-label="Размер шрифта">
          <button data-size="-2" aria-label="Уменьшить шрифт">A−</button>
          <button data-size="2" aria-label="Увеличить шрифт">A+</button>
        </div>
        <select id="chapter" aria-label="Глава">
          ${book.chapters.map((c, i) => `<option value="${i}">${i + 1}. ${App.esc(c.titleLatin)} / ${App.esc(c.titleCyrillic)}</option>`).join('')}
        </select>
        <input id="find" type="search" placeholder="Поиск по всей книге" aria-label="Поиск по книге">
      </div>
      ${book.contentType === 'guide' ? '<p class="notice">Это читательский гид о произведении, а не его текст.</p>' : ''}
      <div id="results"></div>
      <article id="text"></article>
      <footer class="reader-nav">
        <button class="btn" id="prev">← Назад</button>
        <button class="btn primary" id="next"></button>
      </footer>
    </section>`;

  const $ = (sel) => App.root.querySelector(sel);
  const text = $('#text');

  /* Экранирует текст и подсвечивает совпадения (апострофы разных видов считаются равными) */
  function mark(value) {
    if (!query) return App.esc(value);
    const hay = value.replace(/[‘’ʻʼ`´']/g, "'").toLowerCase();
    let out = '';
    let from = 0;
    for (let at = hay.indexOf(query); at !== -1; at = hay.indexOf(query, from)) {
      out += `${App.esc(value.slice(from, at))}<mark>${App.esc(value.slice(at, at + query.length))}</mark>`;
      from = at + query.length;
    }
    return out + App.esc(value.slice(from));
  }

  function render() {
    const c = book.chapters[chapter];
    const script = App.user.script;
    const latin = script !== 'cyrillic';
    const cyr = script !== 'latin';
    const marks = App.user.bookmarks.filter((b) => b.book === book._id && b.chapter === chapter);
    text.style.fontSize = `${App.user.fontSize}px`;
    text.innerHTML = `
      <h2>${latin ? mark(c.titleLatin) : ''}${latin && cyr ? '<br>' : ''}${cyr ? `<span class="${latin ? 'cyr' : ''}">${mark(c.titleCyrillic)}</span>` : ''}</h2>
      ${c.paragraphsLatin.map((p, i) => {
        const on = marks.some((m) => m.paragraph === i);
        return `<div class="para ${on ? 'marked' : ''}" id="p${i}">
          ${latin ? `<p lang="uz-Latn">${mark(p)}</p>` : ''}
          ${cyr ? `<p lang="uz-Cyrl" class="${latin ? 'cyr' : ''}">${mark(c.paragraphsCyrillic[i])}</p>` : ''}
          <button class="bm" data-bm="${i}" aria-pressed="${on}">🔖 ${on ? 'В закладках' : 'Закладка'}</button>
        </div>`;
      }).join('')}`;
    $('#chapter').value = chapter;
    $('#prev').disabled = chapter === 0;
    $('#next').textContent = chapter === total - 1 ? 'Завершить ✓' : 'Далее →';
    App.root.querySelectorAll('[data-script]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.script === script)));
  }

  async function saveProgress(done = false) {
    const { user } = await App.api(`/me/progress/${book._id}`, 'PUT', { chapter, done });
    App.setUser(user);
  }

  async function openChapter(i, paragraph) {
    chapter = i;
    render();
    const target = paragraph !== undefined ? text.querySelector(`#p${paragraph}`) : null;
    if (target) target.scrollIntoView({ block: 'center' });
    else window.scrollTo(0, 0);
    await saveProgress();
  }

  async function saveSettings(patch) {
    Object.assign(App.user, patch); // мгновенный отклик
    render();
    const { user } = await App.api('/me/settings', 'PATCH', patch);
    App.setUser(user);
  }

  function search() {
    const results = $('#results');
    const found = [];
    if (query.length >= 2) {
      book.chapters.forEach((c, ci) => c.paragraphsLatin.forEach((p, pi) => {
        const both = normalizeText(`${p} ${c.paragraphsCyrillic[pi]}`);
        if (both.includes(query)) found.push({ ci, pi, snippet: p.slice(0, 70) });
      }));
    }
    results.innerHTML = query.length < 2 ? '' : `
      <p class="hint">Найдено абзацев: ${found.length}</p>
      ${found.map((f) => `<button class="hit" data-hit="${f.ci}:${f.pi}">Глава ${f.ci + 1}: ${App.esc(f.snippet)}…</button>`).join('')}`;
    render();
  }

  App.root.querySelector('.toolbar').addEventListener('click', (e) => {
    const s = e.target.closest('[data-script]');
    const z = e.target.closest('[data-size]');
    if (s) App.run(() => saveSettings({ script: s.dataset.script }));
    if (z) {
      const fontSize = Math.min(28, Math.max(14, App.user.fontSize + Number(z.dataset.size)));
      App.run(() => saveSettings({ fontSize }));
    }
  });
  $('#chapter').addEventListener('change', (e) => App.run(() => openChapter(Number(e.target.value))));
  $('#find').addEventListener('input', (e) => {
    query = normalizeText(e.target.value);
    if (query.length < 2) query = '';
    search();
  });
  $('#results').addEventListener('click', (e) => {
    const hit = e.target.closest('[data-hit]');
    if (!hit) return;
    const [ci, pi] = hit.dataset.hit.split(':').map(Number);
    $('#results').innerHTML = '';
    App.run(() => openChapter(ci, pi));
  });
  $('#prev').addEventListener('click', () => App.run(() => openChapter(chapter - 1)));
  $('#next').addEventListener('click', () => App.run(async () => {
    await saveProgress(true);
    if (chapter < total - 1) await openChapter(chapter + 1);
    else {
      App.toast('Книга пройдена до конца 🎉');
      location.hash = '#/library';
    }
  }));
  $('#fav').addEventListener('click', () => App.run(async () => {
    $('#fav').setAttribute('aria-pressed', String(await App.toggleFavorite(book._id)));
  }));
  text.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-bm]');
    if (!btn) return;
    const paragraph = Number(btn.dataset.bm);
    const existing = App.user.bookmarks.find((b) => b.book === book._id && b.chapter === chapter && b.paragraph === paragraph);
    App.run(async () => {
      const { user } = existing
        ? await App.api(`/me/bookmarks/${existing.id}`, 'DELETE')
        : await App.api('/me/bookmarks', 'POST', { book: book._id, chapter, paragraph });
      App.setUser(user);
      render();
    });
  });

  await openChapter(chapter, paragraphParam !== undefined ? Number(paragraphParam) : undefined);
};
