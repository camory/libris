<script setup lang="ts">
import { inject } from "vue";
import { useI18n } from "vue-i18n";
import { meApiKey } from "../../../application/MeApi";
import { useListWishes } from "../../../application/useListWishes";
import { wishesApiKey } from "../../../application/WishesApi";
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
    <FailureMessage
      v-if="state.status === 'unavailable'"
      :sentence="t('wishes.error')"
    />
  </main>
</template>
