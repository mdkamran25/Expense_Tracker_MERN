# Expense Tracker — Web App

React + TypeScript + Tailwind CSS v4 + Framer Motion + Recharts frontend
for the Expense Tracker MERN app. Talks to the API in `../server`.

## Setup

```bash
npm install
npm run dev   # http://localhost:5173 (or next free port)
```

The dev server proxies `/api/*` to `http://localhost:5000` (see
`vite.config.ts`), so make sure `../server` is running (`npm run dev`
there) before using the app. For a non-proxied setup (e.g. pointing at a
deployed API), set `VITE_API_URL` in a `.env` file (see `.env.example`).

## Scripts

- `npm run dev` — Vite dev server with HMR
- `npm run build` — type-check (`tsc -b`) and production build to `dist/`
- `npm run preview` — preview the production build locally

## Structure

- `src/api/` — one file per resource, thin wrappers over the shared axios
  instance in `src/lib/api.ts` (attaches the JWT, redirects to `/login` on
  401)
- `src/context/` — `AuthContext` (session), `ThemeContext` (light/dark,
  persisted to `localStorage`), `ToastContext` (notifications)
- `src/components/ui/` — design-system primitives (Button, Card, Input,
  Select, Modal, Badge, StatCard, …)
- `src/components/layout/` — `AppShell`, desktop `Sidebar`, mobile bottom
  `MobileNav`, `Topbar`
- `src/components/charts/` — Recharts wrappers themed with the fixed
  categorical palette in `src/lib/chartColors.ts` (same hues as the MCP
  server's chart tools — each category keeps one color everywhere)
- `src/pages/` — one page per route (Dashboard, Expenses, Income, Budgets,
  Recurring, Login, Register)

## Design notes

- Category colors are pinned per-category (not assigned by sort order), so
  a category's color never changes month to month.
- The category donut chart uses a `@container` query (not a viewport
  breakpoint) to decide when to lay the legend out beside vs. below the
  chart — it responds to the *card's* width, which can be much narrower
  than the viewport in a multi-column dashboard grid.
- Dark mode is a manual toggle (persisted), not just `prefers-color-scheme`.
