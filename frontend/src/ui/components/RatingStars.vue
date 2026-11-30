<script setup lang="ts">
import { Star } from "@lucide/vue";
import { useI18n } from "vue-i18n";
import BusySpinner from "./BusySpinner.vue";
import IconButton from "./IconButton.vue";

const props = defineProps<{
  rating: number | null;
  sending: number | null;
  disabled?: boolean;
}>();

const emit = defineEmits<{ rate: [rating: number] }>();

const { t } = useI18n();

const stars = [1, 2, 3, 4, 5];

function filled(star: number) {
  return props.rating !== null && star <= props.rating;
}
</script>

<template>
  <div class="flex">
    <IconButton
      v-for="star in stars"
      :key="star"
      :label="t('reading.rating', { count: star }, star)"
      :aria-pressed="star === rating"
      :disabled="disabled || sending !== null"
      @click="emit('rate', star)"
    >
      <BusySpinner v-if="star === sending" class="size-5.5" />
      <Star
        v-else
        :size="22"
        :fill="filled(star) ? 'currentColor' : 'none'"
        :class="{ 'text-muted': !filled(star) }"
      />
    </IconButton>
  </div>
</template>
