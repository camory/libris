<script setup lang="ts">
import { onMounted, ref, useTemplateRef } from "vue";
import type { Edition } from "../../domain/Edition";
import { cutToFit } from "./cutToFit";

const props = defineProps<{ book: Edition }>();

const words = useTemplateRef<{ $el: HTMLElement }>("words");
const name = useTemplateRef<HTMLElement>("name");
const cut = ref<string | null>(null);
onMounted(() => {
  const line = words.value?.$el;
  const letters = name.value?.firstChild;
  const whole = props.book.series?.name;
  if (!line || !(letters instanceof Text) || whole === undefined) return;
  const fits = (text: string) => {
    letters.data = text;
    return line.scrollHeight <= line.clientHeight;
  };
  if (!fits(whole)) cut.value = cutToFit(whole, fits);
});
</script>

<template>
  <i18n-t
    v-if="book.series && book.series.volumeNumber !== null"
    ref="words"
    :keypath="`home.strip.words.${book.kind}`"
    tag="p"
    class="line-clamp-2 text-body text-text"
  >
    <template #title>{{ book.title }}</template>
    <template #name>
      <span v-if="cut !== null" class="sr-only">{{ book.series.name }}</span>
      <span ref="name" :aria-hidden="cut !== null || undefined">{{
        cut ?? book.series.name
      }}</span>
    </template>
    <template #volume>
      <span>{{ book.series.volumeNumber }}</span>
    </template>
  </i18n-t>
  <p v-else class="line-clamp-2 text-body text-text">
    {{ book.title }}
  </p>
</template>
