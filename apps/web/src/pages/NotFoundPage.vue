<script setup lang="ts">
import { RouterLink } from 'vue-router';
import { useI18n } from 'vue-i18n';

const { t } = useI18n();
</script>

<template>
  <div class="flex flex-col items-center justify-center gap-4 py-24 text-center">
    <p class="text-6xl font-bold text-slate-300 dark:text-slate-700">404</p>
    <h1 class="text-xl font-semibold">{{ t('notFound.title') }}</h1>
    <RouterLink to="/" class="text-primary hover:underline">
      {{ t('notFound.back') }}
    </RouterLink>
  </div>
</template>
