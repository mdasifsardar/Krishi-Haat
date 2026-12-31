# KrishiHaat Client

Next.js App Router frontend using JavaScript, shadcn UI components, Framer Motion, and Better Auth.

---

## 📦 Installation

1. **Install dependencies:**

   ```bash
   npm install
   ```

2. **Environment variables:** Create `client/.env` (or `client/.env.local`) and fill in the required values:

   ```env
   # Better Auth server configuration.
   BETTER_AUTH_SECRET=your-long-random-secret-at-least-32-characters

   # Public client URL — used for Better Auth redirects and JWT issuer/audience.
   # The server reads Better Auth's public JWKS keys from the shared MongoDB database.
   BETTER_AUTH_URL=http://localhost:3000

   # MongoDB connection string — must point to the same cluster as server/.env.
   DB_URL=mongodb+srv://username:password@cluster.mongodb.net/?retryWrites=true&w=majority

   # Express API base URL (include /api/v1). Used by all server actions.
   NEXT_PUBLIC_API_URL=http://localhost:5000/api/v1

   # imgBB API key for profile & crop image uploads (browser-based).
   # Get a free key at https://api.imgbb.com/ and replace the value below.
   NEXT_PUBLIC_IMGBB_API_KEY=your-imgbb-api-key
   ```

   > **Important:** Run `npm run dev` after changing any `NEXT_PUBLIC_*` variable — Next.js bakes these in at startup.

3. **Seed demo data (optional but recommended):**

   ```bash
   cd client
   npm run seed
   ```

   This creates three demo accounts plus sample crops and six open harvest batches. Safe to run multiple times.

4. **Start the development server:**

   ```bash
   npm run dev
   ```

   Opens at `http://localhost:3000`. The Express API should already be running on `http://localhost:5000` (see server setup below).

---

## 🏗️ Project Structure

```
src/
├── app/                                    # Next.js 16 App Router pages & route handlers
│   ├── api/                                # Better Auth route handler (session, token, JWKS)
│   ├── ai-assistant/                       # AI Assistant page & skeleton
│   ├── batches/                            # Public harvest marketplace & detail pages
│   ├── dashboard/                          # Role-specific dashboard pages (admin/operator/user)
│   ├── payment/                            # success / cancel / fail pages
│   └── success/                            # Stripe payment confirmation page
├── components/
│   ├── ai/                                 # AI Assistant chat interface
│   ├── auth/                               # Login & registration forms
│   ├── dashboard/                          # Admin / operator / buyer & profile UI
│   ├── shared/                             # Navbar, footer, user menu, skeletons
│   └── ui/                                 # Reusable shadcn UI components
└── lib/
    ├── auth.js                             # Better Auth server config
    ├── auth-client.js                      # Browser-side Better Auth client
    ├── api.js                              # Shared fetch helper (apiRequest)
    └── actions/                            # Client actions → Express API
        ├── admin.js
        ├── ai.js
        ├── batch.js
        ├── order.js
        ├── payment.js
        └── upload.js                       # imgBB image upload helper
```

### Route Page Quick Reference

| Path                              | Purpose                          |
| ----------------------------------- | -------------------------------- |
| `/`                                 | Home / featured harvest batches  |
| `/batches`                          | Search / filter / sort open batches |
| `/batches/[id]`                     | Single batch detail + pre-order  |
| `/ai-assistant`                       | AI chatbot (Gemini grounded)     |
| `/dashboard/profile`                  | Update name, photo, contact info  |
| `/dashboard/user/orders`              | My orders with status badges     |
| `/dashboard/user/payments`            | Payment history (Paid / Pending) |
| `/dashboard/user/checkout/[orderId]`  | Pre-order checkout review        |
| `/dashboard/admin/users`              | List & verify operators (admin)  |
| `/dashboard/admin/transactions`       | Revenue cards & status filters   |
| `/dashboard/admin/crops`              | Crop catalog with imgBB uploads  |
| `/login` / `/register`                | Auth forms                       |

