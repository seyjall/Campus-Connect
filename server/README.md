Campus Connect Backend

Overview

Node.js/Express backend with MongoDB (Mongoose) for authentication and posts. Image uploads use local storage with static serving via /uploads. JWT is stored in an HttpOnly cookie (also supports Bearer token).

Tech Stack

- Express 5
- Mongoose 8
- Multer (local disk storage)
- JSON Web Tokens (JWT)

Getting Started

1) Prerequisites
- Node 18+
- MongoDB Atlas connection string (or local MongoDB)

2) Install dependencies
```bash
cd server
npm install
```

3) Environment variables
Create a .env file in server/ with:
```env
MONGODB_URI=mongodb+srv://<user>:<pass>@<cluster>/<db>?retryWrites=true&w=majority
JWT_SECRET=your-strong-secret
PORT=3000
NODE_ENV=development
```

4) Run the server
```bash
node server.js
# Server listening on http://localhost:3000
```

Project Structure (server/)

- server.js (app bootstrap, routes, middleware)
- controllers/
  - auth.js (signup/login/check/logout)
  - post.js (CRUD, likes, comments)
- middleware/
  - auth.js (JWT verification; cookie or Bearer support)
  - upload-local.js (multer disk storage)
- models/
  - users.js (User schema)
  - post.js (Post schema)
- uploads/ (uploaded images; served statically at /uploads)

Auth Model

- Login sets a JWT in an HttpOnly cookie named token.
- Middleware accepts either cookie token or Authorization: Bearer <token> header.

Image Upload Model (Local Storage)

- Multer stores files in server/uploads
- Files are served by Express as /uploads/<filename>
- Post documents store the path in image, e.g. /uploads/image-123.jpg

API Reference

Auth

- POST /auth/signup
  - body: { email, password, year? }
  - sets cookie token on success
- POST /auth/login
  - body: { email, password }
  - sets cookie token on success
- GET /auth/check
  - returns { success: true, userID }
- POST /auth/logout
  - clears cookie

Posts

- POST /posts (auth required)
  - Content-Type: multipart/form-data
  - fields:
    - title (string, required)
    - content (string, required)
    - image (file, optional; field name: image)
  - response: { success, data: { ...post, image: "/uploads/.." } }

- GET /posts
  - query: page?, limit?
  - response: { success, data: { posts: [...], pagination: { ... } } }

- GET /posts/:id
  - response: { success, data: post }

- PUT /posts/:id (auth required)
  - Content-Type: multipart/form-data
  - fields: title?, content?, image? (file)
  - response: { success, data: updatedPost }

- DELETE /posts/:id (auth required)
  - response: { success }

- POST /posts/:id/like (auth required)
  - toggles like for current user
  - response: { success, data: { likes, isLiked } }

- POST /posts/:id/comments (auth required)
  - body: { text }
  - response: { success, data: comment }

Example Requests

Create post with image (curl)
```bash
curl -X POST http://localhost:3000/posts \
  -H "Cookie: token=<jwt>" \
  -F "title=My Post" \
  -F "content=Hello" \
  -F "image=@/path/to/image.jpg"
```

Create post with image (fetch)
```js
const API = 'http://localhost:3000';
const form = new FormData();
form.append('title', title);
form.append('content', content);
if (file) form.append('image', file);

await fetch(`${API}/posts`, { method: 'POST', credentials: 'include', body: form });
```

Serving Images on the Frontend

- Each post includes image: "/uploads/<filename>".
- If your frontend runs on another origin, prefix with API base:
```js
const src = post.image?.startsWith('/uploads') ? `${API}${post.image}` : post.image;
```

Notes & Limits

- Max file size: 5MB
- Allowed types: image/*
- Use HTTPS and secure cookies in production

Troubleshooting

- 401 Unauthorized: ensure cookie token or Bearer token is present and valid
- File not visible: verify file exists in server/uploads and URL points to /uploads/<name>
- CORS: enable CORS or use a dev proxy if frontend is on a different origin


