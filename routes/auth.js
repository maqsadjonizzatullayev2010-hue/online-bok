'use strict';
const router = require('express').Router();
const bcrypt = require('bcryptjs');
const rateLimit = require('express-rate-limit');
const User = require('../models/User');
const { HttpError, wrap } = require('../lib/http');
const { setSession, clearSession } = require('../middleware/auth');
const { publicUser } = require('../lib/serialize');

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const DUPLICATE = 'Этот email уже зарегистрирован';
// Хеш-пустышка: вход с несуществующим email занимает столько же времени
const DUMMY_HASH = bcrypt.hashSync('no-such-user', 12);

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Слишком много попыток. Повторите через 15 минут' }
});

const str = (v) => (typeof v === 'string' ? v : '');

function checkPassword(password) {
  if (password.length < 8 || !/\p{L}/u.test(password) || !/\d/.test(password)) {
    throw new HttpError(400, 'Пароль: минимум 8 символов, буквы и цифры');
  }
  // bcrypt учитывает только первые 72 байта
  if (Buffer.byteLength(password) > 72) throw new HttpError(400, 'Пароль слишком длинный');
}

router.post('/register', limiter, wrap(async (req, res) => {
  const name = str(req.body.name).trim();
  const email = str(req.body.email).trim().toLowerCase();
  const password = str(req.body.password);
  const age = Number(req.body.age);

  if (name.length < 2 || name.length > 50) throw new HttpError(400, 'Имя: от 2 до 50 символов');
  if (email.length > 254 || !EMAIL_RE.test(email)) throw new HttpError(400, 'Введите корректный email');
  if (!Number.isInteger(age) || age < 6 || age > 120) throw new HttpError(400, 'Возраст: целое число от 6 до 120');
  checkPassword(password);

  if (await User.exists({ email })) throw new HttpError(409, DUPLICATE);
  try {
    const passwordHash = await bcrypt.hash(password, 12);
    const user = await User.create({ name, email, age, passwordHash });
    setSession(res, user._id);
    res.status(201).json({ user: publicUser(user) });
  } catch (err) {
    // Два одновременных запроса: окончательную гарантию даёт уникальный индекс
    if (err.code === 11000) throw new HttpError(409, DUPLICATE);
    throw err;
  }
}));

router.post('/login', limiter, wrap(async (req, res) => {
  const email = str(req.body.email).trim().toLowerCase();
  const password = str(req.body.password);
  if (!email || !password) throw new HttpError(400, 'Введите email и пароль');

  const user = await User.findOne({ email }).select('+passwordHash');
  const ok = await bcrypt.compare(password, user ? user.passwordHash : DUMMY_HASH);
  if (!user || !ok) throw new HttpError(401, 'Неверный email или пароль');

  setSession(res, user._id);
  res.json({ user: publicUser(user) });
}));

router.post('/logout', (req, res) => {
  clearSession(res);
  res.json({ ok: true });
});

module.exports = router;
