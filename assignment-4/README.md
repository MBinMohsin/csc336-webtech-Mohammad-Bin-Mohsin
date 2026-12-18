# Assignment 4 — Full-Stack E-commerce Site (Daraz.pk Clone)

Same reference site as Assignment 2 and 3: **Daraz.pk** (https://www.daraz.pk/)

## What's Inside
- `server/` — Node.js + Express + MongoDB (Mongoose) REST API with `bcryptjs` password hashing, JWT authentication, custom `requestLogger` and `requireAuth` middleware, and `seed.js`.
- Frontend pages (`index.html`, `product.html`, `cart.html`, `login.html`, `register.html`, `css/style.css`, `script.js`) calling the live REST API at `http://localhost:5000/api`.

## How to Run
1. Start MongoDB locally (or update `MONGO_URI` in `server/.env`).
2. Inside `server/`, run:
   - `npm install`
   - `npm run seed`
   - `npm start`
3. Open `index.html` using VS Code Live Preview (or another local HTTP server).
4. Register an account, login, add items to the cart, and place an order on `cart.html`.
