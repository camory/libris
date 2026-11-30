<script setup lang="ts">
import { useI18n } from "vue-i18n";
import type { ReadingState } from "../../domain/Reading";
import BusySpinner from "./BusySpinner.vue";

defineProps<{
  chosen: ReadingState | null;
  sending: ReadingState | null;
  disabled?: boolean;
}>();

const emit = defineEmits<{ choose: [state: ReadingState] }>();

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
      :aria-pressed="state === chosen"
      :disabled="disabled || sending !== null"
      class="flex h-11 grow items-center"
      @click="emit('choose', state)"
    >
      <span
        class="relative flex h-9 w-full items-center justify-center rounded-[18px] border-[1.5px] px-3 text-body font-semibold"
        :class="
          state === chosen
            ? 'border-accent bg-accent text-white'
            : 'border-border bg-surface text-muted'
        "
      >
        <span :class="{ 'text-transparent': state === sending }">
          {{ t(`reading.state.${state}`) }}
        </span>
        <BusySpinner
          v-if="state === sending"
          class="absolute size-5"
          :class="{ 'text-accent': state !== chosen }"
        />
      </span>
    </button>
  </div>
</template>
