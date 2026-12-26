'use strict';
class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}
/** Express 4 не ловит ошибки из async-обработчиков сам. */
const wrap = (fn) => (req, res, next) => fn(req, res, next).catch(next);

module.exports = { HttpError, wrap };
