<script setup lang="ts">
import { computed } from "vue";
import { useI18n } from "vue-i18n";
import { bookshelvesHolding } from "../../domain/Copy";
import { isTitledAsItsSeries, type Edition } from "../../domain/Edition";
import { authorsInOrder } from "../../domain/EditionPreview";
import RowCover from "./RowCover.vue";

const props = defineProps<{ edition: Edition; withoutSeriesName?: boolean }>();

const { t, locale } = useI18n();

const overline = computed(() => {
  const series = props.edition.series;
  if (series === null) {
    return null;
  }
  if (series.volumeNumber === null) {
    return props.withoutSeriesName ? null : series.name;
  }
  if (props.withoutSeriesName) {
    return t(`catalogue.volume.${props.edition.kind}`, {
      volume: series.volumeNumber,
    });
  }
  return t(`catalogue.series.${props.edition.kind}`, {
    name: series.name,
    volume: series.volumeNumber,
  });
});

const title = computed(() =>
  isTitledAsItsSeries(props.edition, locale.value)
    ? (props.edition.subtitle ?? props.edition.title)
    : props.edition.title,
);

const authors = computed(() =>
  authorsInOrder(props.edition.contributions, locale.value)
    .map(({ name }) => name)
    .join(", "),
);

const bookshelves = computed(() =>
  bookshelvesHolding(props.edition.copies, locale.value)
    .map(({ bookshelf, count }) =>
      t("catalogue.copies", { bookshelf: bookshelf.name, count }, count),
    )
    .join(", "),
);
</script>

<template>
  <RouterLink
    :to="`/catalogue/editions/${edition.id}`"
    class="flex gap-3.5 p-3.5"
  >
    <RowCover
      :url="edition.coverUrl"
      :alt="t('catalogue.cover', { title: edition.title })"
    />
    <div class="flex min-w-0 flex-col gap-1.5">
      <p v-if="overline" class="text-overline uppercase text-accent">
        {{ overline }}
      </p>
      {{ " " }}
      <p class="text-row-title">{{ title }}</p>
      {{ " " }}
      <p class="text-body">{{ authors }}</p>
      {{ " " }}
      <p class="text-body text-muted">{{ bookshelves }}</p>
    </div>
  </RouterLink>
</template>
