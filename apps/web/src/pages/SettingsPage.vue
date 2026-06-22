<script setup lang="ts">
import { computed } from 'vue';
import Card from 'primevue/card';
import SelectButton from 'primevue/selectbutton';
import { useI18n } from 'vue-i18n';
import { THEMES, LOCALES, type Theme, type Locale } from '@app/shared';
import { usePreferencesStore } from '@/stores/preferences';

const prefs = usePreferencesStore();
const { t } = useI18n();

const themeOptions = computed(() =>
  THEMES.map((value) => ({ value, label: t(`theme.${value}`) })),
);
const localeOptions = computed(() =>
  LOCALES.map((value) => ({ value, label: t(`locale.${value}`) })),
);

const theme = computed<Theme>({
  get: () => prefs.theme,
  set: (value) => value && prefs.setTheme(value),
});
const locale = computed<Locale>({
  get: () => prefs.locale,
  set: (value) => value && prefs.setLocale(value),
});
</script>

<template>
  <section class="space-y-1">
    <h1 class="text-2xl font-semibold tracking-tight">
      {{ t('settings.title') }}
    </h1>
  </section>

  <div class="mt-6 grid gap-4 lg:grid-cols-2">
    <Card>
      <template #title>{{ t('settings.preferences') }}</template>
      <template #content>
        <div class="space-y-6">
          <div class="space-y-2">
            <label class="block text-sm font-medium">{{
              t('theme.label')
            }}</label>
            <SelectButton
              v-model="theme"
              :options="themeOptions"
              option-label="label"
              option-value="value"
              :allow-empty="false"
            />
          </div>

          <div class="space-y-2">
            <label class="block text-sm font-medium">{{
              t('locale.label')
            }}</label>
            <SelectButton
              v-model="locale"
              :options="localeOptions"
              option-label="label"
              option-value="value"
              :allow-empty="false"
            />
          </div>
        </div>
      </template>
    </Card>

    <Card>
      <template #title>{{ t('settings.profile') }}</template>
      <template #content>
        <p class="text-sm text-slate-500 dark:text-slate-400">
          {{ t('settings.profilePlaceholder') }}
        </p>
      </template>
    </Card>
  </div>
</template>
