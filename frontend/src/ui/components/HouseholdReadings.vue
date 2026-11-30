<script setup lang="ts">
import { useI18n } from "vue-i18n";
import type { HouseholdReading } from "../../domain/Reading";

defineProps<{ readings: HouseholdReading[] }>();

const { t } = useI18n();
</script>

<template>
  <ul :aria-label="t('reading.household')">
    <li v-for="reading in readings" :key="reading.reader.id"></li>
  </ul>
</template>