---

## 🔐 Authentication & Roles

Better Auth handles sign-in, sign-out, and role-based protection.

- **Roles:** `user` (buyer) or `operator` (farmer group). Admins are created directly in MongoDB.
- **Session:** Cookie-based for the Next.js app; `authClient.useSession()` reads the session, and Better Auth's JWT plugin issues a Bearer token from `/api/auth/token` for Express API requests. Express verifies that token against the public JWKS keys stored in MongoDB.
- **Protected routes:** Dashboard pages check `session.user.role` and redirect unauthenticated users to `/login`.
- **Demo accounts** (run `npm run seed`):
  - `admin@krishihaat.com` / `Admin@123` — full admin access
  - `operator@krishihaat.com` / `Operator@123` — operator role, owns demo batches
  - `buyer@krishihaat.com` / `Buyer@123` — buyer role, can place pre-orders

---

## 📡 Client API Calls (`src/lib/actions/`)

Each file in `src/lib/actions/` wraps an Express endpoint. Example pattern:

```js
import { apiRequest } from "@/lib/api";

export const myFunction = async (payload) => {
  return apiRequest("/some/endpoint", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
    errorMessage: "Could not complete the action.",
  });
};
```

### Available action files

| File                | Purpose                                      |
| ------------------- | -------------------------------------------- |
| `admin.js`          | Admin: list users, verify operator           |
| `ai.js`             | AI Assistant: send chat message, load history, clear chat |
| `batch.js`          | Batches: get public list, get my batches, create/edit |
| `order.js`          | Orders: place pre-order, cancel, status update |
| `payment.js`        | Payments: create Stripe session, confirm, load my payments |
| `upload.js`         | imgBB: upload image file, get hosted URL     |

See each file's JSDoc for exact request shapes.

---

## 🛠️ Scripts

