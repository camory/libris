<script setup lang="ts">
import { Pencil, X } from "@lucide/vue";
import { computed, inject, ref, shallowRef, watch } from "vue";
import { useI18n } from "vue-i18n";
import { useRouter } from "vue-router";
import { authorsApiKey } from "../../../application/AuthorsApi";
import { bookshelfApiKey } from "../../../application/BookshelfApi";
import { catalogueApiKey } from "../../../application/CatalogueApi";
import { copiesApiKey } from "../../../application/CopiesApi";
import { editionsApiKey } from "../../../application/EditionsApi";
import { meApiKey } from "../../../application/MeApi";
import { readingsApiKey } from "../../../application/ReadingsApi";
import { seriesApiKey } from "../../../application/SeriesApi";
import { tagsApiKey } from "../../../application/TagsApi";
import { useAddCopyOfHeldEdition } from "../../../application/useAddCopyOfHeldEdition";
import { useFindCatalogueEdition } from "../../../application/useFindCatalogueEdition";
import { useListNames } from "../../../application/useListNames";
import { useRemoveCopy } from "../../../application/useRemoveCopy";
import { useSaveEdition } from "../../../application/useSaveEdition";
import { useSetReading } from "../../../application/useSetReading";
import { useSetTags } from "../../../application/useSetTags";
import { useTakeBackWish } from "../../../application/useTakeBackWish";
import { useWishHeldEdition } from "../../../application/useWishHeldEdition";
import { wishesApiKey } from "../../../application/WishesApi";
import type { CoverCandidate } from "../../../domain/Cover";
import type { CurrentReader } from "../../../domain/CurrentReader";
import type { EditionPreview } from "../../../domain/EditionPreview";
import type { EditionWishes } from "../../../domain/Wish";
import CardReading from "../../components/CardReading.vue";
import CardTags from "../../components/CardTags.vue";
import DockedButton from "../../components/DockedButton.vue";
import DockedLine from "../../components/DockedLine.vue";
import EditionForm from "../../components/EditionForm.vue";
import EditionPreviewCard from "../../components/EditionPreviewCard.vue";
import FailureMessage from "../../components/FailureMessage.vue";
import FindFailureMessage from "../../components/FindFailureMessage.vue";
import HeldEditionCardSkeleton from "../../components/HeldEditionCardSkeleton.vue";
import IconButton from "../../components/IconButton.vue";
import WishSquare from "../../components/WishSquare.vue";

const props = defineProps<{ id: string }>();

const { t } = useI18n();
const router = useRouter();
const { state, find, refresh, show } = useFindCatalogueEdition(
  inject(catalogueApiKey)!,
);
const seriesApi = inject(seriesApiKey)!;
const { names: seriesNames, list: listSeriesNames } = useListNames(() =>
  seriesApi.nameKinds(),
);
const authorsApi = inject(authorsApiKey)!;
const { names: authorNames, list: listAuthorNames } = useListNames(() =>
  authorsApi.names(),
);
const {
  state: reading,
  show: showReading,
  set: setReading,
} = useSetReading(inject(readingsApiKey)!);
const tagsApi = inject(tagsApiKey)!;
const { names: tagNames, list: listTagNames } = useListNames(() =>
  tagsApi.names(),
);
const {
  state: tags,
  show: showTags,
  put: putTag,
  remove: removeTag,
} = useSetTags(tagsApi);
const meApi = inject(meApiKey)!;
const reader = ref<CurrentReader>();
const bookshelfApi = inject(bookshelfApiKey)!;
const addCopyOfHeldEdition = shallowRef(
  useAddCopyOfHeldEdition(meApi, bookshelfApi),
);
const addState = computed(() => addCopyOfHeldEdition.value.state.value);
const adding = computed(() => addState.value.status === "adding");
const addFailed = computed(() => addState.value.status === "notAdded");
const wishes = ref<EditionWishes>();
const wished = computed(() => !!wishes.value?.mine);
const wishesApi = inject(wishesApiKey)!;
const wishHeldEdition = shallowRef(useWishHeldEdition(wishesApi));
const wishState = computed(() => wishHeldEdition.value.state.value);
const takeBackWish = shallowRef(useTakeBackWish(wishesApi));
const takeBackState = computed(() => takeBackWish.value.state.value);
const sendingWish = computed(
  () =>
    wishState.value.status === "wishing" ||
    takeBackState.value.status === "takingBack",
);
const wishFailed = computed(
  () =>
    wishState.value.status === "notWished" ||
    takeBackState.value.status === "notTakenBack",
);
const editing = ref(false);
const {
  state: saveState,
  save,
  reset: forgetSave,
} = useSaveEdition(inject(editionsApiKey)!);
const saving = computed(() => saveState.value.status === "saving");
const { state: removal, remove } = useRemoveCopy(
  inject(copiesApiKey)!,
  afterRemoval,
);

meApi.currentReader().then((current) => {
  reader.value = current;
});

async function afterRemoval(copyId: string) {
  forgetFailedWish();
  if (copiesLeft(copyId).length > 0) await refresh(props.id);
  else if (openedFromAnotherScreen()) await back();
  else await router.replace("/catalogue");
}

function forgetFailedWish() {
  if (wishFailed.value) forgetWish();
}

function forgetWish() {
  wishHeldEdition.value = useWishHeldEdition(wishesApi);
  takeBackWish.value = useTakeBackWish(wishesApi);
}

function copiesLeft(copyId: string) {
  return state.value.status === "found"
    ? state.value.edition.copies.filter((copy) => copy.id !== copyId)
    : [];
}

function openedFromAnotherScreen() {
  return Boolean(router.options.history.state.back);
}

function back() {
  return new Promise<void>((resolve) => {
    const stop = router.afterEach(() => {
      stop();
      resolve();
    });
    router.back();
  });
}

