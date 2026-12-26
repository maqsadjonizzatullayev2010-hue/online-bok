'use strict';
require('dotenv').config();
const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
const Book = require('./models/Book');
const books = require('./data/books');
const { toCyrillic, normalize } = require('./lib/translit');

/**
 * Свой легальный текст: content/<slug>.json
 * { "chapters": [ { "title": "...", "paragraphs": ["...", "..."] } ] }  (латиница)
 */
function loadOwnText(slug) {
  const file = path.join(__dirname, 'content', `${slug}.json`);
  if (!fs.existsSync(file)) return null;
  const { chapters } = JSON.parse(fs.readFileSync(file, 'utf8'));
  const valid = Array.isArray(chapters) && chapters.length > 0 && chapters.every(
    (c) => typeof c.title === 'string' && Array.isArray(c.paragraphs) && c.paragraphs.length > 0
  );
  if (!valid) throw new Error(`Неверный формат файла content/${slug}.json`);
  return chapters.map((c) => [c.title, ...c.paragraphs]);
}

function buildBook(b, order) {
  const own = loadOwnText(b.slug);
  const chapters = (own || b.chapters).map(([title, ...paragraphs]) => ({
    titleLatin: title,
    titleCyrillic: toCyrillic(title),
    paragraphsLatin: paragraphs,
    paragraphsCyrillic: paragraphs.map(toCyrillic)
  }));
  const doc = {
    slug: b.slug,
    order,
    titleLatin: b.title,
    titleCyrillic: b.titleCyr,
    authorLatin: b.author,
    authorCyrillic: b.authorCyr,
    genre: b.genre,
    descriptionLatin: b.description,
    descriptionCyrillic: toCyrillic(b.description),
    coverUrl: b.coverUrl || '',
    contentType: own ? 'full' : 'guide',
    chapters
  };
  doc.searchText = normalize(
    [b.title, b.titleCyr, b.author, b.authorCyr, b.authorRu].join(' | ')
  );
  return doc;
}

/** Идемпотентно: обновляет книги по slug, не меняя _id (избранное и прогресс сохраняются). */
async function seed() {
  await Book.init();
  for (const [i, b] of books.entries()) {
    const doc = buildBook(b, i);
    await Book.updateOne({ slug: doc.slug }, { $set: doc }, { upsert: true, runValidators: true });
  }
  console.log(`Книг загружено: ${books.length}`);
}

module.exports = { seed, buildBook };

if (require.main === module) {
  (async () => {
    if (!process.env.MONGO_URI) throw new Error('Не задан MONGO_URI');
    await mongoose.connect(process.env.MONGO_URI);
    await seed();
    await mongoose.disconnect();
  })().catch((err) => {
    console.error(err.message);
    process.exit(1);
  });
}
