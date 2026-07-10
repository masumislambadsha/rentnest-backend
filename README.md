# RentNest 🏠 — Rental Property Marketplace API

Backend API for a rental property marketplace. Landlords list properties, tenants browse & request rentals, payments are processed via **Stripe**, and admins moderate the platform.

Built for **Assignment 4 (B7A4)** — Programming Hero Next Level Web Development.

---

## Tech Stack

- **Node.js + Express** — REST API
- **TypeScript**
- **PostgreSQL + Prisma ORM**
- **JWT** — access & refresh tokens (httpOnly cookies)
- **Stripe** — payment processing
- **Zod** — request validation

---

## Roles

| Role | Description |
|------|-------------|
| `TENANT` | Browses properties, submits rental requests, pays rent, leaves reviews |
| `LANDLORD` | Lists properties, approves/rejects rental requests |
| `ADMIN` | Manages users, oversees listings & rentals, manages categories |

Users choose `TENANT` or `LANDLORD` at registration. `ADMIN` accounts are seeded, not self-registered.

---

## Getting Started

### 1. Clone & Install

```bash
git clone https://github.com/<your-username>/rentnest-backend.git
cd rentnest-backend
npm install
```

### 2. Environment Variables

Copy `.env.example` to `.env` and fill in the values:

```bash
cp .env.example .env
```

| Variable | Description |
|---|---|
| `DATABASE_URL` | Postgres connection string (Neon/Supabase/Railway all work) |
| `PORT` | Port to run the server on (default `5000`) |
| `APP_URL` | Base URL used for Stripe redirect URLs |
| `JWT_ACCESS_SECRET` / `JWT_REFRESH_SECRET` | Any long random strings |
| `STRIPE_SECRET_KEY` | From Stripe Dashboard → Developers → API keys (test mode) |
| `STRIPE_WEBHOOK_SECRET` | From `stripe listen` output (see below) or your webhook endpoint settings |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | Credentials for the seeded admin account |

### 3. Database Setup

```bash
npx prisma generate
npx prisma migrate dev --name init
npm run prisma:seed
```

The seed script creates:
- An **admin** user (`ADMIN_EMAIL` / `ADMIN_PASSWORD` from `.env`)
- A sample landlord: `landlord@rentnest.com` / `Landlord123!`
- A sample tenant: `tenant@rentnest.com` / `Tenant123!`
- 4 categories and 2 sample properties

### 4. Run the Server

```bash
npm run dev
```

Server runs at `http://localhost:5000`.

### 5. Stripe Webhook (local testing)

```bash
stripe listen --forward-to localhost:5000/api/payments/webhook
```

Copy the printed webhook signing secret into `STRIPE_WEBHOOK_SECRET` in `.env`.

> 💡 If you can't expose a public webhook URL for grading, use `POST /api/payments/confirm` with the Stripe `session_id` — it verifies payment status directly with Stripe as a fallback to the webhook.

---

## API Endpoints

All responses follow this shape:
```json
{ "success": true, "statusCode": 200, "message": "...", "data": {}, "meta": {} }
```
Errors:
```json
{ "success": false, "statusCode": 400, "message": "...", "errorDetails": {} }
```

### Auth
| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/api/auth/register` | Public | Register as TENANT or LANDLORD |
| POST | `/api/auth/login` | Public | Login, returns JWT (cookie + body) |
| POST | `/api/auth/refresh-token` | Public (needs refresh cookie) | Get new access token |
| GET | `/api/auth/me` | Authenticated | Get current user |

### Users
| Method | Endpoint | Access | Description |
|---|---|---|---|
| PUT | `/api/users/my-profile` | Authenticated | Update name/phone |

### Categories
| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/api/categories` | Public | List all categories |
| POST | `/api/categories` | Admin | Create category |
| PATCH | `/api/categories/:categoryId` | Admin | Update category |
| DELETE | `/api/categories/:categoryId` | Admin | Delete category |

### Properties (Public)
| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/api/properties` | Public | List properties (filters: `searchTerm`, `city`, `categoryId`, `minPrice`, `maxPrice`, `bedrooms`, `page`, `limit`, `sortBy`, `sortOrder`) |
| GET | `/api/properties/:propertyId` | Public | Property details + reviews |

### Landlord
| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/api/landlord/properties` | Landlord | Create listing |
| GET | `/api/landlord/properties` | Landlord | Get my listings |
| PUT | `/api/landlord/properties/:propertyId` | Landlord | Update listing |
| DELETE | `/api/landlord/properties/:propertyId` | Landlord | Delete listing |
| GET | `/api/landlord/requests` | Landlord | Rental requests on my properties |
| PATCH | `/api/landlord/requests/:rentalId` | Landlord | Approve/reject request (`{ "status": "APPROVED" }`) |

### Rentals (Tenant)
| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/api/rentals` | Tenant | Submit rental request |
| GET | `/api/rentals` | Tenant | My rental requests |
| GET | `/api/rentals/:rentalId` | Authenticated (owner/landlord/admin) | Rental request details |

### Payments (Stripe)
| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/api/payments/create` | Tenant | Create Stripe Checkout session for an `APPROVED` rental (`{ "rentalRequestId": "..." }`) |
| POST | `/api/payments/webhook` | Stripe only | Webhook — confirms payment, marks rental `ACTIVE` |
| POST | `/api/payments/confirm` | Tenant | Manual fallback — verify a session by `sessionId` |
| GET | `/api/payments` | Tenant | My payment history |
| GET | `/api/payments/:paymentId` | Authenticated (owner/admin) | Payment details |

### Reviews
| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/api/reviews` | Tenant | Review after `ACTIVE`/`COMPLETED` rental (`{ "rentalRequestId", "rating", "comment" }`) |

### Admin
| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/api/admin/users` | Admin | List all users |
| PATCH | `/api/admin/users/:userId` | Admin | Ban/unban (`{ "activeStatus": "BLOCKED" }`) |
| GET | `/api/admin/properties` | Admin | List all properties |
| GET | `/api/admin/rentals` | Admin | List all rental requests |

---

## Rental Request Lifecycle

```
PENDING → APPROVED → (payment via Stripe) → ACTIVE → COMPLETED
        → REJECTED
```

---

## Project Structure

```
src/
  app.ts               # Express app + route mounting
  server.ts            # Entry point
  config/              # Env config
  lib/                 # Prisma client, Stripe client
  middlewares/         # auth, error handler, notFound
  utils/               # catchAsync, sendResponse, jwt, AppError, validateRequest
  modules/
    auth/  user/  category/  property/  rental/  payment/  review/  admin/
      *.interface.ts   *.validation.ts   *.service.ts   *.controller.ts   *.route.ts
prisma/
  schema/              # Split Prisma schema files
  seed.ts
```

---

## Deployment (Vercel)

This repo includes `api/index.ts` + `vercel.json` for serverless deployment on Vercel.

1. Push to GitHub
2. Import the repo in Vercel
3. Add all `.env` variables in Vercel → Project Settings → Environment Variables
4. Set the **Stripe webhook endpoint** in your Stripe Dashboard to `https://your-app.vercel.app/api/payments/webhook` and copy the signing secret into `STRIPE_WEBHOOK_SECRET`
5. Run `npx prisma migrate deploy` against your production database before/after first deploy

(Render works too — just set the build command to `npm run build` and start command to `npm start`.)

---

## Admin Credentials (for grading)

```
Email    : (value of ADMIN_EMAIL in your .env)
Password : (value of ADMIN_PASSWORD in your .env)
```

Default from `.env.example`: `admin@rentnest.com` / `Admin123!` — **change this before submitting** and note the final values in your submission.