function edit() {
  forgetSave();
  forgetFailedWish();
  forgetFailedAdd();
  editing.value = true;
  void listSeriesNames();
  void listAuthorNames();
}

function forgetFailedAdd() {
  if (addFailed.value) forgetAdd();
}

function forgetAdd() {
  addCopyOfHeldEdition.value = useAddCopyOfHeldEdition(meApi, bookshelfApi);
}

async function saveEdits(edition: EditionPreview<string | null>) {
  await save(props.id, edition);
  if (saveState.value.status !== "saved") return;
  forgetFailedWish();
  show(saveState.value.edition);
  editing.value = false;
}

async function sendAdd() {
  forgetFailedWish();
  const addition = addCopyOfHeldEdition.value;
  await addition.add(props.id);
  if (addition !== addCopyOfHeldEdition.value) return;
  const answer = addition.state.value;
  if (answer.status !== "added" || state.value.status !== "found") return;
  const { edition } = state.value;
  show(
    { ...edition, copies: [...edition.copies, answer.copy] },
    { readings: answer.readings, tags: answer.tags, wishes: answer.wishes },
  );
}

async function sendWish() {
  forgetFailedAdd();
  const wishing = wishHeldEdition.value;
  await wishing.wish(props.id);
  const answer = wishing.state.value;
  if (answer.status !== "wished") return;
  wishes.value = {
    mine: answer.wish,
    others: wishes.value?.others ?? [],
  };
}

async function takeWishBack() {
  forgetFailedAdd();
  const takingBack = takeBackWish.value;
  await takingBack.takeBack(props.id);
  if (takingBack.state.value.status !== "takenBack" || !wishes.value) return;
  wishes.value = { ...wishes.value, mine: null };
}

watch(
  () => props.id,
  (id) => {
    forgetWish();
    forgetAdd();
    void find(id);
  },
  { immediate: true },
);

watch(
  () => (state.value.status === "found" ? state.value.readings : null),
  (readings) => {
    if (readings) showReading(readings.mine);
  },
);

watch(
  () => (state.value.status === "found" ? state.value.tags : null),
  (found) => {
    if (found) showTags(found);
  },
);

watch(
  () => (state.value.status === "found" ? state.value.wishes : undefined),
  (found) => {
    wishes.value = found;
  },
);

const covers = computed<CoverCandidate[]>(() => {
  const coverUrl =
    state.value.status === "found" && state.value.edition.coverUrl;
  return coverUrl ? [{ source: "Libris", url: coverUrl }] : [];
});

const withNoCopy = computed(
  () =>
    state.value.status === "found" && state.value.edition.copies.length === 0,
);
</script>

<template>
  <main class="mx-auto w-full max-w-120 px-5 pt-5 pb-5">
    <HeldEditionCardSkeleton v-if="state.status === 'loading'" />
    <template v-else-if="state.status === 'found' && editing">
      <h1 class="sr-only">{{ state.edition.title }}</h1>
      <EditionForm
        :isbn13="state.edition.isbn13"
        :edition="state.edition"
        :copies="state.edition.copies"
        :covers="covers"
        held
        action="save"
        :busy="saving"
        :failed="saveState.status === 'notSaved'"
        :series-names="seriesNames"
        :author-names="authorNames"
        @send="saveEdits"
      >
        <template #corner>
          <IconButton
            :label="t('isbn.cancelEdit')"
            :disabled="saving"
            @click="editing = false"
          >
            <X :size="22" class="shrink-0" />
          </IconButton>
        </template>
      </EditionForm>
    </template>
    <template v-else-if="state.status === 'found'">
      <EditionPreviewCard
        :edition="state.edition"
        :copies="state.edition.copies"
        :covers="covers"
        held
        page-title
        :removing="removal.status === 'removing'"
        :removal-failed="removal.status === 'unavailable'"
        :wishes="wishes"
        @remove="remove"
      >
        <template #corner>
          <IconButton :label="t('isbn.edit')" :disabled="adding" @click="edit">
            <Pencil :size="22" class="shrink-0" />
          </IconButton>
        </template>
        <template v-if="reading && !withNoCopy" #reading>
          <CardReading
            :reading="reading.reading"
            :choosing="reading.choosing"
            :giving="reading.giving"
            :failed="reading.failed"
            :others="state.readings.others"
            @choose="setReading(id, { state: $event })"
            @rate="setReading(id, { rating: $event })"
          />
          <CardTags
            v-if="tags"
            :tags="tags.tags"
            :putting="tags.putting"
            :removing="tags.removing"
            :failed="tags.failed"
            :names="tagNames"
            @put="putTag(id, $event)"
            @remove="removeTag(id, $event)"
            @open="listTagNames"
          />
        </template>
      </EditionPreviewCard>
      <DockedButton
        v-if="withNoCopy"
        action="add"
        :bookshelf-name="reader?.defaultBookshelf.name"
        :busy="adding"
        :disabled="sendingWish"
        :failed="addFailed"
        :wish-failed="wishFailed"
        @press="sendAdd"
      >
        <WishSquare
          :wished="wished"
          :busy="sendingWish"
          :disabled="adding"
          @press="wished ? takeWishBack() : sendWish()"
        />
      </DockedButton>
      <DockedLine v-else-if="wished">
        <FailureMessage v-if="wishFailed" :sentence="t('wishes.saveError')" />
        <WishSquare
          class="self-end"
          wished
          :busy="sendingWish"
          @press="takeWishBack"
        />
      </DockedLine>
    </template>
    <FindFailureMessage
      v-else
      :status="state.status"
      :not-found="t('editionPage.notFound')"
      :unavailable="t('editionPage.error')"
    />
  </main>
</template>
