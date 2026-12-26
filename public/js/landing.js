'use strict';
App.landing = async () => {
  let data = { featured: [], stats: { books: 14, readers: 0, genres: 0 } };
  try { data = await App.api('/public/showcase'); } catch { /* лендинг работает и без API */ }
  if (location.hash && location.hash !== '#/') return; // пользователь уже ушёл

  const covers = data.featured.slice(0, 3).map((b) => App.cover(b, 'mini')).join('');
  const slides = [
    `<h1>Библиотека<br>в вашем кармане</h1>
     <p>Узбекская и мировая классика: латиница и кириллица.</p>
     <div class="hero-art">📖</div>`,
    `<h2>Книги недели</h2>
     <p>Начните с проверенного временем.</p>
     <div class="showcase">${covers}</div>`,
    `<h2>Три режима чтения</h2>
     <p>Выберите удобное письмо и размер шрифта.</p>
     <div class="modes">
       <div><b>Lotin</b><span>O‘tkan kunlar</span></div>
       <div><b>Кирилл</b><span>Ўткан кунлар</span></div>
       <div><b>Оба</b><span>O‘tkan / Ўткан</span></div>
     </div>`,
    `<h2>Наше сообщество</h2>
     <p>Читайте, сохраняйте, возвращайтесь.</p>
     <div class="stats">
       <div><b>${data.stats.books}</b><span>книг</span></div>
       <div><b>${data.stats.readers}</b><span>читателей</span></div>
       <div><b>${data.stats.genres}</b><span>жанров</span></div>
     </div>`
  ];

  App.root.innerHTML = `
    <section class="landing">
      <header class="brand">📚 Китобхона</header>
      <div class="carousel" aria-roledescription="карусель" tabindex="0">
        <div class="track">
          ${slides.map((s, i) => `<article class="slide" aria-label="Слайд ${i + 1} из ${slides.length}">${s}</article>`).join('')}
        </div>
      </div>
      <div class="controls">
        <button class="icon-btn" data-step="-1" aria-label="Предыдущий слайд">‹</button>
        <div class="dots">${slides.map((_, i) => `<button data-go="${i}" aria-label="Слайд ${i + 1}"></button>`).join('')}</div>
        <button class="icon-btn" data-step="1" aria-label="Следующий слайд">›</button>
        <button class="icon-btn" id="pause" aria-label="Пауза">❚❚</button>
      </div>
      <div class="cta">
        <a class="btn primary" href="#/register">Создать аккаунт</a>
        <a class="btn" href="#/login">Войти</a>
      </div>
    </section>`;

  const carousel = App.root.querySelector('.carousel');
  const track = App.root.querySelector('.track');
  const slideEls = [...track.children];
  const dots = [...App.root.querySelectorAll('[data-go]')];
  const pauseBtn = App.root.querySelector('#pause');
  let index = 0;
  let timer = null;
  let userPaused = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let holding = false;
  let startX = null;

  function show(i) {
    index = (i + slides.length) % slides.length;
    track.style.transform = `translateX(-${index * 100}%)`;
    slideEls.forEach((el, n) => { el.inert = n !== index; });
    dots.forEach((d, n) => d.setAttribute('aria-current', String(n === index)));
  }

  function schedule() {
    clearInterval(timer);
    pauseBtn.textContent = userPaused ? '▶' : '❚❚';
    pauseBtn.setAttribute('aria-label', userPaused ? 'Продолжить' : 'Пауза');
    if (!userPaused && !holding && !document.hidden) timer = setInterval(() => show(index + 1), 4500);
  }

  const go = (i) => { show(i); schedule(); };

  App.root.querySelectorAll('[data-step]').forEach((b) => b.addEventListener('click', () => go(index + Number(b.dataset.step))));
  dots.forEach((d) => d.addEventListener('click', () => go(Number(d.dataset.go))));
  pauseBtn.addEventListener('click', () => { userPaused = !userPaused; schedule(); });

  // Касание ставит на паузу, отпускание продолжает; горизонтальный жест листает
  carousel.addEventListener('pointerdown', (e) => {
    holding = true;
    startX = e.clientX;
    carousel.setPointerCapture(e.pointerId);
    schedule();
  });
  const release = (e) => {
    if (!holding) return;
    holding = false;
    const dx = e.clientX - startX;
    if (e.type === 'pointerup' && Math.abs(dx) > 45) show(index + (dx < 0 ? 1 : -1));
    schedule();
  };
  carousel.addEventListener('pointerup', release);
  carousel.addEventListener('pointercancel', release);
  carousel.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') go(index + 1);
    if (e.key === 'ArrowLeft') go(index - 1);
  });

  document.addEventListener('visibilitychange', schedule);
  App.cleanup = () => {
    clearInterval(timer);
    document.removeEventListener('visibilitychange', schedule);
  };
  show(0);
  schedule();
};

App.authForm = (mode) => {
  const reg = mode === 'register';
  App.root.innerHTML = `
    <section class="auth">
      <a class="back" href="#/">← На главную</a>
      <form class="card" novalidate>
        <h1>${reg ? 'Регистрация' : 'Вход'}</h1>
        ${reg ? '<label>Имя<input name="name" autocomplete="name" required minlength="2" maxlength="50"></label>' : ''}
        <label>Email<input name="email" type="email" autocomplete="email" inputmode="email" required></label>
        ${reg ? '<label>Возраст<input name="age" type="number" inputmode="numeric" min="6" max="120" required></label>' : ''}
        <label>Пароль<input name="password" type="password" autocomplete="${reg ? 'new-password' : 'current-password'}" required></label>
        ${reg ? '<p class="hint">Минимум 8 символов, буквы и цифры.</p>' : ''}
        <p class="error" role="alert"></p>
        <button class="btn primary">${reg ? 'Зарегистрироваться' : 'Войти'}</button>
        <p class="hint">${reg ? 'Уже есть аккаунт? <a href="#/login">Войти</a>' : 'Нет аккаунта? <a href="#/register">Регистрация</a>'}</p>
      </form>
    </section>`;

  const form = App.root.querySelector('form');
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const error = form.querySelector('.error');
    const button = form.querySelector('button');
    error.textContent = '';
    button.disabled = true;
    try {
      const { user } = await App.api(`/auth/${mode}`, 'POST', Object.fromEntries(new FormData(form)));
      App.setUser(user);
      location.hash = '#/library';
    } catch (err) {
      error.textContent = err.message;
    } finally {
      button.disabled = false;
    }
  });
};
