# Assignment 3 — Interactive E-commerce Site (Daraz.pk Clone)

Same reference site as Assignment 2: **Daraz.pk** (https://www.daraz.pk/)

## Features
- Dynamic product catalog loaded from `products.json` using the Fetch API (`fetch()`).
- Working **Add to Cart** across `index.html` and `product.html` with live header cart count and `localStorage` persistence.
- `cart.html` with quantity controls, item removal, and live totals computed using `map`, `filter`, and `reduce`.
- Client-side checkout form validation using regular expressions for name, email, phone number, and delivery address.

## Running Locally
Because `products.json` is loaded via `fetch()`, open the folder over HTTP instead of double-clicking `index.html`:
- VS Code **Live Server**, or
- `python3 -m http.server 8000` inside `assignment-3/` and open `http://localhost:8000`.
