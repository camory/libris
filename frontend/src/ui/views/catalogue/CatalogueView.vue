<script setup lang="ts">
import { BookOpen, X } from "@lucide/vue";
import {
  computed,
  inject,
  onUnmounted,
  ref,
  shallowRef,
  useTemplateRef,
  watch,
} from "vue";
import { useI18n } from "vue-i18n";
import { useRouter } from "vue-router";
import { bookshelvesApiKey } from "../../../application/BookshelvesApi";
import { catalogueApiKey } from "../../../application/CatalogueApi";
import { meApiKey } from "../../../application/MeApi";
import { searchApiKey } from "../../../application/SearchApi";
import { useBrowseCatalogue } from "../../../application/useBrowseCatalogue";
import { useListBookshelfChoices } from "../../../application/useListBookshelfChoices";
import { useSearchCatalogue } from "../../../application/useSearchCatalogue";
import type { Edition } from "../../../domain/Edition";
import {
  bookshelfChosen,
  readerBookshelvesInOrder,
} from "../../../domain/ReaderBookshelf";
import { searchQueryOf } from "../../../domain/SearchQuery";
import { tagNameOf } from "../../../domain/Tag";
import CatalogueRow from "../../components/CatalogueRow.vue";
import CatalogueRowSkeleton from "../../components/CatalogueRowSkeleton.vue";
import CatalogueSwitch from "../../components/CatalogueSwitch.vue";
import ChoiceLine from "../../components/ChoiceLine.vue";
import FailureMessage from "../../components/FailureMessage.vue";
import IconButton from "../../components/IconButton.vue";
import SearchField from "../../components/SearchField.vue";

const props = withDefaults(
  defineProps<{ query?: string; tag?: string; bookshelfId?: string }>(),
  {
    query: "",
    tag: "",
    bookshelfId: "",
  },
);

const { t, locale } = useI18n();
const catalogueApi = inject(catalogueApiKey)!;
const { state: bookshelvesState, list: listBookshelves } =
  useListBookshelfChoices(inject(meApiKey)!, inject(bookshelvesApiKey)!);
const tagName = computed(() => tagNameOf(props.tag));
const catalogue = shallowRef(browseOf(tagName.value));
const state = computed(() => catalogue.value.state.value);
const {
  state: searchState,
  search,
  searchMore,
} = useSearchCatalogue(inject(searchApiKey)!);
const router = useRouter();
const searchText = ref(props.query);
let lastAsked = props.query;
const arriving = ref(
  tagName.value === null && searchQueryOf(props.query) !== null,
);
watch(searchState, () => (arriving.value = false));

const namedBookshelfId = ref(props.bookshelfId);
const chosenBookshelfId = computed(() => {
  if (tagName.value !== null || bookshelvesState.value.status !== "listed")
    return "";
  const { readerBookshelves } = bookshelvesState.value;
  return bookshelfChosen(namedBookshelfId.value, readerBookshelves)?.id ?? "";
});
const bookshelfChoices = computed(() => {
  if (bookshelvesState.value.status !== "listed") return [];
  const { reader, readerBookshelves } = bookshelvesState.value;
  if (readerBookshelves.length < 2) return [];
  return [
    { id: "", words: t("catalogue.bookshelf.every") },
    ...readerBookshelvesInOrder(
      readerBookshelves,
      reader.defaultBookshelf.id,
      locale.value,
    ).map(({ id, name }) => ({ id, words: name })),
  ].map((choice) => ({
    ...choice,
    chosen: choice.id === chosenBookshelfId.value,
  }));
});
const chosenBookshelf = computed(
  () => bookshelfChoices.value.find(({ chosen }) => chosen)?.words ?? "",
);

let askedBookshelfId = "";
watch(bookshelvesState, narrowToTheChoice);

function narrowToTheChoice() {
  if (chosenBookshelfId.value === askedBookshelfId) return;
  listTheChoice();
  searchTheWords();
}

function listTheChoice() {
  askedBookshelfId = chosenBookshelfId.value;
  void catalogue.value.narrowTo(askedBookshelfId || undefined);
}

