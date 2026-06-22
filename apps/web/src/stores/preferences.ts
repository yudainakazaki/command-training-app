import { defineStore } from 'pinia';
import { ref } from 'vue';
import {
  DEFAULT_LOCALE,
  DEFAULT_THEME,
  localeSchema,
  themeSchema,
  type Locale,
  type Theme,
} from '@app/shared';
import { i18n } from '@/i18n';

const LS_LOCALE = 'cd.locale';
const LS_THEME = 'cd.theme';

function prefersDark(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-color-scheme: dark)').matches
  );
}

export const usePreferencesStore = defineStore('preferences', () => {
  const locale = ref<Locale>(DEFAULT_LOCALE);
  const theme = ref<Theme>(DEFAULT_THEME);

  function applyTheme(): void {
    const isDark =
      theme.value === 'dark' || (theme.value === 'system' && prefersDark());
    document.documentElement.classList.toggle('dark', isDark);
  }

  function applyLocale(): void {
    i18n.global.locale.value = locale.value;
    document.documentElement.setAttribute('lang', locale.value);
  }

  function setLocale(next: Locale): void {
    locale.value = next;
    localStorage.setItem(LS_LOCALE, next);
    applyLocale();
  }

  function setTheme(next: Theme): void {
    theme.value = next;
    localStorage.setItem(LS_THEME, next);
    applyTheme();
  }

  function init(): void {
    const storedLocale = localeSchema.safeParse(localStorage.getItem(LS_LOCALE));
    if (storedLocale.success) locale.value = storedLocale.data;

    const storedTheme = themeSchema.safeParse(localStorage.getItem(LS_THEME));
    if (storedTheme.success) theme.value = storedTheme.data;

    applyTheme();
    applyLocale();

    if (typeof window !== 'undefined' && window.matchMedia) {
      window
        .matchMedia('(prefers-color-scheme: dark)')
        .addEventListener('change', () => {
          if (theme.value === 'system') applyTheme();
        });
    }
  }

  return { locale, theme, setLocale, setTheme, init };
});
