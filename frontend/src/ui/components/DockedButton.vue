<script setup lang="ts">
import { Library, Plus } from "@lucide/vue";
import { useI18n } from "vue-i18n";
import BusySpinner from "./BusySpinner.vue";
import DockedLine from "./DockedLine.vue";
import FailureMessage from "./FailureMessage.vue";

defineProps<{
  action: "add" | "save";
  bookshelfName?: string;
  busy: boolean;
  disabled?: boolean;
  failed: boolean;
  wishFailed?: boolean;
}>();

const emit = defineEmits<{ press: [] }>();

const words = {
  add: { idle: "isbn.add", busy: "isbn.adding", error: "isbn.addError" },
  save: { idle: "isbn.save", busy: "isbn.saving", error: "isbn.saveError" },
};

const { t } = useI18n();
</script>

<template>
  <DockedLine>
    <FailureMessage v-if="wishFailed" :sentence="t('wishes.saveError')" />
    <div class="flex gap-2">
      <button
        type="button"
        :disabled="busy || disabled"
        :aria-label="
          bookshelfName && !busy
            ? t('isbn.addTo', { bookshelf: bookshelfName })
            : undefined
        "
        class="flex h-[50px] min-w-0 flex-1 items-center justify-center gap-2 rounded-xl bg-accent px-3 text-button text-white active:bg-accent-pressed"
        :class="{ 'opacity-70': busy }"
        @click="emit('press')"
      >
        <template v-if="busy">
          <BusySpinner class="size-4" />
          {{ t(words[action].busy) }}
        </template>
        <span v-else-if="bookshelfName" class="flex min-w-0 items-center gap-3">
          <span class="relative shrink-0">
            <Library :size="22" />
            <Plus
              :size="11"
              :stroke-width="3"
              class="absolute -top-1 -right-1.75"
            />
          </span>
          <span class="truncate">{{ bookshelfName }}</span>
        </span>
        <template v-else>{{ t(words[action].idle) }}</template>
      </button>
      <slot />
    </div>
    <FailureMessage v-if="failed" :sentence="t(words[action].error)" />
  </DockedLine>
</template>
