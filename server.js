'use strict';
require('dotenv').config();
const path = require('path');
const express = require('express');
const mongoose = require('mongoose');
const helmet = require('helmet');
const cookieParser = require('cookie-parser');
const User = require('./models/User');
const Book = require('./models/Book');
const { seed } = require('./seed');

const { MONGO_URI, JWT_SECRET, PORT = 3000 } = process.env;

function createApp() {
  const app = express();
  app.set('trust proxy', 1); // Render стоит за прокси
  app.use(helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        imgSrc: ["'self'", 'data:', 'https://covers.openlibrary.org', 'https://*.archive.org', 'https://archive.org'],
        scriptSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        // на http://localhost принудительный переход на https ломает Safari
        upgradeInsecureRequests: process.env.NODE_ENV === 'production' ? [] : null
      }
    }
  }));
  app.use(express.json({ limit: '10kb' }));
  app.use(cookieParser());

  // CSRF: изменяющие запросы принимаются только со своего origin
  app.use('/api', (req, res, next) => {
    res.set('Cache-Control', 'no-store');
    if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) return next();
    const origin = req.get('origin');
    if (origin) {
      let host = '';
      try { host = new URL(origin).host; } catch { /* некорректный origin */ }
      if (host !== req.get('host')) return res.status(403).json({ error: 'Запрос отклонён' });
    }
    req.body = req.body || {};
    next();
  });

  app.use('/api/public', require('./routes/public'));
  app.use('/api/auth', require('./routes/auth'));
  app.use('/api/books', require('./routes/books'));
  app.use('/api/me', require('./routes/user'));
  app.use('/api', (req, res) => res.status(404).json({ error: 'Не найдено' }));

  app.use(express.static(path.join(__dirname, 'public')));
  app.get('*', (req, res) => res.sendFile(path.join(__dirname, 'public', 'index.html')));

  app.use((err, req, res, next) => {
    if (res.headersSent) return next(err);
    if (err.type === 'entity.parse.failed') return res.status(400).json({ error: 'Некорректный запрос' });
    const status = err.status || 500;
    if (status >= 500) console.error(err);
    res.status(status).json({ error: status >= 500 ? 'Ошибка сервера. Попробуйте позже' : err.message });
  });
  return app;
}

async function start() {
  if (!MONGO_URI) throw new Error('Не задан MONGO_URI (см. .env.example)');
  if (!JWT_SECRET || JWT_SECRET.length < 32) throw new Error('JWT_SECRET должен быть не короче 32 символов');
  await mongoose.connect(MONGO_URI);
  // Уникальный индекс email обязан существовать до первого запроса
  await Promise.all([User.init(), Book.init()]);
  if ((await Book.estimatedDocumentCount()) === 0) await seed();
  createApp().listen(PORT, () => console.log(`Библиотека запущена: http://localhost:${PORT}`));
}

if (require.main === module) {
  start().catch((err) => {
    console.error(err.message);
    process.exit(1);
  });
}
module.exports = { createApp };
