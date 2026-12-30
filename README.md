<div align="center">

# 🌾 KrishiHaat
### Farm-to-Home Harvest Pre-order Platform

**Connecting Bangladeshi buyers directly with verified farm groups — pre-order upcoming harvests at fair prices, pay securely in BDT, and get AI-powered guidance.**

[![Next.js](https://img.shields.io/badge/Next.js-16.5-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19-149ECA?style=for-the-badge&logo=react&logoColor=white)](https://react.dev/)
[![Express](https://img.shields.io/badge/Express-4-404D59?style=for-the-badge&logo=express&logoColor=white)](https://expressjs.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB-6-47A248?style=for-the-badge&logo=mongodb&logoColor=white)](https://www.mongodb.com/)

[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Stripe](https://img.shields.io/badge/Stripe-BDT-635BFF?style=for-the-badge&logo=stripe&logoColor=white)](https://stripe.com/)
[![Google Gemini](https://img.shields.io/badge/Google_Gemini-AI-8E75B2?style=for-the-badge&logo=googlegemini&logoColor=white)](https://ai.google.dev/)
[![Better Auth](https://img.shields.io/badge/Better_Auth-Auth-245B3A?style=for-the-badge)](https://www.better-auth.com/)

</div>

---

## 📖 Overview

**KrishiHaat** bridges the gap between Bangladeshi farms and home buyers by letting farm groups list **upcoming harvest batches** before they are harvested. Buyers reserve kilograms in advance, pay securely online via **Stripe Checkout in Bangladeshi Taka (BDT)**, and track every step from confirmation to delivery.

Every part of the platform uses **live database data** — real stock counts, atomic stock reservation, role-based dashboards, and an **AI Assistant grounded in real-time batch prices**.

---

## 🔗 Live Links

> Update these URLs with your final production domains before submission.

| Resource | URL |
| --- | --- |
| **Client (Next.js)** | `https://your-client-live-url.vercel.app` |
| **Server (Express API)** | `https://your-server-live-url.onrender.com` |
| **API Base URL** | `https://your-server-live-url.onrender.com/api/v1` |

---

## 🔑 Demo Accounts

Run `npm run seed` inside `client/` to create these accounts automatically (idempotent — safe to run multiple times):

| Role | Email | Password |
| --- | --- | --- |
| 👑 **Admin** | `admin@krishihaat.com` | `Admin@123` |
| 🚜 **Operator (verified)** | `operator@krishihaat.com` | `Operator@123` |
| 🛒 **Buyer** | `buyer@krishihaat.com` | `Buyer@123` |

The seed script also creates demo crops and **six open harvest batches** owned by the demo operator across **Rajshahi, Bogura, Dinajpur, Munshiganj, Sirajganj, and Jashore**.

---

## 📑 Table of Contents

- [Features](#-features)
- [Tech Stack](#️-tech-stack)
- [Architecture & Project Structure](#-architecture--project-structure)
- [Getting Started](#-getting-started)
- [Stripe Test Mode](#-stripe-test-mode)
- [API Reference](#-api-reference)
- [Business Rules](#-business-rules)
- [Deployment](#-deployment)
- [Troubleshooting](#-troubleshooting)

---

## ✨ Features

### 🌍 Public
- **Responsive UI:** Clean green-themed layout (`#245B3A`), mobile sheet navigation, Lenis smooth scrolling, and Framer Motion animations.
- **Home Page:** Hero section, highlights, live featured harvest batches, *How KrishiHaat Works*, benefits, and call-to-action sections.
- **Harvest Marketplace (`/batches`):** Server-side search, category filter, district filter, sorting (newest, price, harvest date), and pagination.
- **Batch Details (`/batches/[id]`):** Live price per kg, available stock, minimum order quantity, delivery charge, harvest date, farm info, and pre-order dialog.
- **AI Assistant (`/ai-assistant`):** Public chatbot accessible to guests and logged-in users alike.
- **UX Polish:** Custom 404 page, route loading skeletons, empty states, and Sonner toast notifications.

### 🤖 AI Assistant (Google Gemini)
- Powered by **Google Gemini** (`gemini-3.5-flash-lite` by default) via Express — the API key stays securely on the server.
- **Grounded in live MongoDB data:** The assistant reads current open harvest batches (price/kg, stock, min order, delivery charge, harvest date) before answering and never invents prices.
- **3 dedicated modes:**
  - **Pre-order guide:** Recommends batches, calculates exact totals `(kg × price) + delivery`, and explains how to order & pay.
  - **Crop & harvest advice:** Practical farming, post-harvest handling, and batch pricing guidance for operators.
  - **Storage & recipes:** Home ripening/storage tips for Bangladesh's climate plus simple local recipes.
- **Bilingual support:** Replies in English by default, and replies warmly in **Bangla** when asked in Bangla.
- **Clickable batch cards:** Mentions of real batches come with direct links to those batches.
- **Memory & persistence:** Multi-turn conversation context, chat history saved in MongoDB (`ai_messages`), clear chat button, and per-IP rate limiting (`20` requests / `10 minutes`).

### 🔐 Authentication & Authorization
- **Better Auth** email/password authentication backed by MongoDB.
- **Role selection at registration:** Buyer (`user`) or Farmer Group (`operator`, requires farm/group name).
- **Password rules:** Minimum 6 characters with at least one uppercase and one lowercase letter.
- **Protected fields:** Users cannot self-assign `admin` or set `isVerified`; only admins can verify operators.
- **Shared cookie sessions:** Express verifies Better Auth session cookies and enforces role guards (`verifyUser`, `verifyOperator`, `verifyAdmin`).
- **Shared profiles:** All roles share `/dashboard/profile` to update name, photo, phone, district, address (and farm name for operators).

### 📸 Profile & Image Uploads (imgBB)
- **Profile photo uploads via imgBB API:** Selected images are uploaded straight from the browser to `https://api.imgbb.com/1/upload` using `NEXT_PUBLIC_IMGBB_API_KEY`.
- Only the hosted image URL (e.g. `https://i.ibb.co/...`) is saved to the user profile — no heavy base64 strings in MongoDB.
- Live preview, uploading spinner, 5 MB file-size & image-type validation, manual URL option, and instant navbar avatar refresh.
- Same imgBB helper also powers crop image uploads in the Admin dashboard.

### 🛒 Buyer Dashboard
- **Overview stats:** Total orders, active orders, total kg reserved, and total spent (`Paid` orders).
- **My Orders:** Live status badges (`Pending` / `Confirmed` / `Dispatched` / `Delivered` / `Cancelled`), payment badges, and **Pay Now** buttons for unpaid orders.
- **Order cancellation:** Buyers can cancel their own unpaid orders; stock is restored automatically.
- **Pre-order Checkout:** Review order summary and pay via Stripe Checkout.
- **Payment History:** Filter by `All` / `Paid` / `Pending` / `Failed` with transaction references.

### 💳 Stripe Payments (BDT)
- **Currency:** Bangladeshi Taka (`currency: "bdt"`, converted to poisha `Math.round(amount * 100)`).
- **Server-side validation:** Stripe session creation runs in Express (`/api/v1/payments/checkout-session`) and verifies buyer ownership, order status, and exact payable amount from MongoDB — prices are never trusted from the client.
- **Clean retries:** Previously open Stripe Checkout sessions for the same order are expired before creating a new one so no stale links remain payable.
- **Idempotent verification:** After returning from Stripe, the `/success` page verifies the session directly with Stripe and updates both `payments` and `orders` (`paymentStatus: "Paid"`, `orderStatus: "Confirmed"` if still `Pending`).
- **Dedicated pages:**
  - Success: `/success` and `/payment/success`
  - Cancelled: `/payment/cancel`
  - Failed: `/payment/fail`
- **Refund tracking:** Paid orders cancelled by an operator or batch cancellation are marked **Refund Pending** (no Stripe refund is issued automatically without manual review).

### 🚜 Operator Dashboard
- **Overview stats:** Total revenue, total/open batches, total kg sold vs listed, and order status breakdown.
- **Verification workflow:** Clear notice until an admin approves the farm group.
- **Batch management:** Create batches from admin-managed active crops; edit/delete open batches without orders; dispatch, deliver, or cancel batches.
- **Batch Orders management:** Confirm `Pending` orders, dispatch `Confirmed` orders, mark `Dispatched` orders `Delivered`, or cancel eligible orders.

### 👑 Admin Dashboard
- **Analytics overview:** User/batch/order/payment statistics and a **revenue-by-category chart** computed with MongoDB aggregation pipelines.
- **User management:** Filter users by role, verify or unverify farm operators.
- **Crop CRUD:** Add, edit, and activate/deactivate crops with imgBB image uploads.
- **Batches overview & Transactions:** Monitor all harvest batches and payment transactions with revenue cards and status filters.

---

## 🛠️ Tech Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | Next.js 16 (App Router), React 19, JavaScript, Tailwind CSS v4, shadcn/ui, Base UI, Framer Motion, Lenis, Sonner, Lucide icons |
| **Backend** | Node.js, Express 4, native MongoDB Node.js driver (`mongodb`), `cors`, `dotenv` |
| **Authentication** | Better Auth (`better-auth` + `@better-auth/mongo-adapter`) with MongoDB session cookies |
| **Database** | MongoDB Atlas (database: `krishi-haat`) |
| **Payments** | Stripe Checkout (`stripe` Node SDK & `@stripe/stripe-js`) — BDT |
| **AI** | Google Gemini `generateContent` REST API (`gemini-3.5-flash-lite`) |
| **Image Hosting** | imgBB API (`NEXT_PUBLIC_IMGBB_API_KEY`) |

---

## 🏗️ Architecture & Project Structure

KrishiHaat is organized as a single monorepo containing two independent apps: `client/` (Next.js frontend + Better Auth handler) and `server/` (Express REST API + Stripe & Gemini integration).

```text
Krishi-Haat/
├── client/                                # Next.js 16 App Router frontend
│   ├── scripts/
│   │   └── seed.mjs                       # Idempotent demo users, crops & batches seeder
│   ├── public/
│   └── src/
│       ├── app/                           # Pages, layouts, loading skeletons & route handlers
│       │   ├── api/                       # Better Auth handler & checkout_sessions proxy routes
│       │   ├── ai-assistant/              # AI Assistant page & skeleton
│       │   ├── batches/                   # Public harvest marketplace & detail pages
│       │   ├── dashboard/                 # Role-based admin / operator / user pages + profile
│       │   ├── payment/                   # Payment success alias, cancel & fail pages
│       │   └── success/                   # Stripe payment confirmation page
│       ├── components/
│       │   ├── ai/                        # AI Assistant chat interface
│       │   ├── auth/                      # Login & registration forms
│       │   ├── dashboard/                 # Admin, operator, buyer & profile UI components
│       │   ├── motion/                    # Framer Motion wrappers
│       │   ├── shared/                    # Navbar, footer, user menu, skeletons
│       │   └── ui/                        # Reusable shadcn UI components
│       └── lib/                           # Better Auth config, API helper & action functions
│           └── actions/                   # Client action wrappers (batch, order, payment, ai, upload)
├── server/                                # Express REST API
│   └── src/
│       ├── app.js                         # Express app, CORS & JSON middleware
│       ├── server.js                      # Entry point (connects DB & starts HTTP server)
│       ├── config/db.js                   # MongoDB connection & shared db handle
│       ├── constants/roles.js             # Role constants
│       ├── middleware/auth.middleware.js  # Session cookie verification & role guards
│       ├── routes/index.js                # Mounts all feature routers under /api/v1
│       └── modules/                       # Feature modules (model → controller → service → route)
│           ├── admin/                     # Users, crops, batches, revenue analytics
│           ├── ai/                        # Gemini chat, batch grounding & history
│           ├── batch/                     # Harvest batches CRUD & status transitions
│           ├── dashboard/                 # Buyer / operator / admin overview stats
│           ├── order/                     # Pre-orders, atomic stock & status workflow
│           ├── payment/                   # Stripe Checkout creation, verify & listing
│           └── user/                      # User listing, verification & profile updates
├── .gitignore
└── README.md
```

Each Express feature follows a simple **4-file pattern**:
1. **`*.model.js`** — Defines the MongoDB collection handle.
2. **`*.service.js`** — Contains business logic, validation, and database queries.
3. **`*.controller.js`** — Reads `req` params/body, calls the service, and sends the JSON response.
4. **`*.routes.js`** — Maps HTTP methods and paths to middleware and controllers.

---

## ⚙️ Getting Started

### Prerequisites
- **Node.js** `v20+` and **npm**
- A **MongoDB Atlas** cluster connection string (or local MongoDB URI)
- Free API keys from:
  - [Stripe Dashboard](https://dashboard.stripe.com/test/apikeys) (test secret key `sk_test_...`)
  - [Google AI Studio](https://aistudio.google.com/app/apikey) (Gemini API key)
  - [imgBB API](https://api.imgbb.com/) (image upload key)

### 1. Clone and Install

```bash
git clone https://github.com/mdasifsardar/Krishi-Haat.git
cd Krishi-Haat

# Install server dependencies
cd server
npm install

# Install client dependencies
cd ../client
npm install
```

### 2. Environment Variables

Create `server/.env`:

```env
# Server port & allowed client origin (CORS)
PORT=5000
CLIENT_ORIGIN=http://localhost:3000

# MongoDB connection (both client & server must point to the same cluster)
DB_URL=mongodb+srv://username:password@cluster.mongodb.net/?retryWrites=true&w=majority

# Must match client BETTER_AUTH_SECRET so Express can read the same sessions
BETTER_AUTH_SECRET=your-long-random-secret-at-least-32-characters

# Stripe test secret key
STRIPE_SECRET_KEY=sk_test_your_stripe_secret_key

# Google Gemini AI settings
GEMINI_API_KEY=your_gemini_api_key
GEMINI_AI_MODEL=gemini-3.5-flash-lite
```

Create `client/.env` (or `client/.env.local`):

```env
# Better Auth (secret must match server/.env)
BETTER_AUTH_SECRET=your-long-random-secret-at-least-32-characters
BETTER_AUTH_URL=http://localhost:3000

# MongoDB (used by Better Auth on the Next.js server)
DB_URL=mongodb+srv://username:password@cluster.mongodb.net/?retryWrites=true&w=majority

# Express API base URL (include /api/v1)
NEXT_PUBLIC_API_URL=http://localhost:5000/api/v1

# imgBB image upload key (used in browser for profile & crop photos)
NEXT_PUBLIC_IMGBB_API_KEY=your_imgbb_api_key
```

> **Security tip:** `.env` files are gitignored. Never commit real API keys to GitHub.

### 3. Seed Demo Data (Recommended)

```bash
cd client
npm run seed
```

Creates the three demo accounts (`admin@krishihaat.com`, `operator@krishihaat.com`, `buyer@krishihaat.com`), sample crops, and 6 open harvest batches. Safe to re-run.

### 4. Run Both Servers

Open **two terminals**:

```bash
# Terminal 1 — Express API (auto-reloads with nodemon)
cd server
npm run dev
# Runs on http://localhost:5000  (API base: http://localhost:5000/api/v1)
```

```bash
# Terminal 2 — Next.js Client
cd client
npm run dev
# Runs on http://localhost:3000
```

Open **http://localhost:3000** and log in with any demo account above.

### 5. Available Scripts

| Location | Script | Purpose |
| --- | --- | --- |
| `client/` | `npm run dev` | Start Next.js dev server |
| `client/` | `npm run build` | Build optimized production Next.js app |
| `client/` | `npm run start` | Start production Next.js server |
| `client/` | `npm run lint` | Run ESLint across the client |
| `client/` | `npm run seed` | Seed demo accounts, crops, and batches |
| `server/` | `npm run dev` | Start Express with `nodemon` |
| `server/` | `npm start` | Start Express with `node` |

---

## 💳 Stripe Test Mode

While in test mode (`sk_test_...`), use Stripe's official test card details on the Stripe Checkout page:

| Field | Value |
| --- | --- |
| **Card number** | `4242 4242 4242 4242` |
| **Expiry date** | Any future date (e.g., `12/34`) |
| **CVC** | Any 3 digits (e.g., `123`) |
| **Name / Country** | Any name / Bangladesh (`BD`) |

- Clicking **Back** on Stripe Checkout redirects to `/payment/cancel` (no money charged, order stays unpaid).
- Completing payment redirects to `/success?session_id=...` where the payment is verified with Stripe and marked **Paid**.

---

## 📡 API Reference

All Express endpoints are prefixed with `/api/v1`. Protected routes require the Better Auth session cookie.

| Method | Endpoint | Access | Purpose |
| --- | --- | --- | --- |
| `GET` | `/batches` | Public | Search, filter, sort, and paginate open harvest batches |
| `GET` | `/batches/:batchId` | Public | Single batch details |
| `GET` | `/batches/crops` | Authenticated | Active crops for the operator batch form |
| `GET` | `/batches/mine` | Operator | Own harvest batches |
| `POST` | `/batches` | Operator (verified) | Create a harvest batch |
| `PATCH` | `/batches/:batchId` | Operator | Edit own batch details or update its status |
| `DELETE` | `/batches/:batchId` | Operator | Delete own batch |
| `POST` | `/orders` | Buyer | Place a pre-order (atomic stock reservation) |
| `GET` | `/orders/my` | Buyer | List own orders |
| `PATCH` | `/orders/:orderId/cancel` | Buyer | Cancel own unpaid order (restores stock) |
| `GET` | `/orders/batch/:batchId` | Operator | Orders for own batch |
| `PATCH` | `/orders/:orderId/status` | Operator | Confirm, dispatch, deliver, or cancel an order |
| `POST` | `/payments/checkout-session` | Buyer | Create a Stripe Checkout session in BDT |
| `POST` | `/payments/confirm` | Buyer | Verify a Stripe Checkout session and mark payment Paid |
| `GET` | `/payments/my` | Buyer | Own payment records |
| `GET` | `/payments` | Admin | All payment records |
| `POST` | `/ai/chat` | Public (rate-limited) | Chat with Gemini AI grounded in live batches |
| `GET` | `/ai/history/:chatId` | Public | Load saved messages for a chat ID |
| `DELETE` | `/ai/history/:chatId` | Public | Clear saved messages for a chat ID |
| `GET` | `/dashboard/user/overview` | Buyer | Buyer overview statistics |
| `GET` | `/dashboard/operator/overview` | Operator | Operator statistics + total revenue |
| `GET` | `/dashboard/admin/overview` | Admin | Admin statistics + revenue-by-category chart |
| `GET` | `/users` | Admin | List all users (filter by role) |
| `PATCH` | `/users/:userId/verification` | Admin | Verify or unverify an operator |
| `PATCH` | `/users/profile` | Authenticated | Update own profile fields |
| `GET` | `/admin/crops` | Admin | List all crops |
| `POST` | `/admin/crops` | Admin | Create a crop |
| `PATCH` | `/admin/crops/:cropId` | Admin | Edit a crop |
| `PATCH` | `/admin/crops/:cropId/status` | Admin | Activate or deactivate a crop |
| `DELETE` | `/admin/crops/:cropId` | Admin | Delete a crop |
| `GET` | `/admin/batches` | Admin | List all batches |
| `GET` | `/admin/transactions` | Admin | Admin transactions view |

---

## 📐 Business Rules

### Order Lifecycle

```text
Placed by buyer ──► Pending ──► Confirmed ──► Dispatched ──► Delivered
                     │              │
                     │              └── (Operator cancel allowed)
                     ▼
                 Cancelled  (stock restored automatically)
```

### Core Rules
- Only **admin-verified** operators can create harvest batches.
- Operators can only manage their **own** batches and batch orders.
- Public marketplace only lists **open** harvest batches.
- Harvest dates cannot be in the past; pre-orders close once the harvest date has passed.
- Order quantities must be **whole numbers** `>= minOrderKg` and within available stock; stock is reserved **atomically**.
- Cancelling an unpaid order restores reserved stock **exactly once**.
- Batches that already have orders **cannot be edited or deleted**.
- Paid orders cancelled by an operator move to **Refund Pending** — buyers cannot cancel paid orders themselves.
- Price shown to Stripe is always recalculated from the database order amount, never from browser input.

---

## 🚀 Deployment

### Client — Vercel
1. Import the GitHub repo and set the **Root Directory** to `client`.
2. Set environment variables:
   - `BETTER_AUTH_SECRET` (same value as server)
   - `BETTER_AUTH_URL` → `https://your-client.vercel.app`
   - `DB_URL` → your MongoDB Atlas connection string
   - `NEXT_PUBLIC_API_URL` → `https://your-server.onrender.com/api/v1`
   - `NEXT_PUBLIC_IMGBB_API_KEY` → your imgBB key

### Server — Render / Railway
1. Set **Root Directory** to `server` and start command to `npm start`.
2. Set environment variables:
   - `PORT` → `5000` (or host-provided port)
   - `CLIENT_ORIGIN` → `https://your-client.vercel.app`
   - `DB_URL` → same MongoDB Atlas connection string
   - `BETTER_AUTH_SECRET` → same secret as client
   - `STRIPE_SECRET_KEY` → `sk_test_...` (or `sk_live_...`)
   - `GEMINI_API_KEY` → your Gemini key
   - `GEMINI_AI_MODEL` → `gemini-3.5-flash-lite`

> After deploying, update the **Live Links** table at the top of this README.

---

## 🧰 Troubleshooting

| Problem | Solution |
| --- | --- |
| **Profile photo upload says "imgbb blocked the current API key"** | Your `NEXT_PUBLIC_IMGBB_API_KEY` is invalid or blocked by imgBB (error 103). Get a fresh key at `https://api.imgbb.com/` and update `client/.env`. |
| **`.env` changes don't take effect** | Always **restart `npm run dev`** in both `client/` and `server/` after editing `.env` — especially `NEXT_PUBLIC_*` variables. |
| **Logged in on client but Express returns 401 Unauthorized** | Ensure `BETTER_AUTH_SECRET` and `DB_URL` are identical in `client/.env` and `server/.env`, and cookies are allowed for `localhost`. |
| **AI chat says model is not available (404)** | Set `GEMINI_AI_MODEL=gemini-3.5-flash-lite` in `server/.env` and restart the server. |
| **No batches or demo users showing** | Run `npm run seed` from inside `client/`. |

---

## 👤 Author & License

**Md Asif Sardar** — GitHub: [@mdasifsardar](https://github.com/mdasifsardar)

Built as an academic full-stack project (Assignment-10). Feel free to explore, learn from, and build upon the code.
