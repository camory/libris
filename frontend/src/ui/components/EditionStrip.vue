<script setup lang="ts">
import { BookOpen } from "@lucide/vue";
import { reactive } from "vue";
import type { Edition } from "../../domain/Edition";
import StripWords from "./StripWords.vue";

defineProps<{ label: string; editions: Edition[] }>();

const failed = reactive(new Set<string>());
</script>

<template>
  <section v-if="editions.length > 0" class="flex flex-col">
    <h2 class="pb-2 text-label text-muted">{{ label }}</h2>
    <ul
      :aria-label="label"
      class="-mr-5 flex gap-3 overflow-x-auto pr-5 [scrollbar-width:none]"
    >
      <li v-for="edition in editions" :key="edition.id" class="w-24 shrink-0">
        <RouterLink
          :to="`/catalogue/ouvrages/${edition.id}`"
          class="flex flex-col gap-1.5"
        >
          <div
            class="flex h-37.25 w-24 items-center justify-center rounded-md bg-border"
          >
            <img
              v-if="edition.coverUrl && !failed.has(edition.id)"
              :src="edition.coverUrl"
              alt=""
              class="h-full w-full rounded-md object-contain"
              @error="failed.add(edition.id)"
            />
            <BookOpen
              v-else
              :size="48"
              class="shrink-0 text-muted opacity-60"
            />
          </div>
          <StripWords :edition="edition" />
        </RouterLink>
      </li>
    </ul>
  </section>
</template>
