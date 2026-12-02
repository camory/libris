<script setup lang="ts">
import { useI18n } from "vue-i18n";
import type {
  HouseholdReading,
  Reading,
  ReadingState,
} from "../../domain/Reading";
import FailureMessage from "./FailureMessage.vue";
import HouseholdReadings from "./HouseholdReadings.vue";
import RatingStars from "./RatingStars.vue";
import ReadingStateChips from "./ReadingStateChips.vue";

defineProps<{
  reading: Reading;
  choosing: ReadingState | null;
  giving: number | null;
  failed: boolean;
  household: HouseholdReading[];
}>();

defineEmits<{
  choose: [state: ReadingState];
  rate: [rating: number];
}>();

const { t } = useI18n();
</script>

<template>
  <div>
    <ReadingStateChips
      :chosen="reading.state"
      :sending="choosing"
      :disabled="giving !== null"
      @choose="$emit('choose', $event)"
    />
    <RatingStars
      :rating="reading.rating"
      :sending="giving"
      :disabled="choosing !== null"
      class="-ml-2.75"
      @rate="$emit('rate', $event)"
    />
    <FailureMessage v-if="failed" :sentence="t('reading.error')" />
    <HouseholdReadings :readings="household" />
  </div>
</template>
