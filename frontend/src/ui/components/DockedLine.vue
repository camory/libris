<template>
  <div class="sticky bottom-0 -mx-5 [container-type:scroll-state]">
    <div
      class="flex flex-col gap-2 border-border bg-bg px-5 py-2 [@container_scroll-state(stuck:_bottom)]:border-t"
    >
      <slot />
    </div>
  </div>
</template>
