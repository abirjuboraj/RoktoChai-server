# RoktoChai-server

Express + TypeScript backend for RoktoChai. It exposes `/api/v1` for the Next.js
client, verifies the client's Better Auth JWTs against its JWKS endpoint with
`jose`, stores data in MongoDB with the native driver, and handles Stripe
Checkout for community funding.

- **Live API:** _add the deployed backend URL here before submission_ (Vercel
  serverless via `api/index.ts`)
- **Server repository:** https://github.com/abirjuboraj/RoktoChai-server
- **Client repository:** https://github.com/abirjuboraj/RoktoChai

## Getting started

```bash
npm install
cp .env.example .env   # fill in the values below
npm run dev            # http://localhost:5000
```

Environment variables:

| Variable | Purpose |
| --- | --- |
| `PORT` | Server port (default `5000`) |
| `NODE_ENV` | `development` / `production` |
| `CLIENT_ORIGIN` | Comma-separated frontend origins; the first is the JWKS base and Stripe return-URL base |
| `MONGODB_URI`, `DB_NAME` | MongoDB connection and database |
| `STRIPE_SECRET_KEY` | Stripe secret key (test mode key for local development) |

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | `nodemon` + `tsx` development server |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run build` | Compile TypeScript into `dist/` |
| `npm run start` | Build then run `dist/server.js` |
| `npm run migrate:status` | One-off donation-status migration script |
| `npm run test:chat` | Check the trained basic-question knowledge base |

## API overview

Base path: `/api/v1`. Responses use `{ success, message?, data? }`; errors use
`{ success: false, statusCode, message, errors, stack? (dev only) }`.

| Area | Endpoints |
| --- | --- |
| Health | `GET /`, `GET /api/v1/health` |
| Donation requests | `/api/v1/donation-requests` — public list, mine, all, donated, details, create, edit, delete, donate, status |
| Users | `/api/v1/users` — public donor search, `/me`, admin user list/role/status |
| Stats | `GET /api/v1/stats` — total donors, funding, requests |
| Chat | `POST /api/v1/chat` — RoktoChai assistant (curated basic-question answers + Gemini) |
| Funding | `GET /`, `POST /create-checkout-session`, `GET /verify-session`, `GET /checkout-status` under `/api/v1/fundings` |

Private routes require `Authorization: Bearer <JWT>`. Roles and status are read
from the verified token; `verifyActive` is used only on donation-request
creation — any signed-in user may give funds.

See `../RoktoChai/docs/api/backend-endpoints.md` for the full contract.

## Funding with Stripe

- Dedicated `fundings` collection: `userId`, `userName`, `userEmail`, `amount`
  (BDT), `currency` (`bdt`), `stripeSessionId` (unique sparse index),
  `transactionId`, `paymentStatus`, `paidAt`, timestamps.
- `POST /create-checkout-session` validates the amount (whole BDT, 10–1,000,000),
  builds a hosted Checkout Session (`unit_amount = ৳ × 100` paisa), and returns
  `{ url, sessionId }`. Success/cancel URLs come from `CLIENT_ORIGIN` and both
  carry `{CHECKOUT_SESSION_ID}`.
- `GET /verify-session` retrieves the session from Stripe, checks payment status
  and JWT ownership, verifies the amount, and inserts one funding document.
  Repeat calls are idempotent by `stripeSessionId`.
- `GET /checkout-status` is a lightweight guard for the client's success/cancel
  pages so those URLs can't be opened without a real, owned Checkout Session.

MongoDB aggregation is used for totals (`fundings.totalFunding`,
`stats.getDashboardStats`). Stripe webhooks are not implemented; verification
happens on the success page.

## npm packages

Runtime dependencies:

| Package | Version |
| --- | --- |
| `express` | ^4.22.3 |
| `mongodb` | ^6.22.0 |
| `stripe` | ^23.4.0 |
| `jose` | ^6.2.18 |
| `cors` | ^2.8.5 |
| `dotenv` | ^16.4.7 |

Development dependencies: `typescript` ^5, `tsx` ^4.19.2, `nodemon` ^3.1.9,
`@types/express` ^4.17.21, `@types/cors` ^2.8.17, `@types/node` ^20.

## Deployment

Vercel serverless: `api/index.ts` exports the Express app and `vercel.json`
rewrites all paths to it. Set every environment variable in the Vercel project,
including `STRIPE_SECRET_KEY` and the production `CLIENT_ORIGIN`.
