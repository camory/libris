<script setup lang="ts">
import { Gift } from "@lucide/vue";
import { computed } from "vue";
import { useI18n } from "vue-i18n";
import { readersWishing, type EditionWishes } from "../../domain/Wish";

const props = defineProps<{ wishes: EditionWishes }>();

const { t, locale } = useI18n();

const words = computed(() => {
  const names = readersWishing(props.wishes.others, locale.value).map(
    ({ displayName }) => displayName,
  );
  if (names.length === 0) {
    return props.wishes.mine === null ? null : t("wishes.mine");
  }
  const wishers =
    props.wishes.mine === null ? names : [...names, t("wishes.me")];
  return t("wishes.by", {
    names: new Intl.ListFormat(locale.value).format(wishers),
  });
});
</script>

<template>
  <div v-if="words" class="flex items-start gap-2 text-body font-semibold">
    <Gift
      :size="22"
      class="my-2.75 shrink-0"
      :class="{ 'text-accent': wishes.mine }"
    />
    <p class="min-w-0 flex-1 py-3">{{ words }}</p>
  </div>
</template>
