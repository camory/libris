<script setup lang="ts">
import { Gift } from "@lucide/vue";
import { computed, inject } from "vue";
import { useI18n } from "vue-i18n";
import { useRouter } from "vue-router";
import { meApiKey } from "../../../application/MeApi";
import { useListWishes } from "../../../application/useListWishes";
import { wishesApiKey } from "../../../application/WishesApi";
import { readersInOrder } from "../../../domain/Reader";
import { readerChosen, wishedBy, wishesSeenBy } from "../../../domain/Wish";
import CatalogueRowSkeleton from "../../components/CatalogueRowSkeleton.vue";
import FailureMessage from "../../components/FailureMessage.vue";
import ReaderLine from "../../components/ReaderLine.vue";
import WishRow from "../../components/WishRow.vue";

const props = withDefaults(defineProps<{ readerId?: string }>(), {
  readerId: "",
});

const { t, locale } = useI18n();
const router = useRouter();
const now = new Date();
const { state, list } = useListWishes(inject(meApiKey)!, inject(wishesApiKey)!);

const chosen = computed(() => {
  if (state.value.status !== "listed") {
    return null;
  }
  const { reader, wishes } = state.value;
  return readerChosen(props.readerId, reader, wishes.readers);
});

const words = computed(() => {
  if (state.value.status !== "listed") {
    return props.readerId === "" ? t("wishes.everyone") : "";
  }
  if (chosen.value === null) {
    return t("wishes.everyone");
  }
  return chosen.value.id === state.value.reader.id
    ? t("wishes.myself")
    : chosen.value.displayName;
});

const choices = computed(() => {
  if (state.value.status !== "listed") {
    return [];
  }
  const { reader, wishes } = state.value;
  const chosenId = chosen.value?.id ?? "";
  return [
    { readerId: "", words: t("wishes.everyone") },
    { readerId: reader.id, words: t("wishes.myself") },
    ...readersInOrder(wishes.readers, locale.value).map(
      ({ id, displayName }) => ({ readerId: id, words: displayName }),
    ),
  ].map((choice) => ({ ...choice, chosen: choice.readerId === chosenId }));
});

const rows = computed(() => {
  if (state.value.status !== "listed") {
    return [];
  }
  const { reader, wishes } = state.value;
  const wished =
    chosen.value === null
      ? wishes.editions.map((each) => ({
          ...each,
          wishedAt: each.wishes[0].wishedAt,
        }))
      : wishedBy(chosen.value.id, wishes.editions);
  return wished.map((each) => ({
    edition: each.edition,
    wishes: wishesSeenBy(reader.id, each.wishes),
    wishedAt: each.wishedAt,
  }));
});

const emptySentence = computed(() => {
  if (state.value.status !== "listed" || chosen.value === null) {
    return t("wishes.empty.everyone");
  }
  return chosen.value.id === state.value.reader.id
    ? t("wishes.empty.myself")
    : t("wishes.empty.reader", { name: chosen.value.displayName });
});

void list();

function choose(readerId: string) {
  void router.replace({
    path: "/wishes",
    query: readerId === "" ? {} : { reader: readerId },
  });
}
</script>

<template>
  <main class="mx-auto flex min-h-full w-full max-w-120 flex-col px-5 pb-5">
    <header class="pt-5 pb-3">
      <h1 class="text-page-title">{{ t("wishes.title") }}</h1>
    </header>
    <ReaderLine
      v-if="state.status !== 'unavailable'"
      class="mb-5"
      :chosen="words"
      :choices="choices"
      @choose="choose"
    />
    <div
      v-if="state.status === 'loading'"
      class="divide-y divide-border overflow-hidden rounded-[14px] border border-border bg-surface"
    >
      <CatalogueRowSkeleton v-for="row in 3" :key="row" />
    </div>
    <FailureMessage
      v-else-if="state.status === 'unavailable'"
      :sentence="t('wishes.error')"
    />
    <ul
      v-else-if="rows.length > 0"
      class="divide-y divide-border overflow-hidden rounded-[14px] border border-border bg-surface"
    >
      <li v-for="row in rows" :key="row.edition.id">
        <WishRow v-bind="row" :now="now" />
      </li>
    </ul>
    <div v-else class="flex flex-col items-center gap-3 p-7 text-center">
      <Gift :size="48" class="shrink-0 text-muted opacity-60" />
      <p class="text-lead text-muted">{{ emptySentence }}</p>
    </div>
  </main>
</template>