function searchTheWords() {
  void search(lastAsked, chosenBookshelfId.value || undefined);
}

watch(
  [() => props.query, () => props.bookshelfId, tagName],
  ([query, bookshelfId, tag], [queryBefore, bookshelfIdBefore, tagBefore]) => {
    const otherTag = tag !== tagBefore;
    if (otherTag || bookshelfId !== bookshelfIdBefore)
      namedBookshelfId.value = bookshelfId;
    const otherWords = query !== queryBefore && query !== lastAsked;
    if (otherWords) {
      lastAsked = query;
      searchText.value = query;
    }
    if (otherTag) {
      catalogue.value = browseOf(tag);
      askedBookshelfId = "";
    }
    const otherBookshelf = chosenBookshelfId.value !== askedBookshelfId;
    if (otherTag || otherBookshelf) listTheChoice();
    if (otherWords || otherBookshelf) searchTheWords();
  },
);

function browseOf(tag: string | null) {
  return useBrowseCatalogue(catalogueApi, tag ?? undefined);
}

async function chooseBookshelf(bookshelfId: string) {
  namedBookshelfId.value = bookshelfId;
  await writeTheAddress();
  narrowToTheChoice();
}

function writeTheAddress() {
  const bookshelfId = namedBookshelfId.value;
  return router.replace({
    path: "/catalogue",
    query: {
      ...(lastAsked === "" ? {} : { q: lastAsked }),
      ...(bookshelfId === "" ? {} : { bibliotheque: bookshelfId }),
    },
  });
}

function searchFor(text: string) {
  lastAsked = searchQueryOf(text) ?? "";
  void writeTheAddress();
  searchTheWords();
}

function showAll() {
  void router.replace("/catalogue");
}

interface Answer {
  sentence?: string;
  label?: string;
  editions?: Edition[];
  loadingMore?: boolean;
  error?: string;
}

const answer = computed<Answer>(() => {
  const shown = searchState.value;
  switch (shown.status) {
    case "found":
      return {
        sentence: undefined,
        label: undefined,
        editions: shown.editions,
        loadingMore: shown.loadingMore,
      };
    case "near":
      return {
        ...saidNear(shown.query, shown.bookshelfId),
        editions: shown.editions,
        loadingMore: shown.loadingMore,
      };
    case "nothing":
      return {
        sentence: saidNoMatch(shown.query, shown.bookshelfId),
        label: undefined,
        editions: [],
      };
    case "unavailable":
      return {
        ...(shown.near ? saidNear(shown.query, shown.bookshelfId) : {}),
        editions: shown.editions,
        error: t("catalogue.search.error"),
      };
    default:
      return {
        sentence: saidUncarried(),
        label: undefined,
        editions: undefined,
      };
  }
});

function saidNear(query: string, bookshelfId?: string) {
  return {
    sentence: saidNoMatch(query, bookshelfId),
    label: t("catalogue.search.near"),
  };
}

function saidNoMatch(query: string, bookshelfId?: string) {
  const name = bookshelfNamed(bookshelfId);
  return name === undefined
    ? t("catalogue.search.nothing", { query })
    : t("catalogue.bookshelf.nothing", { query, name });
}

function bookshelfNamed(bookshelfId?: string) {
  return bookshelfChoices.value.find(({ id }) => id === bookshelfId)?.words;
}

function saidUncarried() {
  return tagName.value !== null && state.value.status === "empty"
    ? t("catalogue.search.nothing", { query: tagName.value })
    : undefined;
}

const message = computed(() => {
  if (answer.value.editions !== undefined) return answer.value.error;
  return state.value.status === "unavailable"
    ? t("catalogue.error")
    : undefined;
});

function rowsShown(): Edition[] {
  if (answer.value.editions !== undefined) return answer.value.editions;
  return "editions" in state.value ? state.value.editions : [];
}

