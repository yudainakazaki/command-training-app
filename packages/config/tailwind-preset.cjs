/**
 * Shared Tailwind preset for CommandDojo.
 * - White base, class-based dark mode (toggled by adding `dark` on <html>).
 * - Plays nicely with PrimeVue via the `tailwindcss-primeui` plugin (added in apps/web).
 */
module.exports = {
  darkMode: ['selector', '[class~="dark"]'],
  theme: {
    extend: {
      colors: {
        // Neutral, white-first surface tokens (overridable per-app).
        surface: {
          DEFAULT: '#ffffff',
          subtle: '#f8fafc',
          muted: '#f1f5f9',
        },
      },
      fontFamily: {
        mono: [
          'ui-monospace',
          'SFMono-Regular',
          'Menlo',
          'Monaco',
          'Consolas',
          'monospace',
        ],
      },
    },
  },
};
