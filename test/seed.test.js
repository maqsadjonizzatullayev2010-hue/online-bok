'use strict';
const test = require('node:test');
const assert = require('node:assert');
const { toCyrillic } = require('../lib/translit');
const { buildBook } = require('../seed');
const books = require('../data/books');

test('транслитерация', () => {
  const cases = {
    'O‘tkan kunlar': 'Ўткан кунлар', 'yo‘l': 'йўл', 'Yulduzli': 'Юлдузли', "e’tirof": 'эътироф',
    'Cho‘lpon': 'Чўлпон', 'shaharga': 'шаҳарга', 'Ra’no': 'Раъно', 'yetib': 'етиб', 'g‘urur': 'ғурур'
  };
  for (const [latin, cyr] of Object.entries(cases)) assert.strictEqual(toCyrillic(latin), cyr);
});

test('14 книг, уникальные slug, нет латиницы в кириллице', () => {
  assert.strictEqual(books.length, 14);
  assert.strictEqual(new Set(books.map((b) => b.slug)).size, 14);
  books.map(buildBook).forEach((b) => {
    assert.ok(b.chapters.length >= 2);
    for (const c of b.chapters) {
      assert.doesNotMatch([c.titleCyrillic, ...c.paragraphsCyrillic].join(' '), /[A-WY-Za-wy-z]/, b.slug);
    }
  });
});
