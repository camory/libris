<script setup lang="ts">
import { Pencil, ScanBarcode, Search, X } from "@lucide/vue";
import {
  computed,
  inject,
  nextTick,
  onBeforeUnmount,
  onMounted,
  ref,
  shallowRef,
  useTemplateRef,
} from "vue";
import { useI18n } from "vue-i18n";
import { barcodeScannerKey } from "../../../application/BarcodeScanner";
import { authorsApiKey } from "../../../application/AuthorsApi";
import { beeperKey } from "../../../application/Beeper";
import { beepSettingKey } from "../../../application/BeepSetting";
import { bookshelfApiKey } from "../../../application/BookshelfApi";
import { catalogueApiKey } from "../../../application/CatalogueApi";
import { copiesApiKey } from "../../../application/CopiesApi";
import { isbnApiKey } from "../../../application/IsbnApi";
import { meApiKey } from "../../../application/MeApi";
import { readingsApiKey } from "../../../application/ReadingsApi";
import { seriesApiKey } from "../../../application/SeriesApi";
import { tagsApiKey } from "../../../application/TagsApi";
import { useAddBookToBookshelf } from "../../../application/useAddBookToBookshelf";
import { useBeepAtEachRead } from "../../../application/useBeepAtEachRead";
import { useFindCatalogueEdition } from "../../../application/useFindCatalogueEdition";
import { useListNames } from "../../../application/useListNames";
import { useRemoveCopy } from "../../../application/useRemoveCopy";
import { useSetReading } from "../../../application/useSetReading";
import { useSetTags } from "../../../application/useSetTags";
import type { Copy } from "../../../domain/Copy";
import type { CoverCandidate } from "../../../domain/Cover";
import { Isbn } from "../../../domain/Isbn";
import type { HouseholdReading, ReadingChange } from "../../../domain/Reading";
import type { SourceEdition } from "../../../domain/SourceEdition";
import BusySpinner from "../../components/BusySpinner.vue";
import CardReading from "../../components/CardReading.vue";
import CardTags from "../../components/CardTags.vue";
import DockedButton from "../../components/DockedButton.vue";
import EditionForm from "../../components/EditionForm.vue";
import FailureMessage from "../../components/FailureMessage.vue";
import IconButton from "../../components/IconButton.vue";
import SourceEditionCard from "../../components/SourceEditionCard.vue";
import SourceEditionCardSkeleton from "../../components/SourceEditionCardSkeleton.vue";

const { t } = useI18n();
const isbnApi = inject(isbnApiKey)!;
const barcodeScanner = inject(barcodeScannerKey)!;
const beeper = inject(beeperKey)!;
const beepSetting = inject(beepSettingKey)!;
const { beep, tap } = useBeepAtEachRead(beeper, beepSetting);
const meApi = inject(meApiKey)!;
const bookshelfApi = inject(bookshelfApiKey)!;
const copiesApi = inject(copiesApiKey)!;
const catalogueApi = inject(catalogueApiKey)!;
const readingsApi = inject(readingsApiKey)!;
const tagsApi = inject(tagsApiKey)!;
const { names: tagNames, list: listTagNames } = useListNames(() =>
  tagsApi.names(),
);
const seriesApi = inject(seriesApiKey)!;
const { names: seriesNames, list: listSeriesNames } = useListNames(() =>
  seriesApi.names(),
);
const authorsApi = inject(authorsApiKey)!;
const { names: authorNames, list: listAuthorNames } = useListNames(() =>
  authorsApi.names(),
);

