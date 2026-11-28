# WalletWise: Personal Finance PWA (Frontend)

**Live app → [yourwalletwise.netlify.app](https://yourwalletwise.netlify.app/)**  ·  Backend: [WalletWise-Backend](https://github.com/DevShahroz/WalletWiser-Backend) (NestJS + Supabase)

WalletWise is a production-ready personal finance app built as a **Progressive Web App**: one Angular codebase that runs in the browser on desktop and installs to the home screen on mobile, with no app-store release cycle.

## Features

- 📈 **Dashboard**: balance overview and interactive spending charts
- 💰 **Transactions**: income and expense tracking with categories and receipt uploads
- 🎯 **Savings goals**: progress rings and fund contributions
- 📊 **Reports**: category breakdowns, monthly stats and CSV export
- 🔐 **Auth**: signup, login, password reset, JWT with interceptors and route guards
- 🛡️ **Super-admin panel**: user management and invite-based onboarding
- 📱 **PWA**: installable, service worker caching, responsive on every screen size

## Tech stack

| Area | Tools |
| --- | --- |
| Framework | Angular 21 (standalone components, **signals**, OnPush change detection) |
| State | Signal-based stores for auth and wallet |
| UI | Tailwind CSS v4, Angular Material |
| Charts | Chart.js / ng2-charts |
| Deployment | Netlify (frontend), Render (API) |

## Architecture

```
src/app
├── core       # services, guards, interceptors, models
├── store      # auth + wallet signal stores
├── shared     # reusable UI components
└── features   # auth, dashboard, transactions, savings, reports, settings, admin
```

## Running locally

1. Copy environment values into `src/environments/environment.ts` (see `environment.example.ts`).
2. Install dependencies: `npm install`
3. Start the API backend on port 3000.
4. Run `npm start` → http://localhost:4200

---

Built by **Muhammad Shahroz Amir**, Full-Stack Developer (Angular & NestJS) · [LinkedIn](https://www.linkedin.com/in/m-shahroz-amir)