| Script            | Description                              |
| ----------------- | ---------------------------------------- |
| `npm run dev`     | Start Next.js dev server (http://localhost:3000) |
| `npm run build`   | Build production Next.js app             |
| `npm run start`   | Start production Next.js server          |
| `npm run lint`    | Run ESLint across the client             |
| `npm run seed`    | Seed demo users, crops, and batches      |

---

## 🌐 API Reference (Express `/api/v1`)

All client actions call Express endpoints prefixed with `/api/v1`. Protected routes require an `Authorization: Bearer <token>` header; `src/lib/api.js` obtains the JWT from Better Auth for the current session.

| Method | Endpoint                     | Access          | Purpose                              |
| ------ | ---------------------------- | --------------- | ------------------------------------ |
| `GET`  | `/batches`                   | Public          | Search/filter/sort open batches      |
| `GET`  | `/batches/crops`             | Authenticated   | Active crops for operator form       |
| `GET`  | `/batches/mine`              | Operator        | Own harvest batches                  |
| `POST` | `/batches`                   | Operator (verified) | Create a harvest batch             |
| `PATCH` | `/batches/:batchId`         | Operator        | Edit own batch or update status      |
| `DELETE` | `/batches/:batchId`        | Operator        | Delete own batch (no active orders)  |
| `POST` | `/orders`                    | Buyer           | Place a pre-order (atomic stock reserve) |
| `GET`  | `/orders/my`                 | Buyer           | List own orders                      |
| `PATCH` | `/orders/:orderId/cancel`   | Buyer           | Cancel own unpaid order (restores stock) |
| `POST` | `/payments/checkout-session` | Buyer           | Create Stripe Checkout session in BDT  |
| `POST` | `/payments/confirm`          | Buyer           | Verify Stripe session, mark Paid     |
| `GET`  | `/payments/my`               | Buyer           | Own payment records                  |
| `GET`  | `/dashboard/user/overview`   | Buyer           | Overview stats (totalOrders, totalSpent) |
| `GET`  | `/dashboard/operator/overview` | Operator       | Overview + total revenue             |
| `GET`  | `/dashboard/admin/overview`  | Admin           | Overview + revenue-by-category chart |
| `GET`  | `/users`                     | Admin           | List users (filter by role)          |
| `PATCH` | `/users/:userId/verification` | Admin           | Verify / unverify operator           |
| `PATCH` | `/users/profile`             | Authenticated   | Update own profile (name, image, phone, district, address) |
| `POST` | `/ai/chat`                   | Public (rate-limited) | Chat with Gemini grounded in live batches |
| `GET`  | `/ai/history/:chatId`        | Public          | Load saved messages for a chat ID    |
| `DELETE` | `/ai/history/:chatId`       | Public          | Clear saved messages for a chat ID   |

---

## 💳 Stripe (BDT Payments) — Client Side

- **Currency:** Bangladeshi Taka (`bdt`), amount multiplied by 100 to get poisha (`Math.round(amount * 100)`).
- **Flow:** Buyer clicks **Pay Now** → `/api/v1/payments/checkout-session` → Stripe Checkout opens → buyer completes payment → redirected to `/success?session_id=...`.
- **Cancel:** Stripe Back → `/payment/cancel` (order stays unpaid, stock restored).
- **Fail:** Stripe error → `/payment/fail` (shows error message; usually refunded automatically by bank).

---

## 🤖 AI Assistant (`/ai-assistant`)

- Powered by **Google Gemini** via the Express backend — the API key stays server-side.
- Reads live open harvest batches from MongoDB before answering (never invents prices).
- **3 modes:** Pre-order guide, Crop & harvest advice, Storage & recipes.
- **Bangla support:** Reply in Bangla if the user writes in Bangla.
- **Chat memory:** Last 8 messages kept in memory; full history persisted in MongoDB (`ai_messages` collection).
- **Clickable batch cards:** Mentions of real batches link straight to `/batches/[id]`.

---

## 📦 Image Uploads (imgBB)

- Profile photos and crop images are uploaded directly from the browser to `https://api.imgbb.com/1/upload` using `NEXT_PUBLIC_IMGBB_API_KEY`.
- The uploaded **hosted URL** (e.g. `https://i.ibb.co/xxxxx/image.jpg`) is stored in the user/crop profile — no base64 strings in MongoDB.
- Validation: image type only, max **5 MB** size.
- Same helper is used in `src/components/dashboard/admin/crops.jsx` and `src/components/dashboard/profile-page.jsx`.

---

## 🛠️ Troubleshooting

| Issue                                    | Fix                                                                 |
| ---------------------------------------- | ------------------------------------------------------------------- |
| "NEXT_PUBLIC_* variables not recognized" | Restart `npm run dev` after editing `client/.env`                    |
| 401 Unauthorized on dashboard pages      | Ensure both apps use the same `DB_URL` and restart both apps after env changes |
| AI chat says "model not available"       | In `server/.env`, set `GEMINI_AI_MODEL=gemini-3.5-flash-lite` and restart server |
| Photo upload fails with "forbidden"      | Get a fresh imgBB API key at https://api.imgbb.com/ and update `client/.env` |
| `npm run seed` seems to do nothing       | Make sure the Express API (`npm run dev` in `server/`) is running first |

---

## 📦 Deployment (Vercel)

1. Import this GitHub repo into a new Vercel project.
2. Set **Root Directory** to `client`.
3. Add environment variables in Vercel Dashboard:
   - `BETTER_AUTH_SECRET` — long random secret
   - `BETTER_AUTH_URL` → `https://your-client.vercel.app`
   - `DB_URL` → your MongoDB Atlas connection string
   - `NEXT_PUBLIC_API_URL` → `https://your-server.onrender.com/api/v1`
   - `NEXT_PUBLIC_IMGBB_API_KEY` → your imgBB key
4. Deploy. Update the **Live Links** section of the root `README.md` with your deployed URLs.

---

Made with ❤️ by **Md Asif Sardar** — KrishiHaat Assignment-10.