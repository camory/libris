<script setup lang="ts">
import { inject } from "vue";
import { useI18n } from "vue-i18n";
import { meApiKey } from "../../../application/MeApi";
import { useListWishes } from "../../../application/useListWishes";
import { wishesApiKey } from "../../../application/WishesApi";
import CatalogueRowSkeleton from "../../components/CatalogueRowSkeleton.vue";
import FailureMessage from "../../components/FailureMessage.vue";

const { t } = useI18n();
const { state, list } = useListWishes(inject(meApiKey)!, inject(wishesApiKey)!);

void list();
</script>

<template>
  <main class="mx-auto flex min-h-full w-full max-w-120 flex-col px-5 pb-5">
    <header class="pt-5 pb-3">
      <h1 class="text-page-title">{{ t("wishes.title") }}</h1>
    </header>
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
  </main>
</template>
