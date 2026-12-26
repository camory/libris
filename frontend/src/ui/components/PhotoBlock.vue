<script setup lang="ts">
import { useI18n } from "vue-i18n";

const { t } = useI18n();
</script>

<template>
  <div class="flex flex-col gap-5">
    <p class="text-body text-muted">{{ t("isbn.photos.advice") }}</p>
  </div>
</template>
