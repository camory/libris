<script setup lang="ts">
import { Check, Gift, Plus } from "@lucide/vue";
import { useI18n } from "vue-i18n";
import BusySpinner from "./BusySpinner.vue";

defineProps<{ wished: boolean; busy: boolean; disabled?: boolean }>();

const emit = defineEmits<{ press: [] }>();

const { t } = useI18n();
</script>

<template>
  <button
    type="button"
    :disabled="busy || disabled"
    :aria-label="t(wished ? 'wishes.takeBack' : 'wishes.wish')"
    :aria-pressed="wished"
    class="flex size-[50px] shrink-0 items-center justify-center rounded-xl"
    :class="
      wished
        ? 'border-[1.5px] border-accent bg-accent/12 text-accent'
        : 'bg-accent text-white active:bg-accent-pressed'
    "
    @click="emit('press')"
  >
    <BusySpinner v-if="busy" class="size-5.5" />
    <span v-else class="relative">
      <Gift :size="22" />
      <component
        :is="wished ? Check : Plus"
        :size="11"
        :stroke-width="3"
        class="absolute -top-1 -right-1.75"
      />
    </span>
  </button>
</template>
