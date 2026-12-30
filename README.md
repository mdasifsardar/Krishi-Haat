# KrishiHaat — Farm-to-Home Harvest Pre-order Platform

KrishiHaat connects buyers with verified Bangladeshi farm groups through transparent harvest pre-orders. Farm groups publish upcoming harvest batches with real quantity, price per kilogram, harvest date, minimum order, and delivery charge. Buyers reserve kilograms in advance, pay securely through Stripe Checkout (used in place of SSLCommerz), and track each order from confirmation to delivery.

## Live Links

> Replace these placeholders with the final deployed URLs before submission.

- **Client (Next.js):** `https://your-client-live-url.vercel.app`
- **Server (Express API):** `https://your-server-live-url.onrender.com`
- **API base:** `https://your-server-live-url.onrender.com/api/v1`

## Admin & Demo Credentials

Run `npm run seed` inside `client/` to create these accounts (idempotent):

| Role | Email | Password |
| --- | --- | --- |
| Admin | `admin@krishihaat.com` | `Admin@123` |
| Operator (verified) | `operator@krishihaat.com` | `Operator@123` |
| Buyer | `buyer@krishihaat.com` | `Buyer@123` |

Demo operator owns six seeded open harvest batches across Rajshahi, Bogura, Dinajpur, Munshiganj, Sirajganj, and Jashore.

## Features

### Public
- Responsive navbar and footer across all pages
- Home page with hero, highlights, live featured harvest batches, **How KrishiHaat Works**, benefits section, and CTA
- About page explaining the platform, roles, and workflow
- All harvest batches page with server-side search, category filter, district filter, sorting (newest, price, harvest date), and pagination
- Harvest batch detail page with stock, price, harvest date, delivery charge, and pre-order dialog
- Custom 404 page, loading skeletons, empty states, and Sonner toast feedback

### Authentication & Authorization
- Email/password authentication with Better Auth
- Role selection during registration: Buyer (`user`) or Farmer Group (`operator`)
- Server-side validation: password minimum 6 characters with uppercase and lowercase letters; operator requires a farm/group name
- Protected role fields: users cannot self-assign admin or mark themselves verified
- Cookie-based sessions verified by Express middleware with role guards (`verifyUser`, `verifyOperator`, `verifyAdmin`)

### Buyer Dashboard
- Overview stats: total orders, active orders, total kg, total spent
- My Orders with status badges, payment actions, and unpaid order cancellation (stock restored)
- Pre-order checkout review and Stripe Checkout redirect
- Payment history with status and transaction reference
- Profile update (name, photo URL, phone, district, address)

### Operator Dashboard
- Overview stats: **total revenue**, total/open batches, total kg sold/listed, status breakdown
- Verification notice until approved by an admin
- Add harvest batch from active admin-managed crops
- My Batches: edit/delete open batches, dispatch/deliver/cancel batches
- Batch Orders: confirm pending, dispatch confirmed, mark delivered, cancel (stock restored; paid orders become Refund Pending)

### Admin Dashboard
- Overview statistics and revenue-by-category chart aggregated with MongoDB pipelines
- User management with role filter and operator verification/unverification
- Crop CRUD with active/inactive status
- All batches overview
- Transactions list with revenue totals and status filters

### Payments (Stripe)
- Stripe Checkout in BDT with server-side amount validation
- Payment and order records updated through the Express payment module
- Stripe webhook (`/api/v1/payments/webhook`) with signature verification for `checkout.session.completed`, `checkout.session.expired`, and async payment events
- Success page (`/success` and `/payment/success`), cancelled page (`/payment/cancel`), and failed page (`/payment/fail`)
- Pending checkout sessions are expired before a new attempt is created for the same order
- Paid order cancellation/batch cancellation marks payment as **Refund Pending**

## Tech Stack

- **Frontend:** Next.js 16 (App Router), React 19, Tailwind CSS v4, shadcn UI components, Framer Motion, Lenis, Sonner, lucide-react, Better Auth client
- **Backend:** Node.js, Express 4, MongoDB (native `mongodb` driver), Better Auth cookie session verification, Stripe Node SDK, dotenv, cors
- **Auth:** Better Auth with MongoDB adapter
- **Database:** MongoDB Atlas / local MongoDB (`krishi-haat` database)
- **Payments:** Stripe Checkout (test mode supported)

## Project Structure

```text
Krishi-Haat/
├── client/
│   ├── scripts/seed.mjs            # Demo account, crop, and batch seed script
│   ├── src/app/                    # Next.js App Router pages and API routes
│   ├── src/components/             # Auth, dashboard, marketplace, shared, UI components
│   ├── src/lib/                    # Better Auth config, API helper, server actions
│   └── .env.example
├── server/
│   ├── src/app.js                  # Express app, CORS, Stripe raw webhook route
│   ├── src/config/db.js            # MongoDB connection
│   ├── src/middleware/             # Cookie session auth and role guards
│   ├── src/modules/                # admin, batch, dashboard, order, payment, user
│   └── .env.example
└── README.md
```

Each server feature follows the modular pattern `model → route → controller → service`.

## Local Setup

### 1. Clone and install