const emptyBookshelf = computed(() => {
  const shown = state.value;
  return shown.status === "empty"
    ? bookshelfNamed(shown.bookshelfId)
    : undefined;
});
const emptySentence = computed(() => {
  if (state.value.status !== "empty" || tagName.value !== null)
    return undefined;
  if (emptyBookshelf.value === undefined) return t("catalogue.empty");
  return answer.value.editions === undefined
    ? t("catalogue.bookshelf.empty", { name: emptyBookshelf.value })
    : undefined;
});

const rows = useTemplateRef("rows");
const observer = new IntersectionObserver((entries) => {
  if (entries.some((entry) => entry.isIntersecting)) void growTheList();
});
let lastRow: Element | null = null;

function growTheList() {
  return answer.value.editions === undefined
    ? catalogue.value.browse()
    : searchMore();
}

watch(
  [state, searchState],
  () => {
    const row = rows.value?.lastElementChild ?? null;
    if (row === null || row === lastRow) return;
    if (lastRow !== null) observer.unobserve(lastRow);
    observer.observe(row);
    lastRow = row;
  },
  { flush: "post" },
);
onUnmounted(() => observer.disconnect());

void listBookshelves();
void catalogue.value.browse();
if (tagName.value === null) void search(props.query);
</script>

<template>
  <main class="mx-auto flex min-h-full w-full max-w-120 flex-col px-5 pb-5">
    <header class="pt-5 pb-3">
      <h1 class="text-page-title">{{ t("catalogue.title") }}</h1>
      <p class="text-body text-muted">{{ t("catalogue.hint") }}</p>
    </header>
    <div v-if="tagName !== null" class="mb-5 flex items-center justify-between">
      <p class="text-row-title">
        {{ t("catalogue.tag.shown", { name: tagName }) }}
      </p>
      <IconButton :label="t('catalogue.tag.all')" @click="showAll">
        <X :size="22" />
      </IconButton>
    </div>
    <template v-else>
      <ChoiceLine
        v-if="bookshelfChoices.length > 0"
        class="mb-5"
        :name="t('catalogue.bookshelf.name')"
        :chosen="chosenBookshelf"
        :choices="bookshelfChoices"
        @choose="chooseBookshelf"
      />
      <CatalogueSwitch class="mb-5" />
      <SearchField
        v-if="state.status !== 'empty' || emptyBookshelf !== undefined"
        v-model="searchText"
        :label="t('catalogue.search.label')"
        :placeholder="t('catalogue.search.placeholder')"
        class="mb-5"
        @search="searchFor"
      />
    </template>

    <div
      v-if="
        arriving ||
        (state.status === 'loading' && answer.editions === undefined)
      "
      class="divide-y divide-border overflow-hidden rounded-[14px] border border-border bg-surface"
    >
      <CatalogueRowSkeleton v-for="row in 5" :key="row" />
    </div>
    <div
      v-else-if="emptySentence"
      class="flex flex-col items-center gap-3 p-7 text-center"
    >
      <BookOpen :size="48" class="shrink-0 text-muted opacity-60" />
      <p class="text-lead text-muted">{{ emptySentence }}</p>
    </div>
    <template v-else>
      <p v-if="answer.sentence" class="text-lead text-muted">
        {{ answer.sentence }}
      </p>
      <h2 v-if="answer.label" class="mt-5 pb-2 text-label text-muted">
        {{ answer.label }}
      </h2>
      <div
        v-if="rowsShown().length > 0"
        class="divide-y divide-border overflow-hidden rounded-[14px] border border-border bg-surface"
      >
        <ul
          ref="rows"
          :aria-label="answer.label"
          class="divide-y divide-border"
        >
          <li v-for="edition in rowsShown()" :key="edition.id">
            <CatalogueRow :edition="edition" />
          </li>
        </ul>
        <template
          v-if="
            answer.editions === undefined
              ? state.status === 'loadingMore'
              : answer.loadingMore
          "
        >
          <CatalogueRowSkeleton v-for="row in 2" :key="row" />
        </template>
      </div>
      <FailureMessage
        v-if="message"
        :class="{ 'mt-5': rowsShown().length > 0 }"
        :sentence="message"
      />
    </template>
  </main>
</template>
