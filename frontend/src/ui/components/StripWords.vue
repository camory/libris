<script setup lang="ts">
import { onMounted, ref, useTemplateRef } from "vue";
import type { Edition } from "../../domain/Edition";
import { cutToFit } from "./cutToFit";

const props = defineProps<{ edition: Edition }>();

const words = useTemplateRef<{ $el: HTMLElement }>("words");
const name = useTemplateRef<HTMLElement>("name");
const cut = ref<string | null>(null);
onMounted(() => {
  const line = words.value?.$el;
  const letters = name.value?.firstChild;
  const whole = props.edition.series?.name;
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
    v-if="edition.series && edition.series.volumeNumber !== null"
    ref="words"
    :keypath="`home.strip.words.${edition.kind}`"
    tag="p"
    class="line-clamp-2 text-body text-text"
  >
    <template #title>{{ edition.title }}</template>
    <template #name>
      <span v-if="cut !== null" class="sr-only">{{ edition.series.name }}</span>
      <span ref="name" :aria-hidden="cut !== null || undefined">{{
        cut ?? edition.series.name
      }}</span>
    </template>
    <template #volume>
      <span>{{ edition.series.volumeNumber }}</span>
    </template>
  </i18n-t>
  <p v-else class="line-clamp-2 text-body text-text">
    {{ edition.title }}
  </p>
</template>
