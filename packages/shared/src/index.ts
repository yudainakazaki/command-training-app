import { z } from 'zod';

/** Supported UI locales (Japanese + English dominate at launch). */
export const LOCALES = ['en', 'ja'] as const;
export const localeSchema = z.enum(LOCALES);
export type Locale = z.infer<typeof localeSchema>;
export const DEFAULT_LOCALE: Locale = 'en';

/** Theme preference. `system` follows the OS `prefers-color-scheme`. */
export const THEMES = ['light', 'dark', 'system'] as const;
export const themeSchema = z.enum(THEMES);
export type Theme = z.infer<typeof themeSchema>;
export const DEFAULT_THEME: Theme = 'system';

/** Problem difficulty tiers. */
export const DIFFICULTIES = ['easy', 'medium', 'hard'] as const;
export const difficultySchema = z.enum(DIFFICULTIES);
export type Difficulty = z.infer<typeof difficultySchema>;

/** Practice modules. Git ships first; Linux is planned (see docs/ROADMAP.md). */
export const MODULES = ['git', 'linux'] as const;
export const moduleSchema = z.enum(MODULES);
export type PracticeModule = z.infer<typeof moduleSchema>;

/** Liveness/readiness payload returned by the API `/health` endpoints. */
export const healthStatusSchema = z.object({
  status: z.enum(['ok', 'degraded', 'error']),
  service: z.string(),
  version: z.string(),
  uptimeSeconds: z.number().nonnegative(),
  timestamp: z.string(),
});
export type HealthStatus = z.infer<typeof healthStatusSchema>;

/** User-editable preferences (persisted server-side; see Settings page). */
export const userPreferencesSchema = z.object({
  locale: localeSchema,
  theme: themeSchema,
});
export type UserPreferences = z.infer<typeof userPreferencesSchema>;
