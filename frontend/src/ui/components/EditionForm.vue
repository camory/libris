<script setup lang="ts">
import { computed, nextTick, reactive, ref, useId } from "vue";
import { useI18n } from "vue-i18n";
import type { Copy } from "../../domain/Copy";
import type { CoverCandidate } from "../../domain/Cover";
import type { Edition } from "../../domain/Edition";
import {
  authorRefusalsOf,
  editionOf,
  refusalsOf,
  type AuthorRefusal,
  type EditionDraft,
  type Refusal,
  type Refusals,
} from "../../domain/EditionDraft";
import {
  authorsInOrder,
  type EditionAuthor,
  type EditionPreview,
  type Kind,
} from "../../domain/EditionPreview";
import { languageWord, languageWords } from "../../domain/Language";
import { nameStatus } from "../../domain/NameStatus";
import type { ScannedEdition } from "../../domain/ScannedEdition";
import type { SeriesNameKinds } from "../../domain/Series";
import { suggestionsFor } from "../../domain/Suggestion";
import AuthorBox from "./AuthorBox.vue";
import BookshelvesHolding from "./BookshelvesHolding.vue";
import CoverChoice from "./CoverChoice.vue";
import DockedButton from "./DockedButton.vue";
import FailureMessage from "./FailureMessage.vue";
import NameStatusWord from "./NameStatusWord.vue";
import SuggestionList from "./SuggestionList.vue";
import WishSquare from "./WishSquare.vue";

const props = defineProps<{
  isbn13: string | null;
  edition?: EditionPreview | Edition | ScannedEdition;
  copies: Copy[];
  covers: CoverCandidate[];
  held: boolean;
  action: "add" | "save";
  bookshelfName?: string;
  busy: boolean;
  failed: boolean;
  shownSource?: string | null;
  seriesNames: SeriesNameKinds[] | null;
  authorNames: string[] | null;
  wish?: { wished: boolean; sending: boolean; failed: boolean };
}>();

const emit = defineEmits<{
  coverSource: [source: string | null];
  send: [edition: EditionPreview<string | null>];
  wish: [edition: EditionPreview<string | null>];
  takeBack: [];
}>();

defineSlots<{ corner?: () => unknown }>();

const { t, locale } = useI18n();

const sending = computed(() => props.busy || !!props.wish?.sending);

const kinds: Kind[] = ["BOOK", "BD", "MANGA"];
const answered = props.edition;
const kind = ref<Kind>(answered?.kind ?? "BOOK");

const fields = [
  "title",
  "subtitle",
  "series",
  "volumeNumber",
  "collection",
  "publisher",
  "publicationYear",
  "language",
  "pageCount",
] as const;
type Field = (typeof fields)[number];
const volumeNumberAt = fields.indexOf("volumeNumber");
const numeric = new Set<string>([
  "volumeNumber",
  "publicationYear",
  "pageCount",
]);
const language = answered?.language ?? null;
const values = reactive<Record<Field, string>>({
  title: text(answered?.title),
  subtitle: text(answered?.subtitle),
  series: text(answered?.series?.name),
  volumeNumber: text(answered?.series?.volumeNumber),
  collection: text(answered?.collection),
  publisher: text(answered?.publisher),
  publicationYear: text(answered?.publicationYear),
  language: language === null ? "" : languageWord(language, locale.value),
  pageCount: text(
    answered && "pageCount" in answered ? answered.pageCount : null,
  ),
});
const summary = ref(text(answered?.summary));
let lastKey = 0;
const authors = ref(
  authorsInOrder(answered?.contributions ?? [], locale.value).map(keyed),
);
const offered = computed<Partial<Record<Field, string[]>>>(() => ({
  series: props.seriesNames?.map(({ name }) => name) ?? [],
  language: languageWords(locale.value),
}));
const suggesting = ref<Field | null>(null);
const chosen = ref(false);
const suggestions = computed(() => {
  const field = suggesting.value;
  return field && !chosen.value
    ? suggestionsFor(values[field], offered.value[field] ?? [], locale.value)
    : [];
});

const seriesStatus = computed(() =>
  nameStatus(
    values.series,
    props.seriesNames?.map(({ name }) => name) ?? null,
    locale.value,
  ),
);

