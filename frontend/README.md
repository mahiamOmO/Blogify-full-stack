# Blogify frontend

React + Vite + Tailwind CSS 4 frontend for the Blogify backend.
Live target: https://blogify-inovotek.netlify.app/

## Run it

```bash
cd frontend
npm install
cp .env.example .env     # then edit VITE_API_URL if your backend is not on port 5000
npm run dev              # http://localhost:5173
```

## Deploy to Netlify

Netlify reads `netlify.toml`, so the build settings are already set (`npm run build`, publish `dist`).
The SPA redirect (`/* -> /index.html`) is included, so refreshing `/post/...` or `/dashboard` works.

In Netlify, go to Site configuration, then Environment variables, and add:

| Variable | Value |
| --- | --- |
| `VITE_API_URL` | The **https** URL of your deployed backend, with no trailing slash |
| `VITE_POSTS_MODE` | `local` for now, `api` once the post routes exist |

The Netlify site is https, so the backend must be https too. A browser blocks calls from an https page to `http://localhost`.

## What works today

| Feature | Source |
| --- | --- |
| Register and log in | Real backend: `POST /api/v1/users/register`, `POST /api/v1/users/login` |
| Session | JWT stored in `localStorage`, sent as `Authorization: Bearer <token>` |
| Posts, comments, claps, likes, shares, categories | `VITE_POSTS_MODE=local`: saved in the visitor's browser, with sample posts |

Your backend has no post, comment or category routes yet, so posts run in `local` mode.
Nothing a visitor writes in `local` mode reaches your database.

## Switching posts to your backend

Set `VITE_POSTS_MODE=api`. The frontend then calls the paths listed in `ROUTES` at the top of the
"Backend implementation" section of `src/lib/posts.js`:

```
GET    /api/v1/posts                 list (the frontend filters and searches client-side)
GET    /api/v1/posts/:id
POST   /api/v1/posts                 { title, content, image, category, scheduledPublished }
PUT    /api/v1/posts/:id
DELETE /api/v1/posts/:id
PUT    /api/v1/posts/likes/:id
PUT    /api/v1/posts/dislikes/:id
PUT    /api/v1/posts/claps/:id
PUT    /api/v1/posts/shares/:id      (optional)
GET    /api/v1/categories
GET    /api/v1/comments/:postId
POST   /api/v1/comments/:postId      { text }
DELETE /api/v1/comments/:commentId
```

These names are a guess. If you build the routes with different names, change `ROUTES` and, if the
response shape differs, `normPost` / `normComment` in the same file. No page needs to change.
Responses can be `{ data: ... }`, `{ posts: ... }` or a bare array.

## Backend changes needed for the live site

1. **Add CORS.** Without it the browser blocks every request from Netlify to your API.
   ```bash
   npm i cors
   ```
   ```js
   const cors = require('cors');
   app.use(cors({ origin: ['https://blogify-inovotek.netlify.app', 'http://localhost:5173'] }));
   ```
2. **Fix `middlewares/isLoggin.js`.** `next()` runs outside the `jwt.verify` callback, so it fires before the token is checked. Call `next()` inside the callback after `req.user` is set.
3. **Fix the models** (they will throw once loaded):
   - `mongoose.Schema.Types.objectId` must be `ObjectId` (capital O).
   - `require: true` must be `required: true`, and `deafult` must be `default`.
   - `Category.js` currently holds the post schema, and `Post.js` is not a post. Move the post fields (title, content, image, author, category, claps, likes, dislikes, postViews, shares, scheduledPublished) into `Post.js`, and keep `Category.js` as just a title.
   - `Comment.js` needs an `author` field. The frontend shows who wrote each comment.
4. **Move the JWT secret into `.env`.** `'anykey'` is hard-coded in two files. Also `expiresIn: 36000` is 10 hours, not 1 hour as the comment says.
5. **Do not return the password hash.** `register` sends back `newUser` with the hashed password. Strip it as `login` already does.
6. `userRouter.js` registers `/register`, `/login` and `/profile` twice. One of each is enough.

## Project layout

```
src/
  lib/          http.js (fetch wrapper), posts.js (local + api data layer), session.js, seed.js, util.js
  context/      Auth, Theme, Toast
  components/   Navbar, Footer, Cover (generated artwork), PostRow, PostBody, ...
  pages/        Home, PostDetail, Login, Register, Write, Dashboard, NotFound
```

## Writing format

The editor takes plain text. A blank line starts a new paragraph, and a line that starts with `## ` is a heading.
Post text is rendered as text, never as HTML.
