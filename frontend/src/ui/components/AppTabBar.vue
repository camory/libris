<script setup lang="ts">
import { Gift, House, Library, ScanBarcode } from "@lucide/vue";
import { useI18n } from "vue-i18n";

const { t } = useI18n();
</script>

<template>
  <nav
    class="border-t border-border bg-surface pb-[env(safe-area-inset-bottom)] text-muted"
  >
    <div class="mx-auto grid w-full max-w-120 grid-cols-4">
      <RouterLink v-slot="{ href, navigate, isActive }" to="/" custom>
        <a
          :href="href"
          :aria-label="t('tabs.home')"
          :aria-current="isActive ? 'page' : undefined"
          class="flex h-12 items-center justify-center"
          :class="{ 'text-accent': isActive }"
          @click="navigate"
        >
          <House :size="32" class="shrink-0" />
        </a>
      </RouterLink>
      <RouterLink v-slot="{ href, navigate, isActive }" to="/isbn" custom>
        <a
          :href="href"
          :aria-label="t('tabs.add')"
          :aria-current="isActive ? 'page' : undefined"
          class="flex h-12 items-center justify-center"
          :class="{ 'text-accent': isActive }"
          @click="navigate"
        >
          <ScanBarcode :size="32" class="shrink-0" />
        </a>
      </RouterLink>
      <RouterLink v-slot="{ href, navigate, isActive }" to="/catalogue" custom>
        <a
          :href="href"
          :aria-label="t('tabs.catalogue')"
          :aria-current="isActive ? 'page' : undefined"
          class="flex h-12 items-center justify-center"
          :class="{ 'text-accent': isActive }"
          @click="navigate"
        >
          <Library :size="32" class="shrink-0" />
        </a>
      </RouterLink>
      <RouterLink v-slot="{ href, navigate, isActive }" to="/wishes" custom>
        <a
          :href="href"
          :aria-label="t('tabs.wishes')"
          :aria-current="isActive ? 'page' : undefined"
          class="flex h-12 items-center justify-center"
          :class="{ 'text-accent': isActive }"
          @click="navigate"
        >
          <Gift :size="32" class="shrink-0" />
        </a>
      </RouterLink>
    </div>
  </nav>
</template>
