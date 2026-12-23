# RoktoChai-server

Express + TypeScript backend for RoktoChai. It exposes `/api/v1` for the Next.js
client, verifies the client's Better Auth JWTs against its JWKS endpoint with
`jose`, and stores data in MongoDB with the native driver.

- **Live API:** _add the deployed backend URL here before submission_ (Vercel
  serverless via `api/index.ts`)
- **Server repository:** https://github.com/abirjuboraj/RoktoChai-server
- **Client repository:** https://github.com/abirjuboraj/RoktoChai

## Features

- **JWT authentication:** Verifies Better Auth tokens against the frontend's
  `/api/auth/jwks` endpoint; roles and account status come from the verified
  token, and blocked users cannot create donation requests.
- **Donation requests:** Creation with full field validation (recipient,
  hospital, address, blood group, date, time, message), with requester identity
  taken from the JWT and status always forced to `pending`. Supports read-own,
  read-all, details, edit, delete, donor confirmation, and status transitions.
- **Role-based permissions:** All signed-in users can create requests and read
  their own; donors and admins can edit/delete requests and confirm donations
  (a requester cannot donate to their own request); volunteers can view any
  request's details and only move `inProgress` requests to `done` or
  `cancelled`; admins can manage all users' requests and statuses.
- **Discovery:** Public pending-requests list and public active donor search
  with blood-group, district and upazila filters.
- **Users & profiles:** Current-user profile read/update (email, role and
  status are never accepted from the client), plus admin user listing and
  role/status management with self-change protection.
- **Dashboard stats:** Aggregated totals, status counts, and daily/weekly/monthly
  request charts for the dashboard home.
- **AI assistant:** Curated basic-question knowledge base with a Gemini-backed
  fallback for the site's chatbot.
- **Consistent API contract:** `{ success, message?, data? }` responses, async
  error handling, and structured JSON error payloads.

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
| `CLIENT_ORIGIN` | Comma-separated frontend origins; the first is the JWKS base |
| `MONGODB_URI`, `DB_NAME` | MongoDB connection and database |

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
| Stats | `GET /api/v1/stats`, `GET /api/v1/overview` — dashboard totals, status counts, and charts |
| Chat | `POST /api/v1/chat` — RoktoChai assistant (curated basic-question answers + Gemini) |

Private routes require `Authorization: Bearer <JWT>`. Roles and status are read
from the verified token; `verifyActive` is used on donation-request creation
and status/donation updates.

See `../RoktoChai/docs/api/backend-endpoints.md` for the full contract.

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
including `MONGODB_URI`, `DB_NAME`, and the production `CLIENT_ORIGIN`.
