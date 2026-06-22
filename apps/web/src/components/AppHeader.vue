<script setup lang="ts">
import { RouterLink } from 'vue-router';
import { useI18n } from 'vue-i18n';
import ThemeToggle from './ThemeToggle.vue';
import LocaleSwitcher from './LocaleSwitcher.vue';

const { t } = useI18n();
</script>

<template>
  <header
    class="sticky top-0 z-10 border-b border-slate-200 bg-white/80 backdrop-blur dark:border-slate-800 dark:bg-slate-900/80"
  >
    <div
      class="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-4"
    >
      <RouterLink
        to="/"
        class="flex items-center gap-2 font-semibold tracking-tight no-underline"
      >
        <i class="pi pi-code text-primary" aria-hidden="true" />
        <span>{{ t('app.name') }}</span>
      </RouterLink>

      <nav class="flex items-center gap-1 text-sm">
        <RouterLink
          to="/"
          class="rounded px-3 py-1.5 hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          {{ t('nav.home') }}
        </RouterLink>
        <RouterLink
          to="/settings"
          class="rounded px-3 py-1.5 hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          {{ t('nav.settings') }}
        </RouterLink>
      </nav>

      <div class="flex items-center gap-2">
        <LocaleSwitcher />
        <ThemeToggle />
      </div>
    </div>
  </header>
</template>
