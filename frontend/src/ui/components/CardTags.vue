<script setup lang="ts">
import { Plus } from "@lucide/vue";
import { useI18n } from "vue-i18n";
import type { Tag } from "../../domain/Tag";
import IconButton from "./IconButton.vue";

defineProps<{
  tags: Tag[];
  putting: boolean;
}>();

const { t } = useI18n();
</script>

<template>
  <div>
    <p class="text-label text-muted">{{ t("tags.label") }}</p>
    <div class="mt-2 flex flex-wrap items-center gap-x-2 gap-y-3">
      <ul v-if="tags.length > 0" :aria-label="t('tags.label')" class="contents">
        <li
          v-for="tag in tags"
          :key="tag.name"
          class="flex h-8 items-center rounded-2xl bg-border text-body text-text"
        >
          <RouterLink
            :to="{ path: '/catalogue', query: { tag: tag.name } }"
            class="px-3"
          >
            {{ tag.name }}
          </RouterLink>
        </li>
      </ul>
      <IconButton :label="t('tags.add')" class="-m-1.5">
        <span
          class="flex size-8 items-center justify-center rounded-full border-[1.5px] border-border"
        >
          <Plus :size="18" />
        </span>
      </IconButton>
    </div>
  </div>
</template>
