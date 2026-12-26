'use strict';
const router = require('express').Router();
const Book = require('../models/Book');
const User = require('../models/User');
const { wrap } = require('../lib/http');

/** Данные для лендинга: доступны без входа, без персональной информации. */
router.get('/showcase', wrap(async (req, res) => {
  const [featured, books, readers, genres] = await Promise.all([
    Book.find().sort({ order: 1 }).limit(6)
      .select('slug titleLatin titleCyrillic authorLatin coverUrl -_id').lean(),
    Book.countDocuments(),
    User.countDocuments(),
    Book.distinct('genre')
  ]);
  res.json({ featured, stats: { books, readers, genres: genres.length } });
}));

module.exports = router;
