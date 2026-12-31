<script setup lang="ts">
import { computed } from "vue";
import { useI18n } from "vue-i18n";
import { bookshelvesHolding } from "../../domain/Copy";
import type { Edition } from "../../domain/Edition";
import EditionRow from "./EditionRow.vue";

const props = defineProps<{ edition: Edition; withoutSeriesName?: boolean }>();

const { t, locale } = useI18n();

const bookshelves = computed(() =>
  bookshelvesHolding(props.edition.copies, locale.value)
    .map(({ bookshelf, count }) =>
      t("catalogue.copies", { bookshelf: bookshelf.name, count }, count),
    )
    .join(", "),
);
</script>

<template>
  <EditionRow
    :edition="edition"
    :to="`/catalogue/editions/${edition.id}`"
    :without-series-name="withoutSeriesName"
  >
    <p class="text-body text-muted">{{ bookshelves }}</p>
  </EditionRow>
</template>
