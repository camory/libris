<script setup lang="ts">
import { useI18n } from "vue-i18n";

defineProps<{ wished: boolean; busy: boolean }>();

const { t } = useI18n();
</script>

<template>
  <button
    type="button"
    :aria-label="t('wishes.wish')"
    :aria-pressed="false"
    class="flex size-[50px] shrink-0 items-center justify-center rounded-xl bg-accent text-white active:bg-accent-pressed"
  ></button>
</template>
