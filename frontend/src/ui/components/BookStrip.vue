<script setup lang="ts">
import { BookOpen } from "@lucide/vue";
import { reactive } from "vue";
import type { Book } from "../../domain/Book";

defineProps<{ label: string; books: Book[] }>();

const failed = reactive(new Set<string>());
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
          <i18n-t
            v-if="book.series && book.series.volumeNumber !== null"
            :keypath="`home.strip.words.${book.kind}`"
            tag="p"
            class="flex items-end gap-1 text-body text-text"
          >
            <template #title>
              <span class="line-clamp-2">{{ book.title }}</span>
            </template>
            <template #name>
              <span class="line-clamp-2">{{ book.series.name }}</span>
            </template>
            <template #volume>
              <span class="shrink-0">{{ book.series.volumeNumber }}</span>
            </template>
          </i18n-t>
          <p v-else class="line-clamp-2 text-body text-text">
            {{ book.title }}
          </p>
        </RouterLink>
      </li>
    </ul>
  </section>
</template>
