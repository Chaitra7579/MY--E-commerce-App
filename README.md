# Backend (Express + MongoDB Atlas)

## Overview
Express.js API server backed by MongoDB Atlas via Mongoose. Provides product listing/detail and cart operations keyed by `cartId`.

## Setup
1) Install dependencies:
```
cd backend
npm install
```
2) Configure environment:
```
copy env.example .env
# set MONGODB_URI, optional: PORT (default 5000), CORS_ORIGIN
```
3) Run:
```
npm run dev
# Server: http://localhost:5000
```

## Structure
- `src/server.js` - boot sequence (DB connect, seed, start HTTP)
- `src/app.js` - Express app, CORS, JSON, logging, routes, errors
- `src/config/db.js` - Mongoose connect
- `src/routes` - API route modules
- `src/controllers` - business logic for endpoints
- `src/models` - Mongoose models (`Product`, `Cart`)
- `src/seed/seedProducts.js` - seed products if empty

## API
Base URL: `http://localhost:5000/api`

### Health
- `GET /health`
  - Response: `{ status: 'ok', timestamp }`

### Products
- `GET /products`
  - Response: `[{ id, name, price, image, description }]`
- `GET /products/:id`
  - Response: `{ id, name, price, image, description }`

### Cart
- `GET /cart?cartId=abc`
  - Response: `{ cartId, items: [{ product: { id, name, price, image }, quantity }], subtotal }`
- `POST /cart/add`
  - Body: `{ cartId?, productId, quantity? }`
  - Response: same as GET /cart
- `POST /cart/remove`
  - Body: `{ cartId, productId }`
  - Response: same as GET /cart

## Notes
- The server generates a `cartId` on first add if one is not provided.
- Seed data runs at startup if products collection is empty.
- Restrict CORS via `CORS_ORIGIN` for production.


