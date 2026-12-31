<script setup lang="ts">
import { Camera, Pencil, ScanBarcode, Search, X } from "@lucide/vue";
import {
  computed,
  inject,
  nextTick,
  onBeforeUnmount,
  onMounted,
  ref,
  shallowRef,
  useTemplateRef,
  watch,
} from "vue";
import { useI18n } from "vue-i18n";
import {
  barcodeScannerKey,
  type ReadAnswer,
} from "../../../application/BarcodeScanner";
import { authorsApiKey } from "../../../application/AuthorsApi";
import { beeperKey } from "../../../application/Beeper";
import { beepSettingKey } from "../../../application/BeepSetting";
import { bookshelfApiKey } from "../../../application/BookshelfApi";
import { copiesApiKey } from "../../../application/CopiesApi";
import { isbnApiKey } from "../../../application/IsbnApi";
import { meApiKey } from "../../../application/MeApi";
import { phoneCameraKey } from "../../../application/PhoneCamera";
import { photoScanApiKey } from "../../../application/PhotoScanApi";
import { readingsApiKey } from "../../../application/ReadingsApi";
import { seriesApiKey } from "../../../application/SeriesApi";
import { tagsApiKey } from "../../../application/TagsApi";
import { useAddCopyOfHeldEdition } from "../../../application/useAddCopyOfHeldEdition";
import { useAddCopyToBookshelf } from "../../../application/useAddCopyToBookshelf";
import { useBeepAtEachRead } from "../../../application/useBeepAtEachRead";
import { useListNames } from "../../../application/useListNames";
import { useRemoveCopy } from "../../../application/useRemoveCopy";
import { useScanPhotos } from "../../../application/useScanPhotos";
import { useSetReading } from "../../../application/useSetReading";
import { useSetTags } from "../../../application/useSetTags";
import { useTakeBackWish } from "../../../application/useTakeBackWish";
import { useTakePhotos } from "../../../application/useTakePhotos";
import { useWishEdition } from "../../../application/useWishEdition";
import { useWishHeldEdition } from "../../../application/useWishHeldEdition";
import { wishesApiKey } from "../../../application/WishesApi";
import type { Copy } from "../../../domain/Copy";
import type { CoverCandidate } from "../../../domain/Cover";
import type { CurrentReader } from "../../../domain/CurrentReader";
import type { EditionPreview } from "../../../domain/EditionPreview";
import { Isbn } from "../../../domain/Isbn";
import type {
  EditionReadings,
  ReaderReading,
  ReadingChange,
} from "../../../domain/Reading";
import type { ScannedEdition } from "../../../domain/ScannedEdition";
import type { Tag } from "../../../domain/Tag";
import type { EditionWishes } from "../../../domain/Wish";
import BusySpinner from "../../components/BusySpinner.vue";
import CardReading from "../../components/CardReading.vue";
import CardTags from "../../components/CardTags.vue";
import DockedButton from "../../components/DockedButton.vue";
import DockedLine from "../../components/DockedLine.vue";
import EditionForm from "../../components/EditionForm.vue";
import EditionPreviewCard from "../../components/EditionPreviewCard.vue";
import EditionPreviewCardSkeleton from "../../components/EditionPreviewCardSkeleton.vue";
import FailureMessage from "../../components/FailureMessage.vue";
import IconButton from "../../components/IconButton.vue";
import PhotoBlock from "../../components/PhotoBlock.vue";
import WayInSquare from "../../components/WayInSquare.vue";
import WishQuestion from "../../components/WishQuestion.vue";
import WishSquare from "../../components/WishSquare.vue";

const { t } = useI18n();
const isbnApi = inject(isbnApiKey)!;
const barcodeScanner = inject(barcodeScannerKey)!;
const beeper = inject(beeperKey)!;
const beepSetting = inject(beepSettingKey)!;
const { beep, tap } = useBeepAtEachRead(beeper, beepSetting);
const meApi = inject(meApiKey)!;
const bookshelfApi = inject(bookshelfApiKey)!;
const copiesApi = inject(copiesApiKey)!;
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
const wishesApi = inject(wishesApiKey)!;
const phoneCamera = inject(phoneCameraKey)!;
const takePhotos = shallowRef(useTakePhotos(phoneCamera));
const photos = computed(() => takePhotos.value.photos.value);
const photoScanApi = inject(photoScanApiKey)!;
const scanPhotos = shallowRef(useScanPhotos(photoScanApi));
const scanState = computed(() => scanPhotos.value.state.value);
const photoScanRunning = computed(() => scanState.value.status === "scanning");
const photoScanFailure = computed(() =>
  scanState.value.status === "failed" ? scanState.value.failure : null,
);

