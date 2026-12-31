<script setup lang="ts">
import { Gift, House, Library, ScanBarcode } from "@lucide/vue";
import { useI18n } from "vue-i18n";

const { t } = useI18n();

const tabs = [
  { to: "/", label: "tabs.home", icon: House },
  { to: "/isbn", label: "tabs.add", icon: ScanBarcode },
  { to: "/catalogue", label: "tabs.catalogue", icon: Library },
  { to: "/wishes", label: "tabs.wishes", icon: Gift },
];
</script>

<template>
  <nav
    class="border-t border-border bg-surface pb-[env(safe-area-inset-bottom)] text-muted"
  >
    <div class="mx-auto grid w-full max-w-120 grid-cols-4">
      <RouterLink
        v-for="{ to, label, icon } in tabs"
        :key="to"
        v-slot="{ href, navigate, isActive }"
        :to="to"
        custom
      >
        <a
          :href="href"
          :aria-label="t(label)"
          :aria-current="isActive ? 'page' : undefined"
          class="flex h-12 items-center justify-center"
          :class="{ 'text-accent': isActive }"
          @click="navigate"
        >
          <component :is="icon" :size="32" class="shrink-0" />
        </a>
      </RouterLink>
    </div>
  </nav>
</template>
