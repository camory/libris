<script setup lang="ts">
import { useI18n } from "vue-i18n";
import type { ReadingState } from "../../domain/Reading";

defineProps<{
  chosen: ReadingState | null;
  sending: ReadingState | null;
}>();

const { t } = useI18n();

const states: ReadingState[] = ["TO_READ", "READING", "FINISHED", "ABANDONED"];
</script>

<template>
  <div
    role="group"
    :aria-label="t('reading.label')"
    class="flex flex-wrap gap-x-1.5"
  >
    <button
      v-for="state in states"
      :key="state"
      type="button"
      aria-pressed="false"
      class="flex h-11 grow items-center"
    >
      <span
        class="flex h-9 w-full items-center justify-center rounded-[18px] border-[1.5px] border-border bg-surface px-3 text-body font-semibold text-muted"
      >
        {{ t(`reading.state.${state}`) }}
      </span>
    </button>
  </div>
</template>
