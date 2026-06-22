import { createI18n } from 'vue-i18n';
import { DEFAULT_LOCALE } from '@app/shared';
import en from './locales/en.json';
import ja from './locales/ja.json';

export const i18n = createI18n({
  legacy: false,
  locale: DEFAULT_LOCALE,
  fallbackLocale: 'en',
  messages: { en, ja },
});
