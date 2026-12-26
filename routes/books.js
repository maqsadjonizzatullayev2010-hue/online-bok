'use strict';
const router = require('express').Router();
const Book = require('../models/Book');
const { HttpError, wrap } = require('../lib/http');
const { requireAuth } = require('../middleware/auth');
const { normalize } = require('../lib/translit');

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

router.use(requireAuth);

router.get('/', wrap(async (req, res) => {
  const filter = {};
  const q = typeof req.query.q === 'string' ? normalize(req.query.q).slice(0, 60) : '';
  const genre = typeof req.query.genre === 'string' ? req.query.genre : '';
  if (q) filter.searchText = { $regex: escapeRegex(q) };
  if (genre) filter.genre = genre;

  const [books, genres] = await Promise.all([
    Book.find(filter).select('-chapters -searchText -__v').sort({ order: 1 }).lean(),
    Book.distinct('genre')
  ]);
  const counts = await Book.aggregate([{ $project: { n: { $size: '$chapters' } } }]);
  const byId = new Map(counts.map((c) => [String(c._id), c.n]));
  res.json({
    books: books.map((b) => ({ ...b, chapterCount: byId.get(String(b._id)) })),
    genres: genres.sort((a, b) => a.localeCompare(b, 'ru'))
  });
}));

router.get('/:slug', wrap(async (req, res) => {
  const book = await Book.findOne({ slug: String(req.params.slug) }).select('-searchText -__v').lean();
  if (!book) throw new HttpError(404, 'Книга не найдена');
  res.json({ book });
}));

module.exports = router;
