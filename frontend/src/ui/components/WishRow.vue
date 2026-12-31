<script setup lang="ts">
import { Gift } from "@lucide/vue";
import { computed } from "vue";
import { useI18n } from "vue-i18n";
import type { Edition } from "../../domain/Edition";
import { sinceWhen } from "../../domain/SinceWhen";
import { wishersNamed, type EditionWishes } from "../../domain/Wish";
import EditionRow from "./EditionRow.vue";

const props = defineProps<{
  edition: Edition;
  wishes: EditionWishes;
  wishedAt: Date;
  now: Date;
}>();

const { t, locale } = useI18n();

const words = computed(() => {
  const wishers = wishersNamed(props.wishes, t("wishes.me"), locale.value);
  const { unit, count } = sinceWhen(props.wishedAt, props.now);
  return t("wishes.row", {
    names: new Intl.ListFormat(locale.value).format(wishers),
    since: t(`since.${unit}`, { count }, count),
  });
});
</script>

<template>
  <EditionRow :edition="edition" :to="`/wishes/editions/${edition.id}`">
    <div class="flex items-center gap-2 text-body text-muted">
      <Gift :size="16" class="shrink-0" />
      <p class="min-w-0">{{ words }}</p>
    </div>
  </EditionRow>
</template>
