<script setup lang="ts">
import { computed } from "vue";
import { useI18n } from "vue-i18n";
import { authorsOf, publishersOf } from "../../domain/Edition";
import { runsOf, type Run } from "../../domain/Run";
import type { SeriesWithEditions } from "../../domain/Series";

const props = defineProps<{ series: SeriesWithEditions }>();

const { t, locale } = useI18n();

const rows = computed(() => {
  const { kind, editions } = props.series;
  const { owned, missing } = runsOf(editions);
  const authors = authorsOf(editions, locale.value);
  const publishers = publishersOf(editions, locale.value);
  return [
    { label: t(`seriesPage.owned.${kind}`), value: read(owned) },
    { label: t(`seriesPage.missing.${kind}`), value: read(missing) },
    {
      label: t("seriesPage.authors", authors.length),
      value: authors.join(", "),
    },
    {
      label: t("seriesPage.publishers", publishers.length),
      value: publishers.join(", "),
    },
  ].filter(({ value }) => value !== "");
});

function read(runs: Run[]): string {
  return runs
    .map(({ first, last }) =>
      t("seriesPage.run", { first, last }, last - first),
    )
    .join(", ");
}
</script>

<template>
  <div
    v-if="rows.length > 0"
    class="divide-y divide-border overflow-hidden rounded-[14px] border border-border bg-surface"
  >
    <div
      v-for="row in rows"
      :key="row.label"
      class="flex justify-between gap-3.5 p-3.5 text-body"
    >
      <span class="text-muted">{{ row.label }}</span>
      <span class="text-right tabular-nums">{{ row.value }}</span>
    </div>
  </div>
</template>
