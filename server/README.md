# Expense Tracker API

Express + MongoDB (Mongoose) REST API backing the Expense Tracker MERN app.
Sits alongside — and independently of — the MCP server in `../src`; they
share no code, just the same product concept.

## Setup

```bash
cp .env.example .env   # edit JWT_SECRET at minimum
npm install
npm run dev            # tsx watch src/server.ts, http://localhost:5000
```

If `MONGO_URI` is left blank in `.env`, the server automatically starts an
in-memory MongoDB (via `mongodb-memory-server`) for local development — no
database install required. Data does **not** persist across restarts in
that mode. Set `MONGO_URI` to a real connection string (local `mongod` or
Atlas) for persistent data; it's required when `NODE_ENV=production`.

## Scripts

- `npm run dev` — run with hot reload
- `npm run build` — compile TypeScript to `dist/`
- `npm start` — run the compiled build

## Auth

JWT bearer tokens. `POST /api/auth/register` and `POST /api/auth/login`
return `{ token, user }`; send `Authorization: Bearer <token>` on every
other request. `GET /api/auth/me` returns the current user.

## API surface

All routes below (except `/api/auth/*` and `/api/meta/*`) require auth and
are scoped to the authenticated user.

| Resource | Routes |
|---|---|
| Expenses | `POST/GET /api/expenses`, `PATCH/DELETE /api/expenses/:id` (search via query params: `keyword`, `category`, `account`, `tag`, `dateFrom`, `dateTo`, `minAmount`, `maxAmount`, `page`, `limit`) |
| Income | `POST/GET /api/income`, `DELETE /api/income/:id` |
| Budgets | `GET/POST /api/budgets`, `GET /api/budgets/alerts` |
| Recurring | `POST/GET /api/recurring`, `DELETE /api/recurring/:id`, `POST /api/recurring/process` |
| Summary | `GET /api/summary/{balance,monthly,category,spending-trend,highest-category,savings-prediction,calculate-savings,trend}` |
| Meta | `GET /api/meta/{categories,accounts}` |

## Architecture

`routes/` → `controllers/` (validate with Zod, call service, shape response)
→ `services/` (business logic + Mongo queries) → `models/` (Mongoose
schemas). Month arithmetic lives in `utils/month.ts` and is done in UTC
throughout to avoid timezone drift.
