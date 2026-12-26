'use strict';
function publicUser(u) {
  return {
    name: u.name,
    email: u.email,
    age: u.age,
    theme: u.theme,
    avatar: u.avatar,
    script: u.script,
    fontSize: u.fontSize,
    createdAt: u.createdAt,
    favorites: u.favorites.map(String),
    bookmarks: u.bookmarks.map((b) => ({
      id: String(b._id), book: String(b.book), chapter: b.chapter, paragraph: b.paragraph
    })),
    progress: u.progress.map((p) => ({
      book: String(p.book), chapter: p.chapter, read: [...p.read], updatedAt: p.updatedAt
    }))
  };
}
module.exports = { publicUser };
