<script setup lang="ts">
import { Check, Plus, X } from "@lucide/vue";
import { computed, nextTick, ref, useTemplateRef, watch } from "vue";
import { useI18n } from "vue-i18n";
import { suggestionsFor } from "../../domain/Suggestion";
import {
  hasRoomForATag,
  namesToSuggest,
  tagsInOrder,
  type Tag,
} from "../../domain/Tag";
import BusySpinner from "./BusySpinner.vue";
import FailureMessage from "./FailureMessage.vue";
import IconButton from "./IconButton.vue";
import SuggestionList from "./SuggestionList.vue";

const props = defineProps<{
  tags: Tag[];
  putting: boolean;
  removing: string | null;
  failed: boolean;
  names: string[] | null;
}>();

const emit = defineEmits<{
  put: [name: string];
  remove: [name: string];
  open: [];
}>();

const { t, locale } = useI18n();
const tagsByName = computed(() => tagsInOrder(props.tags, locale.value));
const sending = computed(() => props.putting || props.removing !== null);
const open = ref(false);
const name = ref("");
const field = useTemplateRef("field");
const suggesting = ref(false);
const suggestions = computed(() =>
  suggesting.value && !sending.value
    ? suggestionsFor(
        name.value,
        namesToSuggest(props.names ?? [], props.tags),
        locale.value,
      )
    : [],
);

watch(
  () => props.putting,
  (putting, wasPutting) => {
    if (wasPutting && !putting && !props.failed) open.value = false;
  },
);

async function openField() {
  name.value = "";
  open.value = true;
  suggesting.value = true;
  emit("open");
  await nextTick();
  field.value?.focus();
}

function putTheSuggestion(tapped: string) {
  name.value = tapped;
  suggesting.value = false;
  emit("put", tapped);
}

function putTheName() {
  const trimmed = name.value.trim();
  if (trimmed === "") open.value = false;
  else emit("put", trimmed);
}
</script>

<template>
  <div>
    <p class="text-label text-muted">{{ t("tags.label") }}</p>
    <div class="mt-2 flex flex-wrap items-center gap-x-2 gap-y-3">
      <ul v-if="tags.length > 0" :aria-label="t('tags.label')" class="contents">
        <li
          v-for="tag in tagsByName"
          :key="tag.name"
          class="flex h-8 items-center rounded-2xl bg-border text-body text-text"
        >
          <RouterLink
            v-slot="{ href, navigate }"
            :to="{ path: '/catalogue', query: { tag: tag.name } }"
            custom
          >
            <a
              :href="href"
              :aria-disabled="sending || undefined"
              class="pl-3"
              :class="{ 'pr-3': !tag.mine, 'pointer-events-none': sending }"
              @click="sending ? $event.preventDefault() : navigate($event)"
            >
              {{ tag.name }}
            </a>
          </RouterLink>
          <IconButton
            v-if="tag.mine"
            :label="t('tags.remove', { name: tag.name })"
            :disabled="sending"
            class="-m-1.5"
            @click="emit('remove', tag.name)"
          >
            <BusySpinner v-if="removing === tag.name" class="size-4" />
            <X v-else :size="16" class="text-muted" />
          </IconButton>
        </li>
      </ul>
      <IconButton
        v-if="!open && hasRoomForATag(tags)"
        :label="t('tags.add')"
        :disabled="sending"
        class="-m-1.5"
        @click="openField"
      >
        <span
          class="flex size-8 items-center justify-center rounded-full border-[1.5px] border-border"
        >
          <Plus :size="18" />
        </span>
      </IconButton>
    </div>
    <form v-if="open" class="relative mt-2" @submit.prevent="putTheName">
      <input
        ref="field"
        v-model="name"
        :disabled="sending"
        type="text"
        maxlength="30"
        :placeholder="t('tags.add')"
        :aria-label="t('tags.add')"
        @input="suggesting = true"
        @focus="suggesting = true"
        @blur="suggesting = false"
        class="h-[50px] w-full rounded-xl border-[1.5px] border-border bg-surface pr-13 pl-3.5 text-field outline-none placeholder:text-muted focus:border-accent"
      />
      <IconButton
        v-if="name !== ''"
        :disabled="sending"
        :label="t('tags.put')"
        class="absolute top-0.75 right-0.75"
        @click="putTheName"
      >
        <BusySpinner v-if="putting" class="size-5.5" />
        <Check v-else :size="22" :stroke-width="3" />
      </IconButton>
      <SuggestionList
        v-if="suggestions.length"
        :suggestions="suggestions"
        class="mt-1"
        @choose="putTheSuggestion"
      />
    </form>
    <FailureMessage v-if="failed" :sentence="t('tags.error')" class="mt-2" />
  </div>
</template>
