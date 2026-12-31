<script setup lang="ts">
import { useI18n } from "vue-i18n";
import type { EditionWishes } from "../../domain/Wish";

defineProps<{ wishes: EditionWishes }>();

const { t } = useI18n();
</script>

<template>
  <div
    v-if="wishes.mine"
    class="flex items-start gap-2 text-body font-semibold"
  >
    <p class="min-w-0 flex-1 py-3">{{ t("wishes.mine") }}</p>
  </div>
</template>
