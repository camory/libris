<script setup lang="ts">
import { ChevronDown } from "@lucide/vue";
import { useI18n } from "vue-i18n";

defineProps<{ chosen: string }>();

const { t } = useI18n();
</script>

<template>
  <button
    type="button"
    aria-expanded="false"
    :aria-label="t('wishes.reader')"
    class="flex h-12.5 w-full items-center gap-2 rounded-xl border-[1.5px] border-border bg-surface px-3.5 text-left"
  >
    <span class="min-w-0 flex-1 truncate text-row-title">{{ chosen }}</span>
    <ChevronDown :size="22" class="shrink-0 text-muted" />
  </button>
</template>
