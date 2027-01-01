<script setup lang="ts">
import { computed } from "vue";
import { useI18n } from "vue-i18n";

const props = defineProps<{ bookshelfId?: string }>();

const { t } = useI18n();

const query = computed(() =>
  props.bookshelfId ? { bibliotheque: props.bookshelfId } : {},
);
</script>

<template>
  <nav
    :aria-label="t('catalogue.switch.name')"
    class="grid h-11 w-full grid-cols-2 rounded-xl border-[1.5px] border-border bg-surface p-0.5 text-button text-muted"
  >
    <RouterLink
      :to="{ path: '/catalogue', query }"
      class="flex items-center justify-center rounded-[10px]"
      exact-active-class="bg-accent text-white"
    >
      {{ t("catalogue.switch.editions") }}
    </RouterLink>
    <RouterLink
      :to="{ path: '/catalogue/series', query }"
      class="flex items-center justify-center rounded-[10px]"
      exact-active-class="bg-accent text-white"
    >
      {{ t("catalogue.switch.series") }}
    </RouterLink>
  </nav>
</template>
