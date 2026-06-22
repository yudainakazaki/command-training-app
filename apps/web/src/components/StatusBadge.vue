<script setup lang="ts">
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';

type Tone = 'ok' | 'degraded' | 'error' | 'loading';

const props = defineProps<{ tone: Tone }>();
const { t } = useI18n();

const dotClass = computed(() => {
  switch (props.tone) {
    case 'ok':
      return 'bg-green-500';
    case 'degraded':
      return 'bg-amber-500';
    case 'error':
      return 'bg-red-500';
    default:
      return 'bg-slate-400 animate-pulse';
  }
});

const label = computed(() => t(`status.${props.tone}`));
</script>

<template>
  <span class="inline-flex items-center gap-2 text-sm">
    <span
      :class="dotClass"
      class="inline-block h-2.5 w-2.5 rounded-full"
      aria-hidden="true"
    />
    <span>{{ label }}</span>
  </span>
</template>