watch(photos, () => {
  if (scanState.value.status === "failed")
    scanPhotos.value = useScanPhotos(photoScanApi);
});

const typed = ref("");
const message = ref<string>();
const refused = computed(() => message.value === "isbn.invalid");
const edition = ref<EditionPreview<string | null>>();
const scanned = ref<ScannedEdition>();
const scans = ref(0);
const formIsbn13 = ref<string>();
const editionId = ref<string | null>(null);
const held = computed(() => editionId.value !== null);
const heldFromPhotos = ref(false);
const editing = ref(false);
const copies = ref<Copy[]>([]);
const covers = ref<CoverCandidate[]>([]);
const wishes = ref<EditionWishes>();
const wished = computed(() => !!wishes.value?.mine);
const coverSource = ref<string | null>(null);
const addedEditionId = ref<string>();
const storedEditionId = ref<string>();
const shownIsbn13 = computed(
  () => edition.value?.isbn13 ?? formIsbn13.value,
);
const searching = ref(false);
const addCopyToBookshelf = shallowRef(
  useAddCopyToBookshelf(meApi, bookshelfApi),
);
const addState = computed(() => addCopyToBookshelf.value.state.value);
const addCopyOfHeldEdition = shallowRef(
  useAddCopyOfHeldEdition(meApi, bookshelfApi),
);
const addHeldState = computed(() => addCopyOfHeldEdition.value.state.value);
const adding = computed(
  () =>
    addState.value.status === "adding" ||
    addHeldState.value.status === "adding",
);
const failed = computed(
  () =>
    addState.value.status === "notAdded" ||
    addHeldState.value.status === "notAdded",
);
const busy = computed(
  () =>
    searching.value ||
    adding.value ||
    sendingWish.value ||
    photoScanRunning.value,
);
const removeCopyFromCard = shallowRef(copyRemoval());
const removalState = computed(() => removeCopyFromCard.value.state.value);
const removing = computed(() => removalState.value.status === "removing");
const removalFailed = computed(
  () => removalState.value.status === "unavailable",
);
const setReading = shallowRef(useSetReading(readingsApi));
const setTags = shallowRef(useSetTags(tagsApi));
const wishEdition = shallowRef(useWishEdition(wishesApi));
const wishState = computed(() => wishEdition.value.state.value);
const wishHeldEdition = shallowRef(useWishHeldEdition(wishesApi));
const wishHeldState = computed(() => wishHeldEdition.value.state.value);
const takeBackWish = shallowRef(useTakeBackWish(wishesApi));
const takeBackState = computed(() => takeBackWish.value.state.value);
const sendingWish = computed(
  () =>
    wishState.value.status === "wishing" ||
    wishHeldState.value.status === "wishing" ||
    takeBackState.value.status === "takingBack",
);
const wishFailed = computed(
  () =>
    wishState.value.status === "notWished" ||
    wishHeldState.value.status === "notWished" ||
    takeBackState.value.status === "notTakenBack",
);
const askingToWish = ref(false);
const editionOfCard = shallowRef(editionHolder());
const shownEdition = computed(() =>
  copies.value.length > 0 ? editionOfCard.value.edition.value : null,
);
const reading = computed(() => setReading.value.state.value);
const tags = computed(() => setTags.value.state.value);
const scanning = ref(false);
const cameraRefused = ref(false);
const photosOpen = ref(false);
const answerAway = computed(() => scanning.value || photosOpen.value);
const answerShown = computed(() =>
  answerAway.value ? null : answerUnderField.value,
);
const answerUnderField = computed(() =>
  editing.value || !edition.value ? "form" : "card",
);
const canScan = ref(false);
const reader = ref<CurrentReader>();
const camera = useTemplateRef<HTMLVideoElement>("camera");

meApi.currentReader().then((current) => {
  reader.value = current;
});

onMounted(async () => {
  canScan.value = await barcodeScanner.isAvailable();
  if (canScan.value && !photosOpen.value) {
    await openCamera();
  }
});

onBeforeUnmount(() => {
  barcodeScanner.stop();
  takePhotos.value.empty();
});

