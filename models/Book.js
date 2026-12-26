'use strict';
const { Schema, model } = require('mongoose');

const chapterSchema = new Schema(
  {
    titleLatin: { type: String, required: true },
    titleCyrillic: { type: String, required: true },
    paragraphsLatin: { type: [String], required: true },
    paragraphsCyrillic: { type: [String], required: true }
  },
  { _id: false }
);

const bookSchema = new Schema(
  {
    slug: { type: String, required: true, unique: true },
    order: { type: Number, default: 0 },
    titleLatin: { type: String, required: true },
    titleCyrillic: { type: String, required: true },
    authorLatin: { type: String, required: true },
    authorCyrillic: { type: String, required: true },
    genre: { type: String, required: true, index: true },
    descriptionLatin: { type: String, required: true },
    descriptionCyrillic: { type: String, required: true },
    coverUrl: { type: String, default: '' },
    contentType: { type: String, enum: ['guide', 'full'], default: 'guide' },
    searchText: { type: String, required: true },
    chapters: { type: [chapterSchema], required: true }
  },
  { timestamps: true }
);

module.exports = model('Book', bookSchema);
