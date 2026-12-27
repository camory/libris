<script setup lang="ts">
import { Plus, X } from "@lucide/vue";
import { useI18n } from "vue-i18n";
import { hasRoomForAPhoto, type Photo } from "../../domain/Photo";
import BusySpinner from "./BusySpinner.vue";
import FailureMessage from "./FailureMessage.vue";
import IconButton from "./IconButton.vue";

defineProps<{
  photos: Photo[];
  busy: boolean;
  failure: "unavailable" | "refused" | "nothingRead" | null;
}>();
const emit = defineEmits<{ add: []; remove: [photo: Photo]; read: [] }>();

const { t } = useI18n();
</script>

<template>
  <div class="flex flex-col gap-5">
    <p class="text-body text-muted">{{ t("isbn.photos.advice") }}</p>
    <div class="grid grid-cols-4 gap-2">
      <div
        v-for="photo in photos"
        :key="photo.preview"
        class="relative aspect-square"
      >
        <img
          :src="photo.preview"
          alt=""
          class="size-full rounded-xl object-cover"
        />
        <IconButton
          :label="t('isbn.photos.remove')"
          :disabled="busy"
          class="absolute -top-1.5 -right-1.5"
          @click="!busy && emit('remove', photo)"
        >
          <span
            class="flex size-6 items-center justify-center rounded-full bg-surface"
          >
            <X :size="16" class="text-text" />
          </span>
        </IconButton>
      </div>
      <button
        v-if="hasRoomForAPhoto(photos)"
        type="button"
        :aria-label="t('isbn.photos.add')"
        :disabled="busy"
        class="flex aspect-square items-center justify-center rounded-xl border-[1.5px] border-border bg-surface text-accent"
        @click="!busy && emit('add')"
      >
        <Plus :size="22" class="shrink-0" />
      </button>
    </div>
    <button
      type="button"
      :disabled="photos.length === 0 || busy"
      class="flex h-[50px] w-full items-center justify-center gap-2 rounded-xl bg-accent text-button text-white active:bg-accent-pressed disabled:opacity-70"
      @click="!busy && emit('read')"
    >
      <BusySpinner v-if="busy" class="size-4" />
      {{ t(busy ? "isbn.photos.scanning" : "isbn.photos.read") }}
    </button>
    <FailureMessage
      v-if="failure"
      :sentence="t(`isbn.photos.failure.${failure}`)"
    />
    <p class="text-body text-muted">{{ t("isbn.photos.external") }}</p>
  </div>
</template>
