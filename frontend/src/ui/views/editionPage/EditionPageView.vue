<script setup lang="ts">
import { Pencil, X } from "@lucide/vue";
import { computed, inject, ref, watch } from "vue";
import { useI18n } from "vue-i18n";
import { useRouter } from "vue-router";
import { authorsApiKey } from "../../../application/AuthorsApi";
import { catalogueApiKey } from "../../../application/CatalogueApi";
import { copiesApiKey } from "../../../application/CopiesApi";
import { editionsApiKey } from "../../../application/EditionsApi";
import { readingsApiKey } from "../../../application/ReadingsApi";
import { seriesApiKey } from "../../../application/SeriesApi";
import { useFindCatalogueEdition } from "../../../application/useFindCatalogueEdition";
import { useListAuthorNames } from "../../../application/useListAuthorNames";
import { useListSeriesNames } from "../../../application/useListSeriesNames";
import { useRemoveCopy } from "../../../application/useRemoveCopy";
import { useSaveEdition } from "../../../application/useSaveEdition";
import { useSetReading } from "../../../application/useSetReading";
import type { CoverCandidate } from "../../../domain/Cover";
import type { SourceEdition } from "../../../domain/SourceEdition";
import EditionForm from "../../components/EditionForm.vue";
import FailureMessage from "../../components/FailureMessage.vue";
import FindFailureMessage from "../../components/FindFailureMessage.vue";
import HeldEditionCardSkeleton from "../../components/HeldEditionCardSkeleton.vue";
import HouseholdReadings from "../../components/HouseholdReadings.vue";
import IconButton from "../../components/IconButton.vue";
import RatingStars from "../../components/RatingStars.vue";
import ReadingStateChips from "../../components/ReadingStateChips.vue";
import SourceEditionCard from "../../components/SourceEditionCard.vue";

const props = defineProps<{ id: string }>();

const { t } = useI18n();
const router = useRouter();
const { state, find, refresh, show } = useFindCatalogueEdition(
  inject(catalogueApiKey)!,
);
const { names: seriesNames, list: listSeriesNames } = useListSeriesNames(
  inject(seriesApiKey)!,
);
const { names: authorNames, list: listAuthorNames } = useListAuthorNames(
  inject(authorsApiKey)!,
);
const {
  state: reading,
  show: showReading,
  set: setReading,
} = useSetReading(inject(readingsApiKey)!);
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

async function afterRemoval(copyId: string) {
  if (copiesLeft(copyId).length > 0) await refresh(props.id);
  else if (openedFromAnotherScreen()) await back();
  else await router.replace("/catalogue");
}

function copiesLeft(copyId: string) {
  return state.value.status === "found"
    ? state.value.book.copies.filter((copy) => copy.id !== copyId)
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
  editing.value = true;
  void listSeriesNames();
  void listAuthorNames();
}

async function saveEdits(edition: SourceEdition) {
  await save(props.id, edition);
  if (saveState.value.status !== "saved") return;
  show(saveState.value.book);
  editing.value = false;
}

watch(
  () => props.id,
  (id) => void find(id),
  { immediate: true },
);

watch(
  () => (state.value.status === "found" ? state.value.readings : null),
  (readings) => {
    if (readings) showReading(readings.mine);
  },
);

const covers = computed<CoverCandidate[]>(() => {
  const coverUrl = state.value.status === "found" && state.value.book.coverUrl;
  return coverUrl ? [{ source: "Libris", url: coverUrl }] : [];
});
</script>

<template>
  <main class="mx-auto w-full max-w-120 px-5 pt-5 pb-5">
    <HeldEditionCardSkeleton v-if="state.status === 'loading'" />
    <template
      v-else-if="state.status === 'found' && editing && state.book.isbn13"
    >
      <h1 class="sr-only">{{ state.book.title }}</h1>
      <EditionForm
        :isbn13="state.book.isbn13"
        :edition="state.book"
        :copies="state.book.copies"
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
    <SourceEditionCard
      v-else-if="state.status === 'found'"
      :edition="state.book"
      :copies="state.book.copies"
      :covers="covers"
      held
      page-title
      :removing="removal.status === 'removing'"
      :removal-failed="removal.status === 'unavailable'"
      @remove="remove"
    >
      <template v-if="state.book.isbn13" #corner>
        <IconButton :label="t('isbn.edit')" @click="edit">
          <Pencil :size="22" class="shrink-0" />
        </IconButton>
      </template>
      <template v-if="reading" #reading>
        <div>
          <ReadingStateChips
            :chosen="reading.reading.state"
            :sending="reading.choosing"
            :disabled="reading.giving !== null"
            @choose="setReading(id, { state: $event })"
          />
          <RatingStars
            :rating="reading.reading.rating"
            :sending="reading.giving"
            :disabled="reading.choosing !== null"
            class="-ml-2.75"
            @rate="setReading(id, { rating: $event })"
          />
          <FailureMessage
            v-if="reading.failed"
            :sentence="t('reading.error')"
          />
          <HouseholdReadings :readings="state.readings.household" />
        </div>
      </template>
    </SourceEditionCard>
    <FindFailureMessage
      v-else
      :status="state.status"
      :not-found="t('editionPage.notFound')"
      :unavailable="t('editionPage.error')"
    />
  </main>
</template>