async function openCamera(): Promise<ReadAnswer> {
  beeper.ready();
  scanning.value = true;
  await nextTick();
  if (!scanning.value) return { outcome: "nothing" };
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
  photosOpen.value = false;
  const scanned = await openCamera();
  if (scanned.outcome === "refused") {
    cameraRefused.value = true;
  }
}

function togglePhotos() {
  if (busy.value) return;
  if (scanning.value) {
    barcodeScanner.stop();
    scanning.value = false;
  }
  photosOpen.value = !photosOpen.value;
}

async function search() {
  if (busy.value) return;
  if (scanning.value) {
    barcodeScanner.stop();
  }
  startOver();
  const card = cardHolders();
  const isbn13 = Isbn.of(typed.value)?.digits ?? null;
  if (isbn13 === null) {
    message.value = "isbn.invalid";
    return;
  }
  listNames();
  searching.value = true;
  const answer = await isbnApi.lookUp(isbn13).catch(() => null);
  searching.value = false;
  if (answer === null) {
    message.value = "isbn.error";
    return;
  }
  if (answer.outcome === "found") {
    showCard(card, answer);
  } else if (answer.type === "/problems/not-found") {
    formIsbn13.value = isbn13;
  } else {
    message.value = "isbn.error";
  }
}

function startOver() {
  photosOpen.value = false;
  edition.value = undefined;
  scanned.value = undefined;
  heldFromPhotos.value = false;
  formIsbn13.value = undefined;
  copies.value = [];
  covers.value = [];
  wishes.value = undefined;
  askingToWish.value = false;
  coverSource.value = null;
  forgetAdd();
  removeCopyFromCard.value = copyRemoval();
  setReading.value = useSetReading(readingsApi);
  setTags.value = useSetTags(tagsApi);
  wishEdition.value = useWishEdition(wishesApi);
  wishHeldEdition.value = useWishHeldEdition(wishesApi);
  takeBackWish.value = useTakeBackWish(wishesApi);
  editionOfCard.value = editionHolder();
  addedEditionId.value = undefined;
  storedEditionId.value = undefined;
  editing.value = false;
  message.value = undefined;
  cameraRefused.value = false;
}

function forgetAdd() {
  addCopyToBookshelf.value = useAddCopyToBookshelf(meApi, bookshelfApi);
  addCopyOfHeldEdition.value = useAddCopyOfHeldEdition(meApi, bookshelfApi);
}

async function readPhotos() {
  const answer = await scanPhotos.value.scan(photos.value);
  if (answer?.outcome === "held") {
    startOver();
    const card = cardHolders();
    typed.value = answer.edition.isbn13;
    heldFromPhotos.value = true;
    scans.value += 1;
    showCard(card, answer);
    startPhotosAfresh();
    return;
  }
  if (answer?.outcome !== "scanned") return;
  const kept =
    answerUnderField.value === "form" && !held.value
      ? shownIsbn13.value
      : undefined;
  startOver();
  scans.value += 1;
  if (answer.scan.isbn13 !== null || kept === undefined)
    typed.value = answer.scan.isbn13 ?? "";
  formIsbn13.value = answer.scan.isbn13 ?? kept;
  scanned.value = answer.scan;
  editionId.value = null;
  covers.value = answer.covers;
  startPhotosAfresh();
  listNames();
}

function listNames() {
  void listSeriesNames();
  void listAuthorNames();
}

function startPhotosAfresh() {
  takePhotos.value.empty();
  takePhotos.value = useTakePhotos(phoneCamera);
}

function editionHolder() {
  return { edition: ref<EditionOfCard | null>(null) };
}

function cardHolders() {
  return {
    setting: setReading.value,
    tagging: setTags.value,
    edition: editionOfCard.value.edition,
  };
}

function showCard(card: ReturnType<typeof cardHolders>, answer: CardAnswer) {
  edition.value = answer.edition;
  editionId.value = answer.id;
  copies.value = answer.copies;
  covers.value = answer.covers;
  wishes.value = answer.wishes;
  if (answer.id !== null && answer.copies.length > 0)
    showOn(card, answer.id, answer);
}

function showOn(
  card: ReturnType<typeof cardHolders>,
  id: string,
  { readings, tags }: { readings: EditionReadings; tags: Tag[] },
) {
  card.edition.value = { id, others: readings.others };
  card.setting.show(readings.mine);
  card.tagging.show(tags);
}

