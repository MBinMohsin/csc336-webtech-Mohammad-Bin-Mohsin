# Assignment 4 Backend (`server/`)

## Stack & Database
- **Backend:** Node.js + Express (`server.js`)
- **Database:** MongoDB with Mongoose (`mongodb://127.0.0.1:27017/daraz_store` by default)
- **Auth:** `bcryptjs` password hashing + JWT (`jsonwebtoken`) bearer token

## How to Run
1. Make sure MongoDB is running locally (or set `MONGO_URI` in `.env` for MongoDB Atlas).
2. Copy `.env.example` to `.env` and update `JWT_SECRET`.
3. Install dependencies:
   `npm install`
4. Seed the 8 products into MongoDB:
   `npm run seed`
5. Start the API server:
   `npm start`

Server runs at `http://localhost:5000`.

## API Endpoints
- `GET /api/products` — list all products (`200`)
- `GET /api/products/:id` — single product details (`200` / `400` / `404`)
- `POST /api/auth/register` — create user account with hashed password (`201` / `400` / `409`)
- `POST /api/auth/login` — verify credentials and return JWT (`200` / `400` / `401`)
- `POST /api/orders` — protected (`requireAuth`), creates order tied to logged-in user (`201` / `400` / `401`)
- `GET /api/orders/mine` — protected (`requireAuth`), returns logged-in user's orders (`200` / `401`)
