# Plated House — Premium Jewellery E-Commerce Platform (MERN)

A full-stack e-commerce platform for "Plated House," built to match the provided **Liquid Glass**
design system pixel-for-pixel — gold/alabaster palette, Playfair Display + Inter typography, frosted
glass surfaces — with a complete MongoDB/Express/React/Node stack and a full admin management panel.

## ✨ Features

**Storefront**

- Home, Shop All, Collections (category grid + per-category PLP), Product Detail, Cart, Checkout
- Full-text product search, filtering (material, price range), sorting, pagination
- Wishlist (persisted per account), product reviews & ratings (with verified-purchase badge)
- Coupon codes, free-shipping threshold, tax calculation
- Address book, order history with live status tracking, order cancellation
- Fully responsive (mobile menu, mobile-first grids) — matches every breakpoint in the source design

**Payments & Email (real integrations)**

- **Razorpay Checkout** for real online payments (cards, UPI, netbanking, wallets — one widget) — or Cash on Delivery
- Razorpay webhook (`/api/payments/webhook`, signature-verified) as the source of truth for payment
  confirmation, plus a `verify` endpoint that confirms payment synchronously right after the customer
  completes the Razorpay Checkout widget, so the order-success page works immediately even before any
  webhook fires
- Branded HTML emails via Nodemailer: order confirmation, payment received, shipping/delivery updates
  (emails are logged to the console automatically if no SMTP credentials are configured, so the app
  works out of the box in local dev)

**Admin Panel** (`/admin`)

- Dashboard: revenue, order growth, average order value, low-stock alerts, monthly revenue chart, top products
- Inventory (full product CRUD + image upload), Categories CRUD, Coupons CRUD
- Orders: search/filter, status workflow (Pending → Processing → Shipped → Delivered/Cancelled) with
  automatic stock restore on cancellation and automatic customer emails on status change
- Customers: search, order history per customer, activate/deactivate accounts

**Security & engineering**

- JWT auth (httpOnly cookie + bearer header), bcrypt password hashing, role-based access control
- Helmet, rate limiting, Mongo sanitization, centralized error handling, express-validator on all writes
- Server-side price recalculation at checkout (cart prices from the client are never trusted)
- Stale unpaid online-payment orders are auto-cancelled (stock restored) if payment isn't completed in time

## 🧱 Tech Stack

- **Frontend:** React 18 (Vite), React Router, Tailwind CSS, Axios, Context API
- **Backend:** Node.js, Express, MongoDB + Mongoose, JWT, Multer, Nodemailer, Razorpay SDK, Cloudinary

## 📁 Project Structure

```
plated-house-mern/
├── backend/
│   ├── server.js                # entry point
│   ├── src/
│   │   ├── app.js               # Express app & middleware wiring
│   │   ├── config/              # db.js, razorpay.js, cloudinary.js
│   │   ├── models/              # Mongoose schemas
│   │   ├── controllers/         # business logic
│   │   ├── routes/              # API routes
│   │   ├── middleware/          # auth, error handling, upload, validation
│   │   ├── utils/               # APIFeatures, email templates, tokens
│   │   └── seed/seeder.js       # sample data + admin account
│   └── uploads/products/        # legacy local uploads (Cloudinary is primary)
└── frontend/
    └── src/
        ├── api/axios.js
        ├── context/              # Auth, Cart, Wishlist, Toast
        ├── components/           # layout, common, product, admin
        └── pages/                # storefront, account, admin
```

## 🚀 Getting Started

### Prerequisites

