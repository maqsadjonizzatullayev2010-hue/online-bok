'use strict';
/** Узбекская латиница -> кириллица. Покрывает правила, нужные для связного текста. */
const APOS = /[‘’ʻʼ`´']/g;
const PAIRS = { "o'": 'ў', "g'": 'ғ', sh: 'ш', ch: 'ч', yo: 'ё', yu: 'ю', ya: 'я' };
const SINGLE = {
  a: 'а', b: 'б', d: 'д', f: 'ф', g: 'г', h: 'ҳ', i: 'и', j: 'ж', k: 'к', l: 'л', m: 'м',
  n: 'н', o: 'о', p: 'п', q: 'қ', r: 'р', s: 'с', t: 'т', u: 'у', v: 'в', x: 'х', y: 'й',
  z: 'з', c: 'ц', w: 'в', "'": 'ъ'
};
const VOWELS = new Set(['a', 'e', 'i', 'o', 'u']);

const isUpper = (ch) => ch !== ch.toLowerCase();
const matchCase = (src, out) => (isUpper(src[0]) ? out.toUpperCase() : out);

function toCyrillic(text) {
  const src = String(text).replace(APOS, "'");
  const low = src.toLowerCase();
  let out = '';
  for (let i = 0; i < src.length; ) {
    const two = low.slice(i, i + 2);
    const prev = i > 0 ? low[i - 1] : '';
    const wordStart = !/[a-z']/.test(prev);
    // yo' = й + ў (yo'l -> йўл), а не ё
    if (low.slice(i, i + 3) === "yo'") {
      out += matchCase(src.slice(i), 'й') + 'ў';
      i += 3;
    } else if (two === 'ye') {
      out += matchCase(src.slice(i), 'е');
      i += 2;
    } else if (PAIRS[two]) {
      out += matchCase(src.slice(i), PAIRS[two]);
      i += 2;
    } else if (low[i] === 'e') {
      out += matchCase(src[i], wordStart || VOWELS.has(prev) ? 'э' : 'е');
      i += 1;
    } else if (SINGLE[low[i]]) {
      out += matchCase(src[i], SINGLE[low[i]]);
      i += 1;
    } else {
      out += src[i];
      i += 1;
    }
  }
  return out;
}

/** Нормализация для поиска: все виды апострофа -> ', нижний регистр. */
const normalize = (s) => String(s).replace(APOS, "'").toLowerCase().trim();

module.exports = { toCyrillic, normalize };
