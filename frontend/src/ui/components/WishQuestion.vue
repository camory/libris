<script setup lang="ts">
import { Check, X } from "@lucide/vue";
import { useI18n } from "vue-i18n";
import BusySpinner from "./BusySpinner.vue";
import IconButton from "./IconButton.vue";

defineProps<{ busy: boolean }>();

const emit = defineEmits<{ cancel: []; confirm: [] }>();

const { t } = useI18n();
</script>

<template>
  <div
    class="flex min-h-[50px] items-start gap-2 rounded-[10px] border border-border bg-surface py-3.5 pr-1 pl-3"
  >
    <p class="min-w-0 flex-1 text-body">{{ t("wishes.question") }}</p>
    <IconButton
      :label="t('wishes.cancel')"
      :disabled="busy"
      class="-my-3"
      @click="emit('cancel')"
    >
      <X :size="22" class="text-muted" />
    </IconButton>
    <IconButton
      :label="t('wishes.wish')"
      :disabled="busy"
      class="-my-3"
      @click="emit('confirm')"
    >
      <BusySpinner v-if="busy" class="size-5.5" />
      <Check v-else :size="22" :stroke-width="3" />
    </IconButton>
  </div>
</template>
