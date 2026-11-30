<script setup lang="ts">
import { computed } from "vue";
import { useI18n } from "vue-i18n";
import { householdInOrder, type HouseholdReading } from "../../domain/Reading";

const props = defineProps<{ readings: HouseholdReading[] }>();

const { t, locale } = useI18n();

const lines = computed(() => householdInOrder(props.readings, locale.value));
</script>

<template>
  <ul :aria-label="t('reading.household')">
    <li
      v-for="reading in lines"
      :key="reading.reader.id"
      class="flex items-center gap-2 text-body text-text"
    >
      <span class="font-semibold">{{ reading.reader.displayName }}</span>
      <span>{{ t(`reading.state.${reading.state}`) }}</span>
      <span
        v-if="reading.rating !== null"
        role="img"
        :aria-label="
          t('reading.rating', { count: reading.rating }, reading.rating)
        "
      ></span>
    </li>
  </ul>
</template>
