<script setup lang="ts">
import { BookOpen } from "@lucide/vue";
import { reactive } from "vue";
import { useI18n } from "vue-i18n";
import type { Book } from "../../domain/Book";

defineProps<{ label: string; books: Book[] }>();

const { t } = useI18n();
const failed = reactive(new Set<string>());

function wordsOf(book: Book) {
  const series = book.series;
  if (series === null || series.volumeNumber === null) {
    return book.title;
  }
  return t(`home.strip.words.${book.kind}`, {
    title: book.title,
    name: series.name,
    volume: series.volumeNumber,
  });
}
</script>

<template>
  <section v-if="books.length > 0" class="flex flex-col">
    <h2 class="pb-2 text-label text-muted">{{ label }}</h2>
    <ul
      :aria-label="label"
      class="-mr-5 flex gap-3 overflow-x-auto pr-5 [scrollbar-width:none]"
    >
      <li v-for="book in books" :key="book.id" class="w-24 shrink-0">
        <RouterLink
          :to="`/catalogue/ouvrages/${book.id}`"
          class="flex flex-col gap-1.5"
        >
          <div
            class="flex h-37.25 w-24 items-center justify-center rounded-md bg-border"
          >
            <img
              v-if="book.coverUrl && !failed.has(book.id)"
              :src="book.coverUrl"
              alt=""
              class="h-full w-full rounded-md object-contain"
              @error="failed.add(book.id)"
            />
            <BookOpen
              v-else
              :size="48"
              class="shrink-0 text-muted opacity-60"
            />
          </div>
          <p class="line-clamp-2 text-body text-text">{{ wordsOf(book) }}</p>
        </RouterLink>
      </li>
    </ul>
  </section>
</template>
