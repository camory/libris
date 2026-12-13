<script setup lang="ts">
import { CirclePlus } from "@lucide/vue";
import { computed, inject, ref } from "vue";
import { useI18n } from "vue-i18n";
import { bookshelvesApiKey } from "../../../application/BookshelvesApi";
import { catalogueApiKey } from "../../../application/CatalogueApi";
import { meApiKey } from "../../../application/MeApi";
import { readingsApiKey } from "../../../application/ReadingsApi";
import { revisionKey } from "../../../application/Revision";
import {
  type ChooseDefaultState,
  useChooseDefaultBookshelf,
} from "../../../application/useChooseDefaultBookshelf";
import { useCreateBookshelf } from "../../../application/useCreateBookshelf";
import { useListCurrentReadings } from "../../../application/useListCurrentReadings";
import { useListLatestBooks } from "../../../application/useListLatestBooks";
import { useListReaderBookshelves } from "../../../application/useListReaderBookshelves";
import type { Book } from "../../../domain/Book";
import { membershipsInOrder } from "../../../domain/Membership";
import type { Reader } from "../../../domain/Reader";
import type { ReadingState } from "../../../domain/Reading";
import BookStrip from "../../components/BookStrip.vue";
import BookshelfRow from "../../components/BookshelfRow.vue";
import BookshelfRowSkeleton from "../../components/BookshelfRowSkeleton.vue";
import CatalogueRow from "../../components/CatalogueRow.vue";
import FailureMessage from "../../components/FailureMessage.vue";
import IconButton from "../../components/IconButton.vue";
import NewBookshelfRow from "../../components/NewBookshelfRow.vue";

const { t, locale } = useI18n();
const reader = ref<Reader>();
const naming = ref(false);
const allToRead = ref(false);

const meApi = inject(meApiKey)!;
const revision = inject(revisionKey)!;
const bookshelvesApi = inject(bookshelvesApiKey)!;
const readingsApi = inject(readingsApiKey)!;
const catalogueApi = inject(catalogueApiKey)!;
const { state, list } = useListReaderBookshelves(bookshelvesApi);
const { state: createState, create: createBookshelf } =
  useCreateBookshelf(bookshelvesApi);
const { state: chooseState, choose } =
  useChooseDefaultBookshelf(bookshelvesApi);
const { state: readingsState, list: listReadings } =
  useListCurrentReadings(readingsApi);
const { state: latestState, list: listLatest } =
  useListLatestBooks(catalogueApi);

const defaultBookshelfId = computed(
  () =>
    chooseState.value.defaultBookshelfId ?? reader.value?.defaultBookshelf.id,
);

const memberships = computed(() =>
  defaultBookshelfId.value && state.value.status === "listed"
    ? membershipsInOrder(
        [...state.value.memberships, ...createState.value.created],
        defaultBookshelfId.value,
        locale.value,
      )
    : null,
);

const createFailure = computed(() =>
  createState.value.status === "taken" ||
  createState.value.status === "unavailable"
    ? createState.value.status
    : undefined,
);

function isChoice(bookshelfId: string, status: ChooseDefaultState["status"]) {
  return (
    chooseState.value.status === status &&
    chooseState.value.bookshelfId === bookshelfId
  );
}

const firstToRead = 3;

function booksShown(books: Book[], readingState: ReadingState) {
  return readingState === "TO_READ" && !allToRead.value
    ? books.slice(0, firstToRead)
    : books;
}

function hidesSome(books: Book[], readingState: ReadingState) {
  return booksShown(books, readingState).length < books.length;
}

async function create(name: string) {
  await createBookshelf(name);
  if (createState.value.status === "created") naming.value = false;
}

meApi.currentReader().then((current) => {
  reader.value = current;
});
void list();
void listReadings();
void listLatest();
</script>

<template>
  <main class="mx-auto w-full max-w-120 px-5 pb-5">
    <header class="pt-5 pb-3">
      <h1 class="text-page-title">{{ t("home.title") }}</h1>
      <p v-if="reader" class="text-body text-muted">
        {{ t("home.greeting", { name: reader.displayName }) }}
      </p>
    </header>

    <div class="flex flex-col gap-5">
      <FailureMessage
        v-if="readingsState.status === 'unavailable'"
        :sentence="t('home.readings.error')"
      />
      <template v-else-if="readingsState.status === 'listed'">
        <template
          v-for="readingState in ['READING', 'TO_READ'] as const"
          :key="readingState"
        >
          <section
            v-if="readingsState.books[readingState].length > 0"
            class="flex flex-col"
          >
            <h2 class="pb-2 text-label text-muted">
              {{ t(`reading.state.${readingState}`) }}
            </h2>
            <div
              class="divide-y divide-border overflow-hidden rounded-[14px] border border-border bg-surface"
            >
              <ul
                :aria-label="t(`reading.state.${readingState}`)"
                class="divide-y divide-border"
              >
                <li
                  v-for="book in booksShown(
                    readingsState.books[readingState],
                    readingState,
                  )"
                  :key="book.id"
                >
                  <CatalogueRow :book="book" />
                </li>
              </ul>
            </div>
            <button
              v-if="hidesSome(readingsState.books[readingState], readingState)"
              type="button"
              class="-ml-3 h-11 self-start px-3 text-button text-accent"
              @click="allToRead = true"
            >
              {{ t("home.readings.seeAll") }}
            </button>
          </section>
        </template>
      </template>

      <BookStrip
        v-if="latestState.status === 'listed'"
        :label="t('home.latest.label')"
        :books="latestState.books"
      />

      <section>
        <div class="flex min-h-11 items-center justify-between pb-2">
          <h2 class="text-label text-muted">
            {{ t("home.bookshelves.label") }}
          </h2>
          <IconButton
            v-if="memberships && !naming"
            :label="t('home.bookshelves.new')"
            @click="naming = true"
          >
            <CirclePlus :size="22" />
          </IconButton>
        </div>
        <FailureMessage
          v-if="state.status === 'unavailable'"
          :sentence="t('home.bookshelves.error')"
        />
        <div
          v-else
          class="divide-y divide-border overflow-hidden rounded-[14px] border border-border bg-surface"
        >
          <ul
            v-if="memberships"
            :aria-label="t('home.bookshelves.label')"
            class="divide-y divide-border"
          >
            <li
              v-for="membership in memberships"
              :key="membership.bookshelf.id"
            >
              <BookshelfRow
                :membership="membership"
                :is-default="membership.bookshelf.id === defaultBookshelfId"
                :busy="isChoice(membership.bookshelf.id, 'choosing')"
                :locked="chooseState.status === 'choosing'"
                :failed="isChoice(membership.bookshelf.id, 'unavailable')"
                @choose="choose(membership.bookshelf.id)"
              />
            </li>
            <li v-if="naming">
              <NewBookshelfRow
                :creating="createState.status === 'creating'"
                :failure="createFailure"
                @create="create"
              />
            </li>
          </ul>
          <template v-else>
            <BookshelfRowSkeleton v-for="row in 3" :key="row" />
          </template>
        </div>
      </section>
    </div>

    <p class="mt-5 text-label text-muted">{{ revision }}</p>
  </main>
</template>
