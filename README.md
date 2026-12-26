# Китобхона — онлайн-библиотека

Node.js · Express · MongoDB (Mongoose) · Vanilla JS. Интерфейс на русском, книги на узбекской латинице и кириллице.

## Важно о текстах
В Reader Mode лежат **оригинальные читательские гиды** (о книге, темы, вопросы), а не тексты произведений:
многие из этих книг и переводов защищены авторским правом. Свой легальный текст добавляется
файлом `content/<slug>.json` (формат — в `content/README.md`), затем `npm run seed`.

## Локальный запуск (Node.js 18+)

    npm install                 # ставит всё из package.json
    cp .env.example .env        # Windows: copy .env.example .env
    node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"   # -> JWT_SECRET
    # впишите MONGO_URI и JWT_SECRET в .env
    npm run seed                # 14 книг (при пустой базе выполняется и при старте)
    npm run dev                 # разработка, авто-перезапуск
    npm start                   # обычный запуск -> http://localhost:3000
    npm test                    # тесты транслитерации и данных

Установка с нуля (эквивалент):

    npm install express@4 mongoose bcryptjs jsonwebtoken cookie-parser helmet express-rate-limit dotenv

## MongoDB Atlas
1. Зарегистрируйтесь на mongodb.com/atlas и создайте бесплатный кластер.
2. Database Access → добавьте пользователя с паролем и правом read/write.
3. Network Access → добавьте свой IP. Для Render добавьте его исходящие IP-адреса
   (или `0.0.0.0/0` — проще, но открыто всем; тогда особенно важен сильный пароль).
4. Connect → Drivers → скопируйте строку и впишите имя базы: `...mongodb.net/elibrary?...`.
   Спецсимволы в пароле кодируются (`@` → `%40`).

## Render
1. Загрузите проект в GitHub (файл `.env` не коммитится).
2. New → Web Service → выберите репозиторий. Build: `npm install`, Start: `npm start`.
3. Environment: `MONGO_URI`, `JWT_SECRET`, `NODE_ENV=production`. `PORT` Render задаёт сам.
4. Книги загрузятся при первом старте. После правок `data/books.js` запустите `npm run seed`
   локально с тем же `MONGO_URI`.

`NODE_ENV=production` включает Secure-cookie, поэтому локально по http оставьте `development`.

## Структура
    server.js            приложение и запуск
    seed.js              загрузка книг (upsert по slug, прогресс пользователей сохраняется)
    data/books.js        14 книг
    content/             ваши тексты
    models/              User, Book
    routes/              auth, books, user, public
    middleware/auth.js   JWT в HttpOnly-cookie
    lib/                 транслитерация, ошибки, сериализация
    public/              index.html, css/, js/

## API
    POST /api/auth/register | login | logout
    GET  /api/books?q=&genre=      GET /api/books/:slug
    GET  /api/me                   PATCH /api/me/settings
    PUT|DELETE /api/me/favorites/:bookId
    PUT  /api/me/progress/:bookId
    POST /api/me/bookmarks         DELETE /api/me/bookmarks/:id
    GET  /api/public/showcase

## Безопасность
bcrypt (12 раундов), уникальный индекс email, HttpOnly + SameSite cookie, проверка Origin,
CSP (helmet), лимит попыток входа, валидация всех полей.
Нет подтверждения email и сброса пароля: для публичного сервиса их стоит добавить.

## Обложки
Для четырёх мировых книг указаны ссылки Open Library (по ISBN), для остальных рисуется CSS-обложка.
Она же появляется, если картинка не загрузилась. Свою ссылку задайте полем `coverUrl` в `data/books.js`
(новый домен добавьте в `imgSrc` в `server.js`).
