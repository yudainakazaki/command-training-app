<script setup lang="ts">
import { computed } from 'vue';
import { useQuery } from '@tanstack/vue-query';
import Card from 'primevue/card';
import { useI18n } from 'vue-i18n';
import { fetchHealth } from '@/lib/api';
import StatusBadge from '@/components/StatusBadge.vue';

const { t } = useI18n();

const { data, isPending, isError } = useQuery({
  queryKey: ['health'],
  queryFn: fetchHealth,
  retry: false,
  refetchOnWindowFocus: false,
});

const tone = computed<'ok' | 'degraded' | 'error' | 'loading'>(() => {
  if (isPending.value) return 'loading';
  if (isError.value) return 'error';
  return data.value?.status === 'ok' ? 'ok' : 'degraded';
});
</script>

<template>
  <section class="space-y-1">
    <h1 class="text-2xl font-semibold tracking-tight">{{ t('home.title') }}</h1>
    <p class="text-slate-500 dark:text-slate-400">{{ t('home.subtitle') }}</p>
  </section>

  <div class="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
    <Card>
      <template #title>{{ t('home.apiStatus') }}</template>
      <template #content>
        <StatusBadge :tone="tone" />
        <p
          v-if="data"
          class="mt-2 font-mono text-xs text-slate-500 dark:text-slate-400"
        >
          {{ data.service }} v{{ data.version }}
        </p>
      </template>
    </Card>

    <Card>
      <template #title>{{ t('home.comingSoon') }}</template>
      <template #content>
        <p class="text-sm text-slate-500 dark:text-slate-400">
          {{ t('home.problemsPlaceholder') }}
        </p>
      </template>
    </Card>

    <Card>
      <template #title>{{ t('home.comingSoon') }}</template>
      <template #content>
        <p class="text-sm text-slate-500 dark:text-slate-400">
          {{ t('home.streakPlaceholder') }}
        </p>
      </template>
    </Card>

    <Card>
      <template #title>{{ t('home.comingSoon') }}</template>
      <template #content>
        <p class="text-sm text-slate-500 dark:text-slate-400">
          {{ t('home.bookmarksPlaceholder') }}
        </p>
      </template>
    </Card>
  </div>
</template>
