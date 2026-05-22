# WalletWise Frontend

Angular 21 personal finance app for WalletWise.

## Setup

1. Copy environment values into `src/environments/environment.ts` (see `environment.example.ts`).
2. Install dependencies: `npm install`
3. Start API backend on port 3000.
4. Run: `npm start` → http://localhost:4200

## Stack

- Angular 21 standalone components, signals, OnPush
- Tailwind CSS v4
- Angular Material
- Chart.js / ng2-charts

## Key paths

- `src/app/core` — services, guards, interceptors, models
- `src/app/store` — auth + wallet signal stores
- `src/app/shared` — reusable UI components
- `src/app/features` — screens (auth, dashboard, transactions, savings, reports, settings, admin)
