'use strict';
const jwt = require('jsonwebtoken');

const COOKIE = 'token';
const WEEK = 7 * 24 * 60 * 60 * 1000;
const cookieOptions = () => ({
  httpOnly: true,
  sameSite: 'lax',
  secure: process.env.NODE_ENV === 'production',
  path: '/'
});

function setSession(res, userId) {
  const token = jwt.sign({ sub: String(userId) }, process.env.JWT_SECRET, { expiresIn: '7d' });
  res.cookie(COOKIE, token, { ...cookieOptions(), maxAge: WEEK });
}

const clearSession = (res) => res.clearCookie(COOKIE, cookieOptions());

function requireAuth(req, res, next) {
  try {
    const payload = jwt.verify(req.cookies[COOKIE] || '', process.env.JWT_SECRET, { algorithms: ['HS256'] });
    req.userId = payload.sub;
    next();
  } catch {
    res.status(401).json({ error: 'Войдите в аккаунт, чтобы продолжить' });
  }
}

module.exports = { setSession, clearSession, requireAuth };
