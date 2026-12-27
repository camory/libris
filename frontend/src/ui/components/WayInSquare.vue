<script setup lang="ts">
defineProps<{ label: string; on: boolean }>();
</script>

<template>
  <button
    type="button"
    :aria-label="label"
    class="flex size-[50px] shrink-0 items-center justify-center rounded-xl"
    :class="
      on
        ? 'bg-accent text-white'
        : 'border-[1.5px] border-border bg-surface text-accent'
    "
  >
    <slot />
  </button>
</template>
