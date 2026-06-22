# apps/web

The **frontend** SPA: Vue 3 + TypeScript + Vite + PrimeVue + Tailwind.

Pages: Home/Dashboard, Settings, Problem (3-pane), 404. i18n (en/ja) via
`vue-i18n`, white-base theme with **dark/light/system** toggle (persisted to
`localStorage`), Pinia for preferences, TanStack Vue Query + a typed API client.

## Scripts

```bash
pnpm --filter @app/web dev        # Vite dev server (http://localhost:5173)
pnpm --filter @app/web build      # production build
pnpm --filter @app/web typecheck  # vue-tsc
pnpm --filter @app/web test       # vitest
```

Configure the API base URL with `VITE_API_BASE_URL` (defaults to
`http://localhost:3000`). See `docs/SYSTEM_DESIGN.md` §4 for the page plan.
