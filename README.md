
<img width="1883" height="910" alt="image" src="https://github.com/user-attachments/assets/96cf9253-5f0c-4588-bc9d-29e11749c5f2" />

# Expense Tracker

A minimal personal expense tracker built with **React**, **TypeScript**, **Vite**, and **Chart.js**. All data is stored in the browser (localStorage); no backend required.

## Features

- **Dashboard**: Month selector, summary cards (income, expense, net balance), add transaction form, transactions table, and charts
- **Dark mode**: Toggle between light, dark, and system theme (persisted)
- **CSV**: Export all transactions as CSV; import from CSV
- **Filters & search**: Filter by category, search by note, sort by date or amount
- **Charts**: Doughnut (expense by category), line chart (daily net balance trend)
- **Validation**: Required amount and date; inline error messages

## Tech Stack

- **React 19** (functional components, hooks only)
- **TypeScript**
- **Vite 7**
- **Chart.js** + react-chartjs-2
- **CSS** (no UI library): CSS variables, CSS modules

---

## Architecture

### Project structure

```
src/
├── components/       # Reusable UI (forms, table, charts, filters, theme toggle)
├── context/          # React Context (ExpenseContext, ThemeContext)
├── pages/            # Dashboard (single page)
├── utils/            # Pure helpers (transactions CRUD, CSV export/import)
├── types.ts          # Shared TypeScript types
├── App.tsx
├── main.tsx
└── index.css         # Global CSS variables (light/dark)
```

- **Components** are presentational or connected to context via hooks. No prop drilling for global state.
- **Context** holds app-wide state and exposes it via providers and custom hooks.
- **Utils** are side-effectful only where needed (localStorage, file download); no React dependencies.
- **Pages** compose components and local UI state (filters, sort, month).

### Data flow

- **ExpenseContext** owns the single source of truth: `transactions[]`. All add/delete/update go through context and sync to localStorage via `utils/transactions`.
- **ThemeContext** owns `theme` (light | dark | system) and applies `data-theme` on `<html>`; theme is persisted in localStorage.
- **Dashboard** holds UI state: selected month, category filter, search query, sort. It passes these into `SummaryCards`, `TransactionsTable`, `ChartsSection`, and `TableFilters`.
- **Charts** and **summary cards** derive data from `getMonthlySummary(month)` so they stay in sync with the selected month.

---

## State management

- **Global state**: React Context API only (no Redux/Zustand).
  - **ExpenseContext**: `transactions`, `addTransaction`, `addTransactions`, `deleteTransaction`, `updateTransaction`, `getMonthlySummary(month)`.
  - **ThemeContext**: `theme`, `setTheme`, `resolvedTheme`.
- **Local state**: `useState` in Dashboard (month, filters, sort) and in forms (inputs, errors). No global state for filters so the URL stays simple and the component stays self-contained.
- **Derived state**: `useMemo` for filtered/sorted lists, chart data, and category lists to avoid unnecessary re-renders and recomputation.

---

## Data persistence

- **Where**: Browser **localStorage** only.
- **Key**: `expense_data` — one JSON array of transactions.
- **Theme**: `expense_tracker_theme` — `"light"` | `"dark"` | `"system"`.
- **How**: `utils/transactions.ts` provides `getTransactions()`, `saveTransactions()`, `addTransaction()`, `addTransactions()`, `deleteTransaction()`, `updateTransaction()`. Every mutation reads the current list, applies the change, and calls `saveTransactions()` so the stored array is always in sync.
- **Safety**: JSON parse/save are wrapped in try/catch; invalid or missing data falls back to `[]`. No backend, so data is device-specific and can be cleared with browser data.

---

## Running the app

```bash
cd expense-tracker
npm install
npm run dev
```

Then open the URL shown (e.g. `http://localhost:5173`).

- **Build**: `npm run build`
- **Preview build**: `npm run preview`

---

## CSV format

- **Export**: Headers `Date,Type,Category,Note,Amount`. Date as `YYYY-MM-DD`, amount as number (negative for expense).
- **Import**: Same columns; first row can be header (skipped if it starts with "date"). Rows with invalid type, amount, or date are skipped; a message shows how many were imported and how many skipped.

---

## Future improvements

- **Backend API**: Replace localStorage with HTTP calls to a REST or GraphQL API. Keep the same `Transaction` type and context interface; swap `utils/transactions` for `utils/api` that uses `fetch` or a client.
- **Auth**: Add login/signup (e.g. JWT or sessions). Protect routes and send auth headers with every request. Context could hold `user` and `token`; transactions would be scoped by user on the server.
- **Cloud DB**: Persist in a real database (e.g. PostgreSQL, Firebase, Supabase). Backend would handle CRUD and queries; optional real-time subscriptions for multi-device sync.
- **Multi-device sync**: With a backend and auth, the same user can use the app on multiple devices; sync can be polling or WebSocket-based.
- **Categories**: Allow custom categories (stored per user), or enforce a fixed list in the DB.
- **Budgets & goals**: Store monthly budgets or goals and show progress in the dashboard and charts.
- **Recurring transactions**: Model recurring entries and generate instances per month.
- **Tests**: Unit tests for utils and context; integration tests for critical flows (add, delete, import, export).
- **PWA**: Service worker and manifest for install and offline support (e.g. cache static assets; queue mutations when offline).
