# packages/config

Shared **tooling configuration** consumed across workspace packages:

- `tsconfig.base.json` — base TypeScript compiler options (extended by each app).
- `tailwind-preset.cjs` — white-base theme + class-based dark mode tokens.

ESLint (flat config) and Prettier live at the repo root (`eslint.config.mjs`,
`.prettierrc.json`) and apply to every package.
