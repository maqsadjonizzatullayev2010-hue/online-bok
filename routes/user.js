'use strict';
const router = require('express').Router();
const { isValidObjectId } = require('mongoose');
const User = require('../models/User');
const Book = require('../models/Book');
const { HttpError, wrap } = require('../lib/http');
const { requireAuth, clearSession } = require('../middleware/auth');
const { publicUser } = require('../lib/serialize');

const AVATARS = ['📚', '🦉', '🌙', '🖋️', '🌿', '⭐', '🐪', '🏛️'];

router.use(requireAuth);

router.use(wrap(async (req, res, next) => {
  req.user = await User.findById(req.userId);
  if (!req.user) {
    clearSession(res);
    throw new HttpError(401, 'Аккаунт не найден. Войдите снова');
  }
  next();
}));

async function findBook(id) {
  if (!isValidObjectId(id)) throw new HttpError(404, 'Книга не найдена');
  const book = await Book.findById(id).select('chapters');
  if (!book) throw new HttpError(404, 'Книга не найдена');
  return book;
}

function intInRange(value, max, label) {
  const n = Number(value);
  if (!Number.isInteger(n) || n < 0 || n >= max) throw new HttpError(400, `Неверное значение: ${label}`);
  return n;
}

const send = (req, res) => res.json({ user: publicUser(req.user) });

router.get('/', send);

router.patch('/settings', wrap(async (req, res) => {
  const { theme, avatar, script, fontSize } = req.body;
  if (theme !== undefined) {
    if (!User.THEMES.includes(theme)) throw new HttpError(400, 'Неизвестная тема');
    req.user.theme = theme;
  }
  if (script !== undefined) {
    if (!User.SCRIPTS.includes(script)) throw new HttpError(400, 'Неизвестный вариант письма');
    req.user.script = script;
  }
  if (avatar !== undefined) {
    if (!AVATARS.includes(avatar)) throw new HttpError(400, 'Неизвестный аватар');
    req.user.avatar = avatar;
  }
  if (fontSize !== undefined) {
    const n = Number(fontSize);
    if (!Number.isInteger(n) || n < 14 || n > 28) throw new HttpError(400, 'Размер шрифта: 14–28');
    req.user.fontSize = n;
  }
  await req.user.save();
  send(req, res);
}));

router.put('/favorites/:bookId', wrap(async (req, res) => {
  const book = await findBook(req.params.bookId);
  req.user.favorites.addToSet(book._id);
  await req.user.save();
  send(req, res);
}));

router.delete('/favorites/:bookId', wrap(async (req, res) => {
  const book = await findBook(req.params.bookId);
  req.user.favorites.pull(book._id);
  await req.user.save();
  send(req, res);
}));

/** Открытие главы запоминает место; done=true отмечает главу прочитанной. */
router.put('/progress/:bookId', wrap(async (req, res) => {
  const book = await findBook(req.params.bookId);
  const chapter = intInRange(req.body.chapter, book.chapters.length, 'глава');
  let entry = req.user.progress.find((p) => p.book.equals(book._id));
  if (!entry) {
    req.user.progress.push({ book: book._id });
    entry = req.user.progress[req.user.progress.length - 1];
  }
  entry.chapter = chapter;
  entry.updatedAt = new Date();
  if (req.body.done === true && !entry.read.includes(chapter)) entry.read.push(chapter);
  await req.user.save();
  send(req, res);
}));

router.post('/bookmarks', wrap(async (req, res) => {
  const book = await findBook(req.body.book);
  const chapter = intInRange(req.body.chapter, book.chapters.length, 'глава');
  const paragraph = intInRange(req.body.paragraph, book.chapters[chapter].paragraphsLatin.length, 'абзац');
  const exists = req.user.bookmarks.some(
    (b) => b.book.equals(book._id) && b.chapter === chapter && b.paragraph === paragraph
  );
  if (!exists) {
    if (req.user.bookmarks.length >= 200) throw new HttpError(400, 'Достигнут лимит в 200 закладок');
    req.user.bookmarks.push({ book: book._id, chapter, paragraph });
    await req.user.save();
  }
  send(req, res);
}));

router.delete('/bookmarks/:id', wrap(async (req, res) => {
  if (!isValidObjectId(req.params.id)) throw new HttpError(404, 'Закладка не найдена');
  req.user.bookmarks.pull({ _id: req.params.id });
  await req.user.save();
  send(req, res);
}));

module.exports = router;
