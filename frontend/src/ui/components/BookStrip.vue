<script setup lang="ts">
import { useI18n } from "vue-i18n";
import type { Book } from "../../domain/Book";

defineProps<{ label: string; books: Book[] }>();

const { t } = useI18n();

function wordsOf(book: Book) {
  const series = book.series;
  if (series === null || series.volumeNumber === null) {
    return book.title;
  }
  return t("home.strip.volume", {
    name: series.name,
    volume: series.volumeNumber,
  });
}
</script>

<template>
  <section class="flex flex-col">
    <h2 class="pb-2 text-label text-muted">{{ label }}</h2>
    <ul :aria-label="label" class="flex gap-3">
      <li v-for="book in books" :key="book.id" class="w-24 shrink-0">
        <RouterLink :to="`/catalogue/ouvrages/${book.id}`">
          <p class="line-clamp-2 text-body text-text">{{ wordsOf(book) }}</p>
        </RouterLink>
      </li>
    </ul>
  </section>
</template>
