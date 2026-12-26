<script setup lang="ts">
import { Plus } from "@lucide/vue";
import { useI18n } from "vue-i18n";

const { t } = useI18n();
</script>

<template>
  <div class="flex flex-col gap-5">
    <p class="text-body text-muted">{{ t("isbn.photos.advice") }}</p>
    <div class="grid grid-cols-4 gap-2">
      <button
        type="button"
        :aria-label="t('isbn.photos.add')"
        class="flex aspect-square items-center justify-center rounded-xl border-[1.5px] border-border bg-surface text-accent"
      >
        <Plus :size="22" class="shrink-0" />
      </button>
    </div>
  </div>
</template>
