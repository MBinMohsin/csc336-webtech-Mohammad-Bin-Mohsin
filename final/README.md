# Lab Final — Daraz.pk E-Commerce (Express, EJS & MongoDB)

## Student & Personal Numbers
- **Name:** Mohammad Bin Mohsin
- **Roll Number:** FA24-BCS-055
- **N:** `55` (last two digits of `FA24-BCS-055`)
- **P:** `(55 mod 5) + 8` = **`8`** (number of products seeded into MongoDB)
- **Q:** `(55 mod 5) + 3` = **`3`** (maximum quantity of one product allowed in the cart)
- **T:** `55 x 100` = **`5500`** (order subtotal in Rs. from which shipping is free)

## How to Run the Project

### 1. Required Environment Variables
Create a `.env` file inside `final/` (based on `.env.example`):
```env
PORT=3000
MONGO_URI=mongodb://127.0.0.1:27017/daraz_final
SESSION_SECRET=replace_with_a_long_random_secret
```
- `PORT` — Port for the Express server (optional; defaults to `3000`).
- `MONGO_URI` — MongoDB connection string (required).
- `SESSION_SECRET` — Secret used by `express-session` to sign session cookies (required).

### 2. Install, Seed, and Start
```bash
npm install
npm run seed
npm start
```
- `npm run seed` deletes all existing products and inserts exactly **8** products into MongoDB (safe to run multiple times without creating duplicates).
- `npm start` connects to MongoDB, prints `Connected to MongoDB`, and starts the server at `http://localhost:3000`.

## Routes
- `GET /` — Loads all products from MongoDB with `Product.find()` and renders the home page (or `"No products available"` if empty).
- `GET /products/:id` — Loads a single product with `Product.findById()` and renders its details (or a styled `404` page if the ID is invalid or not found).
- `GET /cart` — Fetches cart products with a single `$in` query, drops any deleted products with a flash notice, calculates subtotal/shipping/grand total, and renders `views/cart.ejs`.
- `POST /cart/add/:id` — Validates existence, stock, and `min(Q, stock)` limit, stores `{ productId, qty }` in `req.session.cart`, sets a flash message, and redirects back (PRG).
- `POST /cart/update/:id` — Updates an item's quantity in `req.session.cart` enforcing `Q` and stock limits (or removes the item if quantity is `0` or less).
- `POST /cart/remove/:id` — Removes the specified product from `req.session.cart` and redirects to `/cart`.
- `POST /cart/clear` — Empties `req.session.cart` and redirects to `/cart`.
- Catch-all `*` — Renders a styled `404` error page for any unknown URL.
- Error middleware `(err, req, res, next)` — Logs the error on the server and renders a generic styled `500` page without technical details.

## Files Added / Changed
- `final/package.json` — Added dependencies (`express`, `ejs`, `mongoose`, `dotenv`, `express-session`, `connect-flash`) and `start` / `seed` scripts.
- `final/.env.example` — Added placeholder `PORT`, `MONGO_URI`, and `SESSION_SECRET` variables.
- `final/.gitignore` — Excluded `node_modules/`, `.env`, and `package-lock.json`.
- `final/README.md` — Documented student details, personal numbers, setup, routes, files, and AI tool usage.
- `final/app.js` — Configured Express, EJS, `express.static("public")`, `express-session` (`httpOnly`, `SameSite=Lax`, 1-hour expiry), `connect-flash`, custom middleware, routes, 404/500 handlers, and MongoDB connection.
- `final/seed.js` — Idempotent seed script that clears the `products` collection and inserts `P = 8` Daraz products.
- `final/models/Product.js` — Mongoose schema with `name`, `price`, `category` (required enum), `image`, `description`, `stock` (default `10`), optional display fields, and `timestamps`.
- `final/middleware/customMiddleware.js` — Custom `requestLogger` (method, URL, status, ms on `finish`) and `attachLocals` (`res.locals.cartCount` and `res.locals.flash`).
- `final/routes/productRoutes.js` — `express.Router()` for `GET /` and `GET /products/:id` with styled 404 handling.
- `final/routes/cartRoutes.js` — `express.Router()` for `GET /cart`, `POST /cart/add/:id`, `POST /cart/update/:id`, `POST /cart/remove/:id`, and `POST /cart/clear`.
- `final/public/css/style.css` — Preserved Assignment 2 Daraz stylesheet.
- `final/public/images/*` — Copied Assignment 2 banner and product images into `public/images/`.
- `final/views/partials/header.ejs` — Shared header, navbar, cart count badge, and escaped flash message banners.
- `final/views/partials/footer.ejs` — Shared Assignment 2 footer and copyright bar.
- `final/views/index.ejs` — Dynamic product loop with 2-decimal prices, `"No products available"` empty state, and `POST /cart/add/:id` forms.
- `final/views/product.ejs` — Product detail page showing name, 2-decimal price, category, description, `"In stock"` / `"Out of stock"`, and quantity add-to-cart form.
- `final/views/cart.ejs` — Shopping cart table with Update, Remove, Clear cart, subtotal, shipping (`Rs. 200.00` or `Free` at `Rs. 5,500.00`), free-shipping prompt, and empty-cart message.
- `final/views/error.ejs` — Styled `404` / `500` error page using the shared header, footer, and Daraz theme.

## AI Tools Used
- Google Gemini (used for structuring tasks, code generation, debugging, and documentation).