```bash
git clone <repository-url>
cd Krishi-Haat

cd server && npm install
cd ../client && npm install
```

### 2. Environment variables

Copy the example files and fill in your values:

```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
```

**server/.env**

```env
PORT=5000
CLIENT_ORIGIN=http://localhost:3000
DB_URL=your-mongodb-connection-string
BETTER_AUTH_SECRET=your-long-random-secret
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
```

**client/.env** (or `.env.local`)

```env
BETTER_AUTH_SECRET=the-same-secret-as-server
BETTER_AUTH_URL=http://localhost:3000
DB_URL=your-mongodb-connection-string
NEXT_PUBLIC_API_URL=http://localhost:5000/api/v1
NEXT_PUBLIC_IMGBB_API_KEY=your-imgbb-key
```

### 3. Seed demo data

```bash
cd client
npm run seed
```

This creates the demo admin, operator, and buyer accounts plus crops and open harvest batches. The script is safe to run more than once.

### 4. Run the apps

```bash
# Terminal 1
cd server
npm run dev      # http://localhost:5000

# Terminal 2
cd client
npm run dev      # http://localhost:3000
```

### 5. Stripe webhook (local testing)

Install the Stripe CLI and forward events to the Express API:

```bash
stripe listen --forward-to localhost:5000/api/v1/payments/webhook
```

Copy the `whsec_...` signing secret printed by the CLI into `STRIPE_WEBHOOK_SECRET` in `server/.env`, then restart the server. Use Stripe test card `4242 4242 4242 4242` with any future expiry and CVC during checkout.

## API Overview (Express `/api/v1`)

| Method | Endpoint | Access | Purpose |
| --- | --- | --- | --- |
| GET | `/batches` | Public | Search/filter/sort/paginate open batches |
| GET | `/batches/:batchId` | Public | Batch details |
| GET | `/batches/crops` | Authenticated | Active crops for operator form |
| GET/POST/PATCH/DELETE | `/batches`, `/batches/:batchId` | Operator | Manage own batches |
| POST | `/orders` | Buyer | Place pre-order (atomic stock reservation) |
| GET | `/orders/my` | Buyer | Own orders |
| PATCH | `/orders/:orderId/cancel` | Buyer | Cancel own unpaid order |
| GET | `/orders/batch/:batchId` | Operator | Orders for own batch |
| PATCH | `/orders/:orderId/status` | Operator | Confirm/dispatch/deliver/cancel |
| GET | `/payments/my` | Buyer | Own payment records |
| GET | `/payments` | Admin | All payment records |
| POST | `/payments/checkout-session` | Buyer | Create Stripe Checkout session |
| POST | `/payments/confirm` | Buyer | Verify own Stripe session |
| POST | `/payments/webhook` | Stripe signature | Process Stripe webhook events |
| GET | `/dashboard/user/overview` | Buyer | Buyer stats |
| GET | `/dashboard/operator/overview` | Operator | Operator stats + total revenue |
| GET | `/dashboard/admin/overview` | Admin | Admin stats + revenue chart |
| GET | `/users` | Admin | List users |
| PATCH | `/users/:userId/verification` | Admin | Verify/unverify operator |
| PATCH | `/users/profile` | Authenticated | Update profile |
| `/admin/crops`, `/admin/batches`, `/admin/transactions` | Admin | Catalog and admin views |

## Business Rules Implemented

- Only admin-verified operators can create batches.
- Operators can only edit/delete/manage their own batches and batch orders.
- Public listings only show open batches.
- Batch create/edit rejects past harvest dates and non-whole kg values.
- Buyers cannot pre-order after the harvest date has passed.
- Order quantity must be a whole number, at least the batch minimum, and available stock is reserved atomically.
- Cancelling an order restores stock exactly once.
- Batches with existing orders cannot be edited or deleted; cancelling a batch cancels its active orders and marks paid ones **Refund Pending**.
- Order status transitions are strictly Pending → Confirmed → Dispatched → Delivered, with cancellation only from Pending/Confirmed.
- Paid orders cancelled by an operator move to **Refund Pending**; buyers cannot cancel paid orders themselves.
- `GET /users` is admin-only.

## Deployment Notes

- **Client (Vercel):** set `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL` (production client URL), `DB_URL`, `NEXT_PUBLIC_API_URL` (production API URL ending in `/api/v1`), and `NEXT_PUBLIC_IMGBB_API_KEY`.
- **Server (Render/Railway):** set `PORT`, `CLIENT_ORIGIN` (production client URL), `DB_URL`, `BETTER_AUTH_SECRET` (same as client), `STRIPE_SECRET_KEY`, and `STRIPE_WEBHOOK_SECRET`.
- Configure the Stripe webhook endpoint in the Stripe Dashboard as `https://<server-domain>/api/v1/payments/webhook` and subscribe to `checkout.session.completed`, `checkout.session.expired`, `checkout.session.async_payment_succeeded`, and `checkout.session.async_payment_failed`.
- Update the Live Links section of this README with the deployed URLs.

## Commit Summary

The repository follows a staged build: client work across 20+ commits and server work across 12+ commits, covering setup, layouts, auth, dashboards, marketplace, order rules, payments, and final fixes.
