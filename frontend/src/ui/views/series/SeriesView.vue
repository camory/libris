<script setup lang="ts">
import { BookOpen } from "@lucide/vue";
import { computed, inject, ref, watch } from "vue";
import { useI18n } from "vue-i18n";
import { useRouter } from "vue-router";
import { seriesApiKey } from "../../../application/SeriesApi";
import { useListCatalogueSeries } from "../../../application/useListCatalogueSeries";
import { seriesFoundBy, seriesInOrder } from "../../../domain/Series";
import CatalogueSwitch from "../../components/CatalogueSwitch.vue";
import FailureMessage from "../../components/FailureMessage.vue";
import SearchField from "../../components/SearchField.vue";
import SeriesRow from "../../components/SeriesRow.vue";
import SeriesRowSkeleton from "../../components/SeriesRowSkeleton.vue";

const props = withDefaults(defineProps<{ query?: string }>(), { query: "" });

const { t, locale } = useI18n();
const { state, list } = useListCatalogueSeries(inject(seriesApiKey)!);
const router = useRouter();
const searchText = ref(props.query);

watch(
  () => props.query,
  (query) => {
    if (query === searchText.value.trim()) return;
    searchText.value = query;
  },
);

watch(searchText, (text) => {
  const words = text.trim();
  void router.replace({
    path: "/catalogue/series",
    query: words === "" ? {} : { q: words },
  });
});

const seriesFound = computed(() =>
  state.value.status === "listed"
    ? seriesFoundBy(
        searchText.value,
        seriesInOrder(state.value.series, locale.value),
        locale.value,
      )
    : [],
);

void list();
</script>

<template>
  <main class="mx-auto flex min-h-full w-full max-w-120 flex-col px-5 pb-5">
    <header class="pt-5 pb-3">
      <h1 class="text-page-title">{{ t("catalogue.title") }}</h1>
      <p class="text-body text-muted">{{ t("catalogue.hint") }}</p>
    </header>
    <CatalogueSwitch class="mb-5" />
    <SearchField
      v-if="state.status === 'loading' || state.status === 'listed'"
      v-model="searchText"
      :label="t('series.search.label')"
      :placeholder="t('series.search.placeholder')"
      class="mb-5"
    />

    <div
      v-if="state.status === 'loading'"
      class="divide-y divide-border overflow-hidden rounded-[14px] border border-border bg-surface"
    >
      <SeriesRowSkeleton v-for="row in 5" :key="row" />
    </div>
    <template v-else-if="state.status === 'listed'">
      <ul
        v-if="seriesFound.length > 0"
        class="divide-y divide-border overflow-hidden rounded-[14px] border border-border bg-surface"
      >
        <li v-for="series in seriesFound" :key="series.name">
          <SeriesRow :series="series" />
        </li>
      </ul>
      <p v-else class="text-lead text-muted">
        {{ t("series.search.nothing", { query: searchText.trim() }) }}
      </p>
    </template>
    <FailureMessage
      v-else-if="state.status === 'unavailable'"
      :sentence="t('series.error')"
    />
    <div v-else class="flex flex-col items-center gap-3 p-7 text-center">
      <BookOpen :size="48" class="shrink-0 text-muted opacity-60" />
      <p class="text-lead text-muted">{{ t("series.empty") }}</p>
    </div>
  </main>
</template>
