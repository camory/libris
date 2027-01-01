<script setup lang="ts">
import { Check, ChevronDown } from "@lucide/vue";
import { onMounted, onUnmounted, ref, useId, useTemplateRef } from "vue";

const props = defineProps<{
  name: string;
  chosen: string;
  choices: { id: string; words: string; chosen: boolean }[];
}>();

const emit = defineEmits<{ choose: [id: string] }>();

const chosenId = useId();
const box = useTemplateRef("box");
const open = ref(false);

onMounted(() => document.addEventListener("click", closeOutside));
onUnmounted(() => document.removeEventListener("click", closeOutside));

function closeOutside(event: MouseEvent) {
  if (event.composedPath().some((node) => node === box.value)) {
    return;
  }
  open.value = false;
}

function toggle() {
  open.value = !open.value && props.choices.length > 0;
}

function choose(id: string) {
  open.value = false;
  emit("choose", id);
}
</script>

<template>
  <div ref="box" class="relative">
    <button
      type="button"
      :aria-expanded="open"
      :aria-label="name"
      :aria-describedby="chosenId"
      class="flex h-12.5 w-full items-center gap-2 rounded-xl border-[1.5px] bg-surface px-3.5 text-left"
      :class="open ? 'border-accent' : 'border-border'"
      @click="toggle"
    >
      <span :id="chosenId" class="min-w-0 flex-1 truncate text-row-title">{{
        chosen
      }}</span>
      <ChevronDown
        :size="22"
        class="shrink-0 text-muted"
        :class="{ 'rotate-180': open }"
      />
    </button>
    <div
      v-if="open"
      role="radiogroup"
      :aria-label="name"
      class="absolute inset-x-0 top-full z-10 mt-1 flex max-h-94.25 flex-col divide-y divide-border overflow-y-auto rounded-xl border-[1.5px] border-border bg-surface"
    >
      <button
        v-for="choice in choices"
        :key="choice.id"
        type="button"
        role="radio"
        :aria-checked="choice.chosen"
        class="mx-3.5 flex h-11 shrink-0 items-center gap-2 text-left text-field"
        @click="choose(choice.id)"
      >
        <span class="min-w-0 flex-1 truncate">{{ choice.words }}</span>
        <Check v-if="choice.chosen" :size="22" class="shrink-0 text-accent" />
      </button>
    </div>
  </div>
</template>
