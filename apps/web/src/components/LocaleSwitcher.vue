<script setup lang="ts">
import { computed } from 'vue';
import Select from 'primevue/select';
import { useI18n } from 'vue-i18n';
import { LOCALES, type Locale } from '@app/shared';
import { usePreferencesStore } from '@/stores/preferences';

const prefs = usePreferencesStore();
const { t } = useI18n();

const options = computed(() =>
  LOCALES.map((code) => ({ code, label: t(`locale.${code}`) })),
);

const selected = computed<Locale>({
  get: () => prefs.locale,
  set: (value) => prefs.setLocale(value),
});
</script>

<template>
  <Select
    v-model="selected"
    :options="options"
    option-label="label"
    option-value="code"
    :aria-label="t('locale.label')"
    class="w-32"
  />
</template>
