# Lab Final — Daraz.pk E-Commerce (Express, EJS & MongoDB)

## Personal Numbers (Roll Number: FA24-BCS-055)
- **N** = `55` (last two digits of `FA24-BCS-055`)
- **P** = `(55 mod 5) + 8` = **`8`** (number of products to seed into MongoDB)
- **Q** = `(55 mod 5) + 3` = **`3`** (maximum quantity of one product allowed in the cart)
- **T** = `55 x 100` = **`5500`** (order amount in Rs. from which shipping is free)

## Setup & Run
1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env` and fill in your MongoDB connection string:
   ```bash
   cp .env.example .env
   ```
3. Seed the database (once Task 3 seed script is ready):
   ```bash
   npm run seed
   ```
4. Start the server:
   ```bash
   npm start
   ```
   The server runs on `PORT` from `.env` (default `3000`).
