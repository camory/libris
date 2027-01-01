<script setup lang="ts">
import { computed } from "vue";
import { useI18n } from "vue-i18n";
import type { Bookshelf } from "../../domain/Bookshelf";
import ChoiceLine from "./ChoiceLine.vue";

const props = defineProps<{ bookshelves: Bookshelf[]; chosenId: string }>();

const emit = defineEmits<{ choose: [bookshelfId: string] }>();

const { t } = useI18n();

const choices = computed(() =>
  [
    { id: "", words: t("catalogue.bookshelf.every") },
    ...props.bookshelves.map(({ id, name }) => ({ id, words: name })),
  ].map((choice) => ({ ...choice, chosen: choice.id === props.chosenId })),
);
const chosen = computed(
  () => choices.value.find((choice) => choice.chosen)?.words ?? "",
);
</script>

<template>
  <ChoiceLine
    :name="t('catalogue.bookshelf.name')"
    :chosen="chosen"
    :choices="choices"
    @choose="(bookshelfId) => emit('choose', bookshelfId)"
  />
</template>
