<script setup lang="ts">
import type { Book } from "../../domain/Book";

defineProps<{ label: string; books: Book[] }>();
</script>

<template>
  <section class="flex flex-col">
    <h2 class="pb-2 text-label text-muted">{{ label }}</h2>
    <ul :aria-label="label" class="flex gap-3">
      <li v-for="book in books" :key="book.id" class="w-24 shrink-0">
        <RouterLink :to="`/catalogue/ouvrages/${book.id}`">
          <p class="line-clamp-2 text-body text-text">{{ book.title }}</p>
        </RouterLink>
      </li>
    </ul>
  </section>
</template>
