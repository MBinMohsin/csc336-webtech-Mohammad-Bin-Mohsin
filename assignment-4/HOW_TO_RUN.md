# How to Run — Assignment 4 (Daraz.pk Full-Stack E-commerce)

This guide explains how to run the backend API and frontend locally.

## Prerequisites
- **Node.js** (v18+ recommended) and **npm**
- **MongoDB** — either a local MongoDB instance (`mongodb://127.0.0.1:27017/daraz_store`) or a **MongoDB Atlas** cloud connection string
- **VS Code Live Preview** (or any local HTTP server such as Live Server or `python3 -m http.server`)

## 1. Configure Environment Variables
Inside the `server/` folder, create a `.env` file by copying `.env.example`:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/daraz_store
JWT_SECRET=replace_with_a_strong_secret_key
```

- If using **MongoDB Atlas**, paste your `mongodb+srv://...` connection string as `MONGO_URI`.
- Alternatively, dropping an unmodified `atlas-credentials.env` file (containing `MONGODB_URI`) into `server/` also works automatically.
- **Note:** Real `.env` / credential files are intentionally excluded from Git for security.

## 2. Install Dependencies, Seed Database & Start Server
Open a terminal inside `server/` and run:

```bash
cd server
npm install
npm run seed
npm start
```

Expected output:
- `npm run seed` → `Seeded 8 products into MongoDB.`
- `npm start` → `Connected to MongoDB: ...` and `Server running on http://localhost:5000`

Leave this terminal open while testing the site.

## 3. Run the Frontend
Open `index.html` in **VS Code Live Preview** (or click **Open in Browser** from the Live Preview toolbar) to view it at `http://127.0.0.1:...`.

The frontend sends requests to `http://localhost:5000/api`.

## 4. Test Flow
1. **`index.html`** — Products load dynamically from `GET /api/products`.
2. **`product.html?id=1`** — Single product details load from `GET /api/products/:id`.
3. **`register.html`** — Create a new user account (`POST /api/auth/register`). Passwords are hashed with `bcryptjs` before saving to MongoDB.
4. **`login.html`** — Log in (`POST /api/auth/login`). A JWT token is returned and stored for protected routes.
5. **`cart.html`** — Add items to the cart, fill out the validated checkout form, and click **Place Order** (`POST /api/orders`, protected by `requireAuth` middleware).

## API Endpoints Summary
| Method | Endpoint | Auth | Status Codes | Purpose |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/products` | Public | `200`, `500` | List all products from MongoDB |
| `GET` | `/api/products/:id` | Public | `200`, `400`, `404`, `500` | Fetch single product details |
| `POST` | `/api/auth/register` | Public | `201`, `400`, `409`, `500` | Register user (hashed password) |
| `POST` | `/api/auth/login` | Public | `200`, `400`, `401`, `500` | Authenticate user and return JWT |
| `POST` | `/api/orders` | Bearer JWT | `201`, `400`, `401`, `404`, `500` | Place order tied to logged-in user |
| `GET` | `/api/orders/mine` | Bearer JWT | `200`, `401`, `500` | Fetch logged-in user's orders |