function keyed(author: EditionAuthor) {
  lastKey += 1;
  return { key: lastKey, ...author };
}

function text(value: string | number | null | undefined) {
  return value == null ? "" : String(value);
}

function focused(field: Field) {
  if (!offered.value[field]) return;
  suggesting.value = field;
  chosen.value = false;
  if (field === "series") boxes.series?.scrollIntoView({ block: "start" });
}

function left(field: Field) {
  if (field === suggesting.value) suggesting.value = null;
}

function typed(field: Field) {
  if (field === suggesting.value) chosen.value = false;
}

function choose(field: Field, name: string) {
  values[field] = name;
  chosen.value = true;
}

async function addAuthor() {
  const author = keyed({ name: "", roles: ["WRITER"] });
  authors.value.push(author);
  await nextTick();
  authorBoxes.get(author.key)?.focusName();
}

function removeAuthor(key: number) {
  authors.value = authors.value.filter((author) => author.key !== key);
  addAuthorButton?.focus();
}

function keepBox(key: number, box: unknown) {
  if (box) authorBoxes.set(key, box as InstanceType<typeof AuthorBox>);
  else authorBoxes.delete(key);
}

function labelOf(field: Field) {
  return field === "volumeNumber"
    ? `isbn.form.volumeNumber.${kind.value}`
    : `isbn.form.${field}`;
}

function messageOf(refusal: Refusal) {
  return refusal === "withoutSeries"
    ? `isbn.form.refusal.withoutSeries.${kind.value}`
    : `isbn.form.refusal.${refusal}`;
}

const id = useId();
const refusals = ref<Refusals>({});
const authorRefusals = ref(new Map<number, AuthorRefusal | null>());
const boxes: Partial<Record<Field, HTMLInputElement>> = {};
const authorBoxes = new Map<number, InstanceType<typeof AuthorBox>>();
let addAuthorButton = null as HTMLButtonElement | null;

function send() {
  const edition = checkedEdition();
  if (edition) emit("send", edition);
}

function sendWish() {
  const edition = checkedEdition();
  if (edition) emit("wish", edition);
}

function checkedEdition() {
  const draft: EditionDraft = {
    kind: kind.value,
    ...values,
    summary: summary.value,
    authors: authors.value.map(({ name, roles }) => ({ name, roles })),
  };
  refusals.value = refusalsOf(draft, locale.value);
  const refused = authorRefusalsOf(draft.authors, locale.value);
  authorRefusals.value = new Map(
    authors.value.map(({ key }, index) => [key, refused[index] ?? null]),
  );
  if (focusFirstRefused(refused)) return null;
  return editionOf(props.isbn13, draft, locale.value);
}

function focusFirstRefused(refused: (AuthorRefusal | null)[]) {
  const field = fields.find((each) => refusals.value[each]);
  const at = refused.findIndex((refusal) => refusal);
  const author = authors.value[at];
  if (field && (!author || fields.indexOf(field) <= volumeNumberAt)) {
    boxes[field]?.focus();
    boxes[field]?.scrollIntoView({ block: "center" });
    return true;
  }
  if (!author) return false;
  const box = authorBoxes.get(author.key);
  if (refused[at] === "twice") box?.focusName();
  else box?.focusRoles();
  return true;
}
</script>

