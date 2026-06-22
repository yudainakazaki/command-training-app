<script setup lang="ts">
import { useRoute } from 'vue-router';
import Card from 'primevue/card';
import { useI18n } from 'vue-i18n';

const route = useRoute();
const { t } = useI18n();
</script>

<template>
  <section class="space-y-1">
    <h1 class="text-2xl font-semibold tracking-tight">
      {{ t('problem.title') }}
    </h1>
    <p class="font-mono text-sm text-slate-500 dark:text-slate-400">
      {{ route.params.slug }}
    </p>
  </section>

  <Card class="mt-6">
    <template #content>
      <p class="text-sm text-slate-500 dark:text-slate-400">
        {{ t('problem.placeholder') }}
      </p>
    </template>
  </Card>
</template>