const typed = ref("");
const message = ref<string>();
const refused = computed(() => message.value === "isbn.invalid");
const edition = ref<SourceEdition>();
const unknownIsbn13 = ref<string>();
const held = ref(false);
const editing = ref(false);
const copies = ref<Copy[]>([]);
const covers = ref<CoverCandidate[]>([]);
const coverSource = ref<string | null>(null);
const sent = ref<SourceEdition>();
const sentCoverSource = ref<string | null>(null);
const sentCovers = computed(() =>
  covers.value.filter(({ source }) => source === sentCoverSource.value),
);
const shownIsbn13 = computed(
  () => edition.value?.isbn13 ?? unknownIsbn13.value,
);
const searching = ref(false);
const addBookToBookshelf = shallowRef(
  useAddBookToBookshelf(meApi, bookshelfApi),
);
const addState = computed(() => addBookToBookshelf.value.state.value);
const adding = computed(() => addState.value.status === "adding");
const failed = computed(() => addState.value.status === "notAdded");
const busy = computed(() => searching.value || adding.value);
const shownCopies = computed(() =>
  addState.value.status === "added"
    ? [...copies.value, addState.value.copy]
    : copies.value,
);
const removeCopyFromCard = shallowRef(copyRemoval());
const removalState = computed(() => removeCopyFromCard.value.state.value);
const removing = computed(() => removalState.value.status === "removing");
const removalFailed = computed(
  () => removalState.value.status === "unavailable",
);
const findReadings = shallowRef(useFindCatalogueEdition(catalogueApi));
const setReading = shallowRef(useSetReading(readingsApi));
const setTags = shallowRef(useSetTags(tagsApi));
const bookOfCard = shallowRef(bookHolder());
const ouvrage = computed(() =>
  shownCopies.value.length > 0 ? bookOfCard.value.book.value : null,
);
const readingsFailed = computed(() => {
  const { status } = findReadings.value.state.value;
  return (
    (status === "unavailable" || status === "notFound") &&
    shownCopies.value.length > 0
  );
});
const reading = computed(() => setReading.value.state.value);
const tags = computed(() => setTags.value.state.value);
const scanning = ref(false);
const cameraRefused = ref(false);
const answerShown = computed(() => {
  if (scanning.value) {
    return null;
  }
  if (addState.value.status === "added" && sent.value) {
    return "added";
  }
  return editing.value || !edition.value ? "form" : "card";
});
const cardShown = computed(() => {
  if (answerShown.value === "added" && sent.value) {
    return { edition: sent.value, covers: sentCovers.value };
  }
  if (answerShown.value === "card" && edition.value) {
    return {
      edition: edition.value,
      covers: covers.value,
      shownSource: coverSource.value,
      disabled: adding.value,
      onCoverSource: (source: string | null) => {
        coverSource.value = source;
      },
    };
  }
  return null;
});
const canScan = ref(false);
const camera = useTemplateRef<HTMLVideoElement>("camera");

onMounted(async () => {
  canScan.value = await barcodeScanner.isAvailable();
  if (canScan.value) {
    await openCamera();
  }
});

onBeforeUnmount(() => barcodeScanner.stop());

async function openCamera() {
  beeper.ready();
  scanning.value = true;
  await nextTick();
  const scanned = await barcodeScanner.read(camera.value!);
  scanning.value = false;
  if (scanned.outcome === "read") {
    beep();
    typed.value = scanned.isbn13;
    await search();
  }
  return scanned;
}

async function toggleCamera() {
  if (busy.value) return;
  if (scanning.value) {
    barcodeScanner.stop();
    return;
  }
  cameraRefused.value = false;
  const scanned = await openCamera();
  if (scanned.outcome === "refused") {
    cameraRefused.value = true;
  }
}

async function search() {
  if (busy.value) return;
  if (scanning.value) {
    barcodeScanner.stop();
  }
  edition.value = undefined;
  unknownIsbn13.value = undefined;
  copies.value = [];
  covers.value = [];
  coverSource.value = null;
  addBookToBookshelf.value = useAddBookToBookshelf(meApi, bookshelfApi);
  removeCopyFromCard.value = copyRemoval();
  findReadings.value = useFindCatalogueEdition(catalogueApi);
  setReading.value = useSetReading(readingsApi);
  setTags.value = useSetTags(tagsApi);
  bookOfCard.value = bookHolder();
  const finding = findReadings.value;
  const setting = setReading.value;
  const tagging = setTags.value;
  const { book } = bookOfCard.value;
  sent.value = undefined;
  editing.value = false;
  message.value = undefined;
  cameraRefused.value = false;
  const isbn13 = Isbn.of(typed.value)?.digits ?? null;
  if (isbn13 === null) {
    message.value = "isbn.invalid";
    return;
  }
  void listSeriesNames();
  void listAuthorNames();
  searching.value = true;
  const answer = await isbnApi.lookUp(isbn13).catch(() => null);
  searching.value = false;
  if (answer === null) {
    message.value = "isbn.error";
    return;
  }
  if (answer.outcome === "found") {
    edition.value = answer.edition;
    held.value = answer.id !== null;
    copies.value = answer.copies;
    covers.value = answer.covers;
    if (answer.id !== null && answer.copies.length > 0) {
      book.value = { id: answer.id, household: answer.readings.household };
      setting.show(answer.readings.mine);
      await showTagsOf(answer.id, finding, tagging);
    }
  } else if (answer.type === "/problems/not-found") {
    unknownIsbn13.value = isbn13;
  } else {
    message.value = "isbn.error";
  }
}

