<script setup lang="ts">
import { Star } from "@lucide/vue";
import { useI18n } from "vue-i18n";
import IconButton from "./IconButton.vue";

defineProps<{
  rating: number | null;
  sending: number | null;
  disabled?: boolean;
}>();

const { t } = useI18n();

const stars = [1, 2, 3, 4, 5];
</script>

<template>
  <div class="flex">
    <IconButton
      v-for="star in stars"
      :key="star"
      :label="t('reading.rating', { count: star }, star)"
      :aria-pressed="star === rating"
    >
      <Star :size="22" />
    </IconButton>
  </div>
</template>