<template>
  <div class="flex flex-col">
    <form
      class="flex flex-col gap-3.5 rounded-[14px] border border-border bg-surface p-4"
    >
      <div class="flex gap-3.5">
        <CoverChoice
          :covers="covers"
          :title="edition?.title ?? ''"
          :held="held"
          :disabled="sending"
          :shown-source="shownSource"
          @cover-source="emit('coverSource', $event)"
        />
        <div class="flex min-w-0 flex-1 justify-end gap-2">
          <div
            v-if="isbn13 !== null"
            class="flex min-w-0 flex-1 flex-col gap-1.5"
          >
            <p class="text-label text-muted">{{ t("isbn.card.isbn") }}</p>
            <p class="text-body tabular-nums">{{ isbn13 }}</p>
          </div>
          <slot name="corner" />
        </div>
      </div>

      <BookshelvesHolding :copies="copies" without-trash />

      <div
        class="flex h-11 rounded-xl border-[1.5px] border-border bg-surface p-0.5"
      >
        <label
          v-for="each in kinds"
          :key="each"
          class="flex flex-1 items-center justify-center rounded-[10px] text-button text-muted has-checked:bg-accent has-checked:text-white"
        >
          <input
            v-model="kind"
            type="radio"
            name="kind"
            :value="each"
            :disabled="sending"
            class="sr-only"
          />
          {{ t(`isbn.form.kind.${each}`) }}
        </label>
      </div>

      <template v-for="field in fields" :key="field">
        <div class="flex flex-col gap-2">
          <label class="text-label text-muted" :for="`${id}-${field}`">
            {{ t(labelOf(field)) }}
          </label>
          <div class="relative">
            <input
              :id="`${id}-${field}`"
              :ref="(box) => (boxes[field] = box as HTMLInputElement)"
              v-model="values[field]"
              type="text"
              :disabled="sending"
              :inputmode="numeric.has(field) ? 'numeric' : undefined"
              :aria-invalid="refusals[field] ? 'true' : undefined"
              @focus="focused(field)"
              @blur="left(field)"
              @input="typed(field)"
              class="h-[50px] w-full rounded-xl border-[1.5px] border-border bg-surface px-3.5 text-field outline-none focus:border-accent aria-invalid:border-danger"
              :class="{
                'scroll-mt-28': field === 'series',
                'pr-32': field === 'series' && seriesStatus,
              }"
            />
            <NameStatusWord
              v-if="field === 'series' && seriesStatus"
              :status="seriesStatus"
              :word="t(`isbn.form.seriesNameStatus.${seriesStatus}`)"
              class="pointer-events-none absolute inset-y-0 right-3.5"
            />
          </div>
          <SuggestionList
            v-if="field === suggesting && suggestions.length"
            :suggestions="suggestions"
            class="-mt-1"
            @choose="choose(field, $event)"
          />
          <FailureMessage
            v-if="refusals[field]"
            :sentence="t(messageOf(refusals[field]))"
          />
        </div>
        <div v-if="field === 'volumeNumber'" class="flex flex-col gap-2">
          <p class="text-label text-muted">
            {{ t("isbn.form.authors.label") }}
          </p>
          <div v-if="authors.length" class="flex flex-col gap-3.5">
            <AuthorBox
              v-for="author in authors"
              :key="author.key"
              :ref="(box) => keepBox(author.key, box)"
              v-model:name="author.name"
              v-model:roles="author.roles"
              :kind="kind"
              :disabled="sending"
              :author-names="authorNames"
              :refusal="authorRefusals.get(author.key)"
              @remove="removeAuthor(author.key)"
            />
          </div>
          <button
            :ref="(button) => (addAuthorButton = button as HTMLButtonElement)"
            type="button"
            :disabled="sending"
            class="-ml-3 h-11 self-start px-3 text-button text-accent"
            @click="addAuthor"
          >
            {{ t("isbn.form.authors.add") }}
          </button>
        </div>
      </template>

      <div class="flex flex-col gap-2">
        <label class="text-label text-muted" :for="`${id}-summary`">
          {{ t("isbn.form.summary") }}
        </label>
        <textarea
          :id="`${id}-summary`"
          v-model="summary"
          rows="3"
          :disabled="sending"
          class="field-sizing-content min-h-[calc(3lh+27px)] w-full resize-none rounded-xl border-[1.5px] border-border bg-surface px-3.5 py-3 text-field outline-none focus:border-accent"
        ></textarea>
      </div>
    </form>
    <DockedButton
      :action="action"
      :bookshelf-name="bookshelfName"
      :busy="busy"
      :disabled="wish?.sending"
      :failed="failed"
      :wish-failed="wish?.failed"
      @press="send"
    >
      <WishSquare
        v-if="wish"
        :wished="wish.wished"
        :busy="wish.sending"
        :disabled="busy"
        @press="wish.wished ? emit('takeBack') : sendWish()"
      />
    </DockedButton>
  </div>
</template>
