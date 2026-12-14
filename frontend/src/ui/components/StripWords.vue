<script setup lang="ts">
import { onMounted, ref, useTemplateRef } from "vue";
import type { Book } from "../../domain/Book";

defineProps<{ book: Book }>();

const words = useTemplateRef<{ $el: HTMLElement }>("words");
const cut = ref(false);
onMounted(() => {
  const line = words.value?.$el;
  cut.value = line !== undefined && line.scrollHeight > line.clientHeight;
});
</script>

<template>
  <i18n-t
    v-if="book.series && book.series.volumeNumber !== null"
    ref="words"
    :keypath="`home.strip.words.${book.kind}`"
    tag="p"
    class="text-body text-text"
    :class="cut ? 'flex items-end gap-1' : 'line-clamp-2'"
  >
    <template #title>
      <span :class="{ 'line-clamp-2': cut }">{{ book.title }}</span>
    </template>
    <template #name>
      <span :class="{ 'line-clamp-2': cut }">{{ book.series.name }}</span>
    </template>
    <template #volume>
      <span :class="{ 'shrink-0': cut }">{{ book.series.volumeNumber }}</span>
    </template>
  </i18n-t>
  <p v-else class="line-clamp-2 text-body text-text">
    {{ book.title }}
  </p>
</template>