function chooseOnCard(change: ReadingChange) {
  setReading.value.set(shownEdition.value!.id, change);
}

function putOnCard(name: string) {
  setTags.value.put(shownEdition.value!.id, name);
}

function removeFromCard(name: string) {
  setTags.value.remove(shownEdition.value!.id, name);
}

function copyRemoval() {
  const removal = useRemoveCopy(copiesApi, async (copyId) => {
    if (removeCopyFromCard.value === removal) dropRemovedCopy(copyId);
  });
  return removal;
}

function dropRemovedCopy(copyId: string) {
  copies.value = copies.value.filter(({ id }) => id !== copyId);
  askingToWish.value = false;
  if (addedEditionId.value !== undefined) {
    editionId.value = addedEditionId.value;
    addedEditionId.value = undefined;
  }
  if (!adding.value) forgetAdd();
}

async function send(sentEdition: EditionPreview<string | null>) {
  if (sendingWish.value) return;
  forgetFailedWish();
  const card = cardHolders();
  const sentCoverSource = coverSource.value;
  const answer = await addCopy(sentEdition, sentCoverSource);
  if (answer.status === "added") {
    heldFromPhotos.value = false;
    edition.value = sentEdition;
    editing.value = false;
    addedEditionId.value = answer.editionId;
    storedEditionId.value = answer.editionId;
    copies.value = [...copies.value, answer.copy];
    covers.value = covers.value.filter(
      ({ source }) => source === sentCoverSource,
    );
    coverSource.value = sentCoverSource;
    wishes.value = answer.wishes;
    showOn(card, answer.editionId, answer);
    startPhotosAfresh();
    scanPhotos.value = useScanPhotos(photoScanApi);
  }
}

function forgetFailedWish() {
  if (wishState.value.status === "notWished")
    wishEdition.value = useWishEdition(wishesApi);
  if (wishHeldState.value.status === "notWished")
    wishHeldEdition.value = useWishHeldEdition(wishesApi);
  if (takeBackState.value.status === "notTakenBack")
    takeBackWish.value = useTakeBackWish(wishesApi);
}

async function addCopy(
  sentEdition: EditionPreview<string | null>,
  sentCoverSource: string | null,
) {
  if (storedEditionId.value !== undefined) {
    const addition = addCopyOfHeldEdition.value;
    await addition.add(storedEditionId.value);
    return addition.state.value;
  }
  const addition = addCopyToBookshelf.value;
  await addition.add(sentEdition, sentCoverSource);
  return addition.state.value;
}

async function sendWish(sentEdition: EditionPreview<string | null>) {
  forgetFailedAdd();
  if (storedEditionId.value !== undefined) {
    await sendWishById(storedEditionId.value);
    return;
  }
  const wishing = wishEdition.value;
  await wishing.wish(sentEdition, coverSource.value);
  const answer = wishing.state.value;
  if (answer.status === "wished") {
    edition.value = sentEdition;
    editing.value = false;
    editionId.value = answer.editionId;
    storedEditionId.value = answer.editionId;
    wishes.value = answer.wishes;
  }
}

function forgetFailedAdd() {
  if (failed.value) forgetAdd();
}

async function sendWishById(id: string) {
  const wishing = wishHeldEdition.value;
  await wishing.wish(id);
  const answer = wishing.state.value;
  if (answer.status === "wished") {
    wishes.value = { mine: answer.wish, others: wishes.value?.others ?? [] };
  }
}

async function takeWishBack() {
  forgetFailedAdd();
  const takingBack = takeBackWish.value;
  await takingBack.takeBack(storedEditionId.value ?? editionId.value!);
  if (takingBack.state.value.status === "takenBack" && wishes.value) {
    wishes.value = { ...wishes.value, mine: null };
  }
}

async function confirmWish(edition: EditionPreview<string | null>) {
  await sendWish(edition);
  askingToWish.value = false;
}

async function tapWishSquare(edition: EditionPreview<string | null>) {
  if (adding.value || sendingWish.value) return;
  if (wished.value) await takeWishBack();
  else if (copies.value.length > 0) askingToWish.value = true;
  else await sendWish(edition);
}

interface EditionOfCard {
  id: string;
  others: ReaderReading[];
}

