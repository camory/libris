<script setup lang="ts">
import { useI18n } from "vue-i18n";
import BusySpinner from "./BusySpinner.vue";
import FailureMessage from "./FailureMessage.vue";

defineProps<{
  action: "add" | "save";
  busy: boolean;
  failed: boolean;
}>();

const emit = defineEmits<{ press: [] }>();

const words = {
  add: { idle: "isbn.add", busy: "isbn.adding", error: "isbn.addError" },
  save: { idle: "isbn.save", busy: "isbn.saving", error: "isbn.saveError" },
};

const { t } = useI18n();
</script>

<template>
  <div class="sticky bottom-0 -mx-5 [container-type:scroll-state]">
    <div
      class="flex flex-col gap-2 border-border bg-bg px-5 py-2 [@container_scroll-state(stuck:_bottom)]:border-t"
    >
      <div class="flex gap-2">
        <button
          type="button"
          :disabled="busy"
          class="flex h-[50px] min-w-0 flex-1 items-center justify-center gap-2 rounded-xl bg-accent text-button text-white active:bg-accent-pressed disabled:opacity-70"
          @click="emit('press')"
        >
          <BusySpinner v-if="busy" class="size-4" />
          {{ t(busy ? words[action].busy : words[action].idle) }}
        </button>
        <slot />
      </div>
      <FailureMessage v-if="failed" :sentence="t(words[action].error)" />
    </div>
  </div>
</template>
