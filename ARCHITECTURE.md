# Architecture Overview

This project is a full-stack web application composed of:
- Frontend: Next.js (React) App Router
- Backend: Node.js + Express.js
- Database: MongoDB Atlas (via Mongoose)

The app provides a simple e-commerce flow: list products, view product details, and manage a shopping cart persisted on the server by `cartId`.

## High-Level Components

```
+--------------------+        HTTPS        +-----------------------+       Driver        +-------------------+
|    Next.js App     | <-----------------> |  Express.js API       | <----------------> |  MongoDB Atlas    |
|  (frontend)        |   fetch/JSON        |  (backend)            |    Mongoose        |  (database)       |
+--------------------+                     +-----------------------+                     +-------------------+
        |                                                |                                      |
        |  Pages (App Router)                            |  Routes: /api/products, /api/cart   |
        |  Components (Header, Cards)                    |  Controllers: products, cart        |
        |  CartProvider (state + API integration)        |  Models: Product, Cart              |
```

## Data Flow (Key Scenarios)

### 1) List Products
Sequence:
```
Frontend (ProductsPage) -> GET /api/products -> ProductsController.listProducts()
  -> Product.find().lean() -> MongoDB
<- JSON: [{ id, name, price, image, description }]
Frontend renders ProductCard grid
```

### 2) Product Detail
```
Frontend (ProductDetailPage) -> GET /api/products/:id -> ProductsController.getProduct()
  -> Product.findById(id).lean() -> MongoDB
<- JSON: { id, name, price, image, description }
Frontend renders details, "Add to Cart"
```

### 3) Add to Cart
```
CartProvider.addToCart(product, qty)
 -> POST /api/cart/add { cartId?, productId, quantity }
 -> CartController.addToCart()
    - if !cartId: generate new cartId
    - upsert Cart by cartId
    - push or increment item { product: ObjectId, quantity }
    - save
 <- JSON: { cartId, items: [{ product: { id, name, price, image }, quantity }], subtotal }
CartProvider saves cartId to localStorage and updates in-memory state
Header shows updated cart count
```

### 4) Remove from Cart / Set Quantity
```
Cart page (updateItem/removeItem)
 -> POST /api/cart/remove { cartId, productId }
 <- JSON updated cart
OR
 -> remove then add with desired quantity (client logic)
 <- JSON updated cart
```

## Frontend Modules

- App Router pages
  - `frontend/app/page.js`: Welcome + API health
  - `frontend/app/products/page.js`: Fetches products, renders grid
  - `frontend/app/products/[id]/page.js`: Fetches a single product
  - `frontend/app/products/[id]/product-detail.jsx`: Client component with Add to Cart
  - `frontend/app/cart/page.jsx`: Client component for viewing/editing cart
  - `frontend/app/layout.js`: Wraps app with `CartProvider`, renders `Header`
  - `frontend/app/globals.css`: responsive grid, card, button styles

- Shared components
  - `frontend/components/Header.jsx`: navigation + live cart count
  - `frontend/components/ProductCard.jsx`: product tile with add/view actions
  - `frontend/components/CartProvider.jsx`: React context with reducer-based state, integrates with backend API and localStorage cartId

- API helpers
  - `frontend/lib/apiClient.js`: `getApiBaseUrl`, `apiGet`, `apiPost`, `fetchCart`, `addToCartApi`, `removeFromCartApi`

### Frontend State and Persistence
- `CartProvider` hydrates on load:
  - Reads `cartId` from `localStorage`
  - Calls `GET /api/cart?cartId=...`
  - Sets `cartId` (generates on server during first add) and items in state
- All cart actions call backend and reconcile state from server responses

## Backend Modules

- App/Server
  - `backend/src/app.js`: Express app, CORS, JSON, logging, routes, error handling
  - `backend/src/server.js`: boot sequence; connect DB, seed products, start HTTP server
  - `backend/src/config/db.js`: MongoDB connection (Mongoose)

- Routes
  - `backend/src/routes/index.js` mounts:
    - `/api/health`: `health.routes.js`
    - `/api/products`: `products.routes.js`
    - `/api/cart`: `cart.routes.js`

- Controllers
  - `backend/src/controllers/health.controller.js`: simple health response
  - `backend/src/controllers/products.controller.js`: `listProducts`, `getProduct` (Mongo-backed)
  - `backend/src/controllers/cart.controller.js`: `getCart`, `addToCart`, `removeFromCart`

- Models (Mongoose)
  - `backend/src/models/Product.js`
  - `backend/src/models/Cart.js` (embedded `items` with `{ product: ObjectId, quantity }`)

- Seed
  - `backend/src/seed/seedProducts.js`: inserts sample products if collection empty

## API Surface

- Products
  - `GET /api/products`
    - Response: `[{ id, name, price, image, description }]`
  - `GET /api/products/:id`
    - Response: `{ id, name, price, image, description }`

- Cart
  - `GET /api/cart?cartId=...`
    - Response: `{ cartId, items: [{ product: { id, name, price, image }, quantity }], subtotal }`
  - `POST /api/cart/add`
    - Body: `{ cartId?, productId, quantity? }`
    - Response: same as `GET /api/cart`
  - `POST /api/cart/remove`
    - Body: `{ cartId, productId }`
    - Response: same as `GET /api/cart`

## Sequence Diagrams (Mermaid)

Product Listing:
```mermaid
sequenceDiagram
  participant F as Frontend (ProductsPage)
  participant B as Backend (/api/products)
  participant DB as MongoDB

  F->>B: GET /api/products
  B->>DB: Product.find().lean()
  DB-->>B: docs
  B-->>F: 200 [{ id, name, price, image, description }]
```

Add to Cart:
```mermaid
sequenceDiagram
  participant F as Frontend (CartProvider.addToCart)
  participant B as Backend (/api/cart/add)
  participant DB as MongoDB

  F->>B: POST { cartId?, productId, quantity }
  B->>DB: findOneAndUpdate({ cartId }, upsert)
  B->>DB: save cart items
  DB-->>B: persisted cart
  B-->>F: 200 { cartId, items, subtotal }
  F->>F: Save cartId to localStorage, update context state
```

## Environment and Configuration

- Frontend
  - `NEXT_PUBLIC_API_BASE_URL` (e.g., `http://localhost:5000`)

- Backend
  - `PORT` (default 5000)
  - `MONGODB_URI` (MongoDB Atlas connection string)
  - `CORS_ORIGIN` (e.g., `http://localhost:3000`)

## Error Handling
- Centralized error middleware returns JSON `{ error }` and appropriate HTTP status.
- 404 handler for unknown routes.
- Frontend cart hydration gracefully ignores fetch errors and keeps an empty cart state.

## Security and CORS
- CORS is restricted via `CORS_ORIGIN`.
- No auth is implemented yet; add authentication and authorization as needed for admin/product management.

## Extensibility Notes
- Add pagination/filters to products.
- Implement server-side `clear cart` and `set quantity` endpoints.
- Persist user carts by account, merge anonymous carts on login.
- Add order creation and checkout integration.