async function showTagsOf(
  id: string,
  finding: typeof findReadings.value,
  tagging: typeof setTags.value,
) {
  await finding.find(id);
  const found = finding.state.value;
  if (found.status !== "found") return;
  tagging.show(found.tags);
}

function chooseOnCard(change: ReadingChange) {
  setReading.value.set(ouvrage.value!.id, change);
}

function putOnCard(name: string) {
  setTags.value.put(ouvrage.value!.id, name);
}

function removeFromCard(name: string) {
  setTags.value.remove(ouvrage.value!.id, name);
}

function copyRemoval() {
  const removal = useRemoveCopy(copiesApi, async (copyId) => {
    if (removeCopyFromCard.value === removal) dropRemovedCopy(copyId);
  });
  return removal;
}

function dropRemovedCopy(copyId: string) {
  copies.value = shownCopies.value.filter(({ id }) => id !== copyId);
  if (addState.value.status === "added" && sent.value) {
    edition.value = sent.value;
    covers.value = sentCovers.value;
    held.value = true;
    editing.value = false;
  }
  if (!adding.value) {
    addBookToBookshelf.value = useAddBookToBookshelf(meApi, bookshelfApi);
  }
}

async function send(edition: SourceEdition) {
  const isbn13 = shownIsbn13.value!;
  const addition = addBookToBookshelf.value;
  const finding = findReadings.value;
  const setting = setReading.value;
  const tagging = setTags.value;
  const { book } = bookOfCard.value;
  sent.value = edition;
  sentCoverSource.value = coverSource.value;
  await addition.add(edition, sentCoverSource.value);
  if (addition.state.value.status !== "added") return;
  const answer = await isbnApi.lookUp(isbn13).catch(() => null);
  if (
    answer?.outcome === "found" &&
    answer.id !== null &&
    shownCopies.value.length > 0
  )
    await showFoundOf(answer.id, finding, setting, tagging, book);
}

async function showFoundOf(
  id: string,
  finding: typeof findReadings.value,
  setting: typeof setReading.value,
  tagging: typeof setTags.value,
  book: typeof bookOfCard.value.book,
) {
  await finding.find(id);
  const found = finding.state.value;
  if (found.status !== "found") return;
  book.value = { id, household: found.readings.household };
  setting.show(found.readings.mine);
  tagging.show(found.tags);
}

function bookHolder() {
  return { book: ref<BookOfCard | null>(null) };
}

interface BookOfCard {
  id: string;
  household: HouseholdReading[];
}
</script>

