'use strict';
/* Маршрутизация по hash: #/, #/login, #/register, #/library, #/favorites, #/profile, #/read/:slug[/:глава[/:абзац]] */
(() => {
  const tabbar = document.getElementById('tabbar');

  async function route() {
    if (App.cleanup) { App.cleanup(); App.cleanup = null; }
    const modal = document.getElementById('modal');
    if (modal.open) modal.close();
    window.scrollTo(0, 0);

    const [page = '', ...args] = location.hash.replace(/^#\//, '').split('/');
    const guest = ['', 'login', 'register'].includes(page);

    if (!App.user && !guest) { location.hash = '#/login'; return; }
    if (App.user && guest) { location.hash = '#/library'; return; }

    tabbar.hidden = !App.user || page === 'read';
    tabbar.querySelectorAll('a').forEach((a) => a.classList.toggle('active', a.dataset.tab === page));

    try {
      if (page === 'login' || page === 'register') App.authForm(page);
      else if (page === 'library') await App.library(false);
      else if (page === 'favorites') await App.library(true);
      else if (page === 'profile') await App.profile();
      else if (page === 'read') await App.reader(...args);
      else if (page === '') await App.landing();
      else location.hash = '#/';
    } catch (err) {
      App.root.innerHTML = `<section class="page"><div class="card"><p>${App.esc(err.message)}</p><a class="btn" href="#/library">В библиотеку</a></div></section>`;
    }
  }

  async function boot() {
    try { App.setTheme(localStorage.getItem('theme') || 'dark'); } catch { /* приватный режим */ }
    try { App.setUser((await App.api('/me')).user); } catch { /* гость */ }
    window.addEventListener('hashchange', route);
    await route();
  }

  boot();
})();
