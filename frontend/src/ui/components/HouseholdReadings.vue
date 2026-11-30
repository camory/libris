<script setup lang="ts">
import { Star } from "@lucide/vue";
import { computed } from "vue";
import { useI18n } from "vue-i18n";
import { householdInOrder, type HouseholdReading } from "../../domain/Reading";

const props = defineProps<{ readings: HouseholdReading[] }>();

const { t, locale } = useI18n();

const stars = [1, 2, 3, 4, 5];

const lines = computed(() => householdInOrder(props.readings, locale.value));
</script>

<template>
  <ul v-if="lines.length > 0" :aria-label="t('reading.household')">
    <li
      v-for="reading in lines"
      :key="reading.reader.id"
      class="flex items-center gap-2 text-body text-text"
    >
      <span class="font-semibold">{{ reading.reader.displayName }}</span>
      <span v-if="reading.state !== null">{{
        t(`reading.state.${reading.state}`)
      }}</span>
      <span
        v-if="reading.rating !== null"
        role="img"
        :aria-label="
          t('reading.rating', { count: reading.rating }, reading.rating)
        "
        class="flex gap-0.5 text-accent"
      >
        <Star
          v-for="star in stars"
          :key="star"
          :size="16"
          :fill="star <= reading.rating ? 'currentColor' : 'none'"
          :class="{ 'text-muted': star > reading.rating }"
        />
      </span>
    </li>
  </ul>
</template>
