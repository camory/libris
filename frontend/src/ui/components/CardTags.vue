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
