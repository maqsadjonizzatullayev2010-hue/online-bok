'use strict';
const { Schema, model } = require('mongoose');

const THEMES = ['dark', 'light', 'sepia', 'emerald'];
const SCRIPTS = ['latin', 'cyrillic', 'both'];

const progressSchema = new Schema(
  {
    book: { type: Schema.Types.ObjectId, ref: 'Book', required: true },
    chapter: { type: Number, min: 0, default: 0 },
    read: { type: [Number], default: [] }, // номера прочитанных глав
    updatedAt: { type: Date, default: Date.now }
  },
  { _id: false }
);

const bookmarkSchema = new Schema({
  book: { type: Schema.Types.ObjectId, ref: 'Book', required: true },
  chapter: { type: Number, min: 0, required: true },
  paragraph: { type: Number, min: 0, required: true },
  createdAt: { type: Date, default: Date.now }
});

const userSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, minlength: 2, maxlength: 50 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true, maxlength: 254 },
    age: { type: Number, required: true, min: 6, max: 120 },
    passwordHash: { type: String, required: true, select: false },
    theme: { type: String, enum: THEMES, default: 'dark' },
    avatar: { type: String, default: '📚', maxlength: 8 },
    script: { type: String, enum: SCRIPTS, default: 'latin' },
    fontSize: { type: Number, min: 14, max: 28, default: 18 },
    favorites: [{ type: Schema.Types.ObjectId, ref: 'Book' }],
    bookmarks: [bookmarkSchema],
    progress: [progressSchema]
  },
  { timestamps: true }
);

module.exports = model('User', userSchema);
module.exports.THEMES = THEMES;
module.exports.SCRIPTS = SCRIPTS;
