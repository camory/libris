<script setup lang="ts">
import { BookOpen } from "@lucide/vue";
import { computed, inject, ref, watch } from "vue";
import { useI18n } from "vue-i18n";
import { useRouter } from "vue-router";
import { bookshelvesApiKey } from "../../../application/BookshelvesApi";
import { meApiKey } from "../../../application/MeApi";
import { seriesApiKey } from "../../../application/SeriesApi";
import { useListBookshelfChoices } from "../../../application/useListBookshelfChoices";
import { useListCatalogueSeries } from "../../../application/useListCatalogueSeries";
import {
  bookshelfChosen,
  bookshelvesToChoose,
} from "../../../domain/ReaderBookshelf";
import { seriesFoundBy, seriesInOrder } from "../../../domain/Series";
import BookshelfChoice from "../../components/BookshelfChoice.vue";
import CatalogueSwitch from "../../components/CatalogueSwitch.vue";
import FailureMessage from "../../components/FailureMessage.vue";
import SearchField from "../../components/SearchField.vue";
import SeriesRow from "../../components/SeriesRow.vue";
import SeriesRowSkeleton from "../../components/SeriesRowSkeleton.vue";

const props = withDefaults(
  defineProps<{ query?: string; bookshelfId?: string }>(),
  { query: "", bookshelfId: "" },
);

const { t, locale } = useI18n();
const { state, list } = useListCatalogueSeries(inject(seriesApiKey)!);
const { state: bookshelvesState, list: listBookshelves } =
  useListBookshelfChoices(inject(meApiKey)!, inject(bookshelvesApiKey)!);
const router = useRouter();
const searchText = ref(props.query);

const namedBookshelfId = ref(props.bookshelfId);
const chosenBookshelfId = computed(() => {
  if (bookshelvesState.value.status !== "listed") return "";
  const { readerBookshelves } = bookshelvesState.value;
  return bookshelfChosen(namedBookshelfId.value, readerBookshelves)?.id ?? "";
});
const bookshelvesOffered = computed(() => {
  if (bookshelvesState.value.status !== "listed") return [];
  const { reader, readerBookshelves } = bookshelvesState.value;
  return bookshelvesToChoose(
    readerBookshelves,
    reader.defaultBookshelf.id,
    locale.value,
  );
});

watch(chosenBookshelfId, (bookshelfId) => void list(bookshelfId || undefined));

watch(
  () => props.bookshelfId,
  (bookshelfId) => (namedBookshelfId.value = bookshelfId),
);

watch(
  () => props.query,
  (query) => {
    if (query === searchText.value.trim()) return;
    searchText.value = query;
  },
);

watch(searchText, writeTheAddress);

function chooseBookshelf(bookshelfId: string) {
  namedBookshelfId.value = bookshelfId;
  writeTheAddress();
}

function writeTheAddress() {
  const words = searchText.value.trim();
  const bookshelfId = namedBookshelfId.value;
  void router.replace({
    path: "/catalogue/series",
    query: {
      ...(words === "" ? {} : { q: words }),
      ...(bookshelfId === "" ? {} : { bibliotheque: bookshelfId }),
    },
  });
}

const seriesFound = computed(() =>
  state.value.status === "listed"
    ? seriesFoundBy(
        searchText.value,
        seriesInOrder(state.value.series, locale.value),
        locale.value,
      )
    : [],
);

function saidNoMatch(bookshelfId?: string) {
  const query = searchText.value.trim();
  const name = bookshelfNamed(bookshelfId);
  return name === undefined
    ? t("series.search.nothing", { query })
    : t("series.bookshelf.nothing", { query, name });
}

function bookshelfNamed(bookshelfId?: string) {
  return bookshelvesOffered.value.find(({ id }) => id === bookshelfId)?.name;
}

const emptyBookshelf = computed(() =>
  state.value.status === "empty"
    ? bookshelfNamed(state.value.bookshelfId)
    : undefined,
);
const emptySentence = computed(() =>
  emptyBookshelf.value === undefined
    ? t("series.empty")
    : t("series.bookshelf.empty", { name: emptyBookshelf.value }),
);

void listBookshelves();
void list();
</script>

<template>
  <main class="mx-auto flex min-h-full w-full max-w-120 flex-col px-5 pb-5">
    <header class="pt-5 pb-3">
      <h1 class="text-page-title">{{ t("catalogue.title") }}</h1>
      <p class="text-body text-muted">{{ t("catalogue.hint") }}</p>
    </header>
    <BookshelfChoice
      v-if="bookshelvesOffered.length > 0"
      class="mb-5"
      :bookshelves="bookshelvesOffered"
      :chosen-id="chosenBookshelfId"
      @choose="chooseBookshelf"
    />
    <CatalogueSwitch class="mb-5" :bookshelf-id="namedBookshelfId" />
    <SearchField
      v-if="state.status !== 'empty' || emptyBookshelf !== undefined"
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
        {{ saidNoMatch(state.bookshelfId) }}
      </p>
    </template>
    <FailureMessage
      v-else-if="state.status === 'unavailable'"
      :sentence="t('series.error')"
    />
    <div v-else class="flex flex-col items-center gap-3 p-7 text-center">
      <BookOpen :size="48" class="shrink-0 text-muted opacity-60" />
      <p class="text-lead text-muted">{{ emptySentence }}</p>
    </div>
  </main>
</template>
