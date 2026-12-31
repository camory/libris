<script setup lang="ts">
import { useI18n } from "vue-i18n";
import IconButton from "./IconButton.vue";

const { t } = useI18n();
</script>

<template>
  <div
    class="flex min-h-[50px] items-start gap-2 rounded-[10px] border border-border bg-surface py-3.5 pr-1 pl-3"
  >
    <p class="min-w-0 flex-1 text-body">{{ t("wishes.question") }}</p>
    <IconButton :label="t('wishes.cancel')" class="-my-3" />
    <IconButton :label="t('wishes.wish')" class="-my-3" />
  </div>
</template>
