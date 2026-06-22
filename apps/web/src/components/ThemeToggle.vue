<script setup lang="ts">
import { computed } from 'vue';
import Button from 'primevue/button';
import { useI18n } from 'vue-i18n';
import { THEMES, type Theme } from '@app/shared';
import { usePreferencesStore } from '@/stores/preferences';

const prefs = usePreferencesStore();
const { t } = useI18n();

const icon = computed(() => {
  switch (prefs.theme) {
    case 'light':
      return 'pi pi-sun';
    case 'dark':
      return 'pi pi-moon';
    default:
      return 'pi pi-desktop';
  }
});

function cycle(): void {
  const order = THEMES as readonly Theme[];
  const next = order[(order.indexOf(prefs.theme) + 1) % order.length];
  prefs.setTheme(next);
}
</script>

<template>
  <Button
    :icon="icon"
    severity="secondary"
    text
    rounded
    :aria-label="`${t('theme.label')}: ${t(`theme.${prefs.theme}`)}`"
    :title="`${t('theme.label')}: ${t(`theme.${prefs.theme}`)}`"
    @click="cycle"
  />
</template>