- Node.js 18+
- MongoDB running locally, or a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster
- A free [Razorpay](https://dashboard.razorpay.com/signup) account (test mode) — optional, only needed for online payments
- A free [Cloudinary](https://cloudinary.com/signup) account — required for image uploads

### 1. Install dependencies

```bash
# from the project root
npm run install:all
```

(Or manually: `cd backend && npm install`, then `cd ../frontend && npm install`.)

### 2. Configure environment variables

```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

Edit `backend/.env`:

- `MONGO_URI` — your local or Atlas connection string
- `JWT_SECRET` — any long random string
- `RAZORPAY_KEY_ID` / `RAZORPAY_KEY_SECRET` — from the [Razorpay test API keys page](https://dashboard.razorpay.com/app/keys) (leave blank to disable online payments — Cash on Delivery always works)
- `CLOUDINARY_CLOUD_NAME` / `CLOUDINARY_API_KEY` / `CLOUDINARY_API_SECRET` — from your [Cloudinary Dashboard](https://cloudinary.com/console) (required for image uploads; without these, image uploads will fail)
- `SMTP_HOST` / `SMTP_PORT` / `SMTP_USER` / `SMTP_PASS` — optional; without these, emails are printed to the backend console instead of sent

### 3. Seed the database

```bash
npm run seed
```

This creates 5 categories, ~22 sample products, two sample coupons (`WELCOME10`, `SHINE25`), and an
admin account:

```
Email:    admin@platedhouse.com
Password: Admin@12345
```

### 4. Run the app

```bash
npm run dev
```

This starts the backend on `http://localhost:5000` and the frontend on `http://localhost:5173`
(Vite proxies `/api` to the backend automatically, so no CORS config is needed in dev).

Visit `http://localhost:5173` for the storefront, or log in with the admin account above and go to
`http://localhost:5173/admin` for the management panel.

### 5. (Optional) Enable real Razorpay webhooks

The app works without this — `verify` confirms payment directly as soon as the customer completes the
Razorpay Checkout widget. For production-grade reliability (covering cases like the browser tab closing
mid-payment), also configure a webhook so Razorpay notifies your server directly:

1. Expose your local backend (e.g. with [ngrok](https://ngrok.com)): `ngrok http 5000`
2. In the [Razorpay Dashboard](https://dashboard.razorpay.com/app/webhooks), add a webhook pointing to
   `https://<your-ngrok-url>/api/payments/webhook`, subscribed to the `payment.captured` and
   `payment.failed` events.
3. Copy the webhook secret Razorpay gives you into `RAZORPAY_WEBHOOK_SECRET` in `backend/.env` and
   restart the backend.

Use Razorpay's test card `4111 1111 1111 1111` (any future expiry, any CVC, any name) — or test UPI ID
`success@razorpay` — in **Test Mode** to simulate a full payment.

## 🌐 Deploying

- **Backend:** any Node host (Render, Railway, Fly.io, EC2...). Set all `backend/.env` variables there,
  point `RAZORPAY_WEBHOOK_SECRET` at a webhook configured for your deployed URL, and set `CLIENT_URL` to
  your deployed frontend URL.
- **Frontend:** `npm run build` inside `frontend/`, then deploy the `dist/` folder (Vercel, Netlify,
  Cloudflare Pages...). Set `VITE_API_URL` to your deployed backend's `/api` URL.
- **Images:** images are uploaded to Cloudinary and served via CDN, so no local storage persistence is needed.

## 🔑 API Overview

All endpoints are prefixed with `/api`. Highlights:

| Method | Endpoint                                                         | Description                                                    |
| ------ | ---------------------------------------------------------------- | -------------------------------------------------------------- |
| POST   | `/auth/register`, `/auth/login`                                  | Authentication                                                 |
| GET    | `/products?keyword=&category=&material=&price[gte]=&sort=&page=` | Browse/search/filter products                                  |
| POST   | `/orders`                                                        | Place an order (server recalculates all prices)                |
| POST   | `/payments/create-order`                                         | Create a Razorpay order, ready to open in Razorpay Checkout    |
| POST   | `/payments/verify`                                               | Verify a completed payment's signature and mark the order paid |
| POST   | `/payments/webhook`                                              | Razorpay webhook (raw body, signature-verified)                |
| POST   | `/uploads`                                                       | Upload product images to Cloudinary (admin only)               |
| GET    | `/admin/dashboard`                                               | Admin analytics (auth + admin role required)                   |

Every admin-only route requires a logged-in user with `role: "admin"` (the seeded account, or promote
any user by editing their document / using the admin Customers panel).

## 🎨 Design System Reference

Colors, type scale, spacing tokens and the "liquid glass" / "shiny gold gradient" utility classes in
`frontend/src/index.css` and `tailwind.config.js` were extracted directly from the supplied Stitch
design export to match the original mockups exactly.

---

## 🚀 Version 2.0 — Feature Upgrade

### What's New

**1. Shipment Tracking**
Admin enters courier name + tracking number on any order from the Order Detail page. The tracking number
is saved, the order automatically advances to "Shipped", and the customer receives a branded tracking
email. The customer's Order Detail page shows courier, tracking number, and a "Track My Package" button.
Supports India Post, Delhivery, BlueDart, Ekart, DTDC, Xpressbees, Shadowfax, Shiprocket, and Others —
with auto-built tracking URLs for each.

**2. Product Variants**
Each product can have unlimited variants (size/colour/material combinations), each with its own stock
count and optional price offset. Variants are managed in the admin product form and displayed as
pill-selectors on the product detail page — sold-out variants are shown but disabled.

**3. Flash Sales with Countdown Timers**
Admin can set a sale price and end date/time on any product. A live countdown timer appears on product
cards and the PDP. Flash sales are also featured in a dedicated `/flash-sales` page and a homepage strip.
When the timer expires, the product reverts to its regular price instantly on the frontend.

**4. Order Returns & Refund Requests**
Customers can request a return from the Order Detail page within 7 days of delivery (configurable via
`RETURN_WINDOW_DAYS`). Admin sees all return requests in a dedicated panel, can approve/reject/mark as
refunded, add a customer-facing note, and specify a refund amount. The customer receives an email on
every status change.

**5. Product Q&A Section**
A Questions & Answers section on every product page. Logged-in customers can ask questions; any
logged-in user (or admin) can answer. Admin answers are badge-marked "Plated House" in gold. Admin can
delete any question from both the PDP and the admin panel.

**6. Loyalty Points**
Every purchase earns 1 point per $1 spent (configurable). Points appear on the customer's account page.
At checkout, customers can redeem points for a discount (1 pt = $0.05 by default). Points are awarded
automatically after COD orders are placed, and after online payments are confirmed by Razorpay. Admin
can manually adjust a customer's point balance from the Customers panel.

**7. Recently Viewed Products**
A horizontally-scrollable "Recently Viewed" row appears at the bottom of every product detail page and
the cart. Stored in localStorage — zero backend calls, zero latency.

**8. Email Marketing Panel**
Admin can compose and send a one-click email blast to all newsletter subscribers from `/admin/email-blast`.
Three pre-built templates (New Collection, Flash Sale, Loyalty Reminder). Emails are sent in batches of 50
via the existing Nodemailer setup, wrapped in Plated House branding automatically.

**9. Advanced Analytics Dashboard**
New `/admin/analytics` page with: configurable time range (7/30/90/365 days), KPI cards (revenue, orders,
avg order value, checkout-to-paid rate), conversion funnel, daily revenue bar chart, revenue by category,
orders-by-status donut chart, payment method breakdown, new vs returning customer split, top 10 cities by
orders, and a low-stock alert table.

**10. Search Autocomplete**
Typing in the navbar search bar now shows an instant dropdown of matching products and categories with
images and prices (debounced at 280ms). Pressing Enter or clicking "See all results" navigates to the
full search page.

### Proper Bespoke System

The "Bespoke" nav link now goes to a full 4-step commission request wizard (`/bespoke`) instead of a
plain product filter. Customers (or guests) specify piece type, metal, gemstones, occasion, a detailed
description, reference images (uploaded via the existing upload endpoint), budget range, delivery date,
and quantity. The submission sends a branded confirmation email. Admin manages all requests at
`/admin/bespoke` — can send a quote (with expiry), update status, and add internal notes. Customers
can accept or decline quotes from their account page (`/account/bespoke`) with a full timeline view.

### Deploy in One Command (Docker)

```bash
cp backend/.env.example backend/.env
# Edit backend/.env with your values, then:
./deploy.sh prod          # builds and starts everything in Docker
./deploy.sh seed          # seed sample data + admin account
```

The `docker-compose.yml` starts MongoDB, the Express backend, and a Nginx-served Vite build — all
networked together, with volume persistence for the database. Images are served from Cloudinary CDN.