interface CardAnswer {
  id: string | null;
  edition: EditionPreview;
  copies: Copy[];
  covers: CoverCandidate[];
  readings: EditionReadings;
  tags: Tag[];
  wishes?: EditionWishes;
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
        <WayInSquare
          v-if="canScan"
          :label="scanning ? t('isbn.closeCamera') : t('isbn.scan')"
          :on="scanning"
          :disabled="busy"
          @click="toggleCamera"
        >
          <ScanBarcode :size="22" class="shrink-0" />
        </WayInSquare>
        <WayInSquare
          v-if="reader?.photoScanEnabled"
          :label="photosOpen ? t('isbn.closePhotos') : t('isbn.photograph')"
          :on="photosOpen"
          :disabled="busy"
          @click="togglePhotos"
        >
          <Camera :size="22" class="shrink-0" />
        </WayInSquare>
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

    <PhotoBlock
      v-if="photosOpen"
      class="mt-5"
      :photos="photos"
      :busy="photoScanRunning"
      :failure="photoScanFailure"
      @add="takePhotos.take"
      @remove="takePhotos.remove"
      @read="readPhotos"
    />

    <EditionPreviewCardSkeleton v-if="searching" class="mt-5" />

    <div
      v-else-if="shownIsbn13 || scanned"
      class="flex flex-col"
      :class="{ 'mt-5': !answerAway }"
    >
      <p
        v-if="heldFromPhotos && answerShown === 'card'"
        class="mb-2 text-body text-muted"
      >
        {{ t("isbn.alreadyHeld") }}
      </p>
      <KeepAlive :max="1">
        <EditionForm
          v-if="answerShown === 'form'"
          :key="scans"
          :isbn13="shownIsbn13 ?? null"
          :edition="edition ?? scanned"
          :copies="copies"
          :covers="covers"
          :held="held"
          action="add"
          :bookshelf-name="reader?.defaultBookshelf.name"
          :shown-source="coverSource"
          :busy="adding"
          :failed="failed"
          :series-names="seriesNames"
          :author-names="authorNames"
          :wish="{ wished, sending: sendingWish, failed: wishFailed }"
          @cover-source="coverSource = $event"
          @send="send($event)"
          @wish="sendWish($event)"
          @take-back="takeWishBack"
        >
          <template v-if="editing" #corner>
            <IconButton
              :label="t('isbn.cancelEdit')"
              :disabled="adding || sendingWish"
              @click="editing = false"
            >
              <X :size="22" class="shrink-0" />
            </IconButton>
          </template>
        </EditionForm>
        <EditionPreviewCard
          v-else-if="answerShown === 'card' && edition"
          :key="`${addedEditionId ?? 'card'}${scans}`"
          :edition="edition"
          :copies="copies"
          :covers="covers"
          :held="held"
          :wishes="wishes"
          :shown-source="coverSource"
          :disabled="adding || sendingWish"
          :removing="removing"
          :removal-failed="removalFailed"
          @cover-source="coverSource = $event"
          @remove="removeCopyFromCard.remove"
        >
          <template
            v-if="!storedEditionId && (!held || copies.length === 0)"
            #corner
          >
            <IconButton
              :label="t('isbn.edit')"
              :disabled="adding || sendingWish"
              @click="editing = true"
            >
              <Pencil :size="22" class="shrink-0" />
            </IconButton>
          </template>
          <template #reading>
            <template v-if="reading && shownEdition">
              <CardReading
                :reading="reading.reading"
                :choosing="reading.choosing"
                :giving="reading.giving"
                :failed="reading.failed"
                :others="shownEdition.others"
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
          </template>
        </EditionPreviewCard>
      </KeepAlive>
      <DockedLine v-if="answerShown === 'card' && edition && askingToWish">
        <WishQuestion
          :busy="sendingWish"
          @cancel="askingToWish = false"
          @confirm="confirmWish(edition)"
        />
      </DockedLine>
      <DockedButton
        v-else-if="answerShown === 'card' && edition"
        action="add"
        :bookshelf-name="reader?.defaultBookshelf.name"
        :busy="adding"
        :disabled="sendingWish"
        :failed="failed"
        :wish-failed="wishFailed"
        @press="send(edition)"
      >
        <WishSquare
          :wished="wished"
          :busy="sendingWish"
          :disabled="adding"
          @press="tapWishSquare(edition)"
        />
      </DockedButton>
    </div>

    <FailureMessage
      v-if="message && !answerAway"
      class="mt-5"
      :sentence="t(message)"
    />
  </main>
</template>