<template>
  <main class="mx-auto flex min-h-full w-full max-w-120 flex-col px-5 pb-5">
    <header class="pt-5 pb-3">
      <h1 class="text-page-title" @click="tap($event.timeStamp)">
        {{ t("isbn.title") }}
      </h1>
      <p class="text-body text-muted">{{ t("isbn.hint") }}</p>
    </header>

    <div class="flex flex-col gap-2">
      <label class="text-label text-muted" for="isbn">
        {{ t("isbn.label") }}
      </label>
      <form class="flex gap-2" @submit.prevent="search">
        <div class="relative min-w-0 flex-1">
          <input
            id="isbn"
            v-model="typed"
            type="text"
            inputmode="numeric"
            :placeholder="t('isbn.placeholder')"
            class="h-[50px] w-full rounded-xl border-[1.5px] bg-surface pr-13 pl-3.5 text-field tabular-nums outline-none placeholder:text-muted"
            :class="
              refused ? 'border-danger' : 'border-border focus:border-accent'
            "
          />
          <IconButton
            :label="searching ? t('isbn.searching') : t('isbn.search')"
            :disabled="busy"
            class="absolute top-1/2 right-[3px] -translate-y-1/2"
            @click="search"
          >
            <BusySpinner v-if="searching" class="size-5.5" />
            <Search v-else :size="22" class="shrink-0" />
          </IconButton>
        </div>
        <button
          v-if="canScan"
          type="button"
          :aria-label="scanning ? t('isbn.closeCamera') : t('isbn.scan')"
          :disabled="busy"
          class="flex size-[50px] shrink-0 items-center justify-center rounded-xl"
          :class="
            scanning
              ? 'bg-accent text-white'
              : 'border-[1.5px] border-border bg-surface text-accent'
          "
          @click="toggleCamera"
        >
          <ScanBarcode :size="22" class="shrink-0" />
        </button>
      </form>
    </div>

    <FailureMessage
      v-if="cameraRefused"
      class="mt-5"
      :sentence="t('isbn.cameraRefused')"
    />

    <div
      v-if="scanning"
      class="relative mt-5 min-h-0 flex-1 overflow-hidden rounded-[14px] bg-border"
    >
      <video
        ref="camera"
        muted
        playsinline
        class="absolute inset-0 size-full object-cover"
      ></video>
      <div aria-hidden="true" class="pointer-events-none absolute inset-6">
        <span
          class="absolute top-0 left-0 size-8 rounded-tl-[14px] border-t-2 border-l-2 border-accent"
        ></span>
        <span
          class="absolute top-0 right-0 size-8 rounded-tr-[14px] border-t-2 border-r-2 border-accent"
        ></span>
        <span
          class="absolute bottom-0 left-0 size-8 rounded-bl-[14px] border-b-2 border-l-2 border-accent"
        ></span>
        <span
          class="absolute right-0 bottom-0 size-8 rounded-br-[14px] border-r-2 border-b-2 border-accent"
        ></span>
        <span class="absolute top-1/2 right-0 left-0 h-0.5 bg-accent"></span>
      </div>
    </div>

    <SourceEditionCardSkeleton v-if="searching" class="mt-5" />

    <div
      v-else-if="shownIsbn13"
      class="flex flex-col"
      :class="{ 'mt-5': !scanning }"
    >
      <KeepAlive :max="1">
        <EditionForm
          v-if="answerShown === 'form'"
          :isbn13="shownIsbn13"
          :edition="edition"
          :copies="shownCopies"
          :covers="covers"
          :held="held"
          action="add"
          :shown-source="coverSource"
          :busy="adding"
          :failed="failed"
          :series-names="seriesNames"
          :author-names="authorNames"
          @cover-source="coverSource = $event"
          @send="send($event)"
        >
          <template v-if="editing" #corner>
            <IconButton
              :label="t('isbn.cancelEdit')"
              :disabled="adding"
              @click="editing = false"
            >
              <X :size="22" class="shrink-0" />
            </IconButton>
          </template>
        </EditionForm>
        <SourceEditionCard
          v-else-if="cardShown"
          :key="answerShown!"
          v-bind="cardShown"
          :held="held"
          :copies="shownCopies"
          :removing="removing"
          :removal-failed="removalFailed"
          @remove="removeCopyFromCard.remove"
        >
          <template
            v-if="answerShown === 'card' && (!held || shownCopies.length === 0)"
            #corner
          >
            <IconButton
              :label="t('isbn.edit')"
              :disabled="adding"
              @click="editing = true"
            >
              <Pencil :size="22" class="shrink-0" />
            </IconButton>
          </template>
          <template v-if="reading && ouvrage" #reading>
            <CardReading
              :reading="reading.reading"
              :choosing="reading.choosing"
              :giving="reading.giving"
              :failed="reading.failed"
              :household="ouvrage.household"
              @choose="chooseOnCard({ state: $event })"
              @rate="chooseOnCard({ rating: $event })"
            />
            <CardTags
              v-if="tags"
              :tags="tags.tags"
              :putting="tags.putting"
              :removing="tags.removing"
              :failed="tags.failed"
              :names="tagNames"
              @put="putOnCard"
              @remove="removeFromCard"
              @open="listTagNames"
            />
          </template>
          <template v-else-if="readingsFailed" #reading>
            <FailureMessage :sentence="t('isbn.readingsError')" />
          </template>
        </SourceEditionCard>
      </KeepAlive>
      <DockedButton
        v-if="answerShown === 'card' && edition"
        action="add"
        :busy="adding"
        :failed="failed"
        @press="send(edition)"
      />
    </div>

    <FailureMessage v-if="message" class="mt-5" :sentence="t(message)" />
  </main>
</template>
