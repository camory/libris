import { ref, type Ref } from "vue";
import { namesOfMine, type Tag } from "../domain/Tag";
import type { TagsApi } from "./TagsApi";

export interface TagsShown {
  tags: Tag[];
  putting: boolean;
  removing: string | null;
  failed: boolean;
}

export function useSetTags(tagsApi: TagsApi): {
  state: Ref<TagsShown | null>;
  show: (tags: Tag[]) => void;
  put: (editionId: string, name: string) => Promise<void>;
  remove: (editionId: string, name: string) => Promise<void>;
} {
  const state = ref<TagsShown | null>(null);

  function show(tags: Tag[]) {
    state.value = { tags, putting: false, removing: null, failed: false };
  }

  async function put(editionId: string, name: string) {
    if (state.value === null) return;
    const names = [...namesOfMine(state.value.tags), name];
    await send(editionId, names, { ...state.value, putting: true });
  }

  async function remove(editionId: string, name: string) {
    if (state.value === null) return;
    const names = namesOfMine(state.value.tags).filter((kept) => kept !== name);
    await send(editionId, names, { ...state.value, removing: name });
  }

  async function send(editionId: string, names: string[], sending: TagsShown) {
    state.value = { ...sending, failed: false };
    const sent = state.value;
    const answer = await tagsApi.set(editionId, names).catch(() => null);
    if (state.value !== sent) return;
    if (answer?.outcome === "set") show(answer.tags);
    else
      state.value = {
        tags: sending.tags,
        putting: false,
        removing: null,
        failed: true,
      };
  }

  return { state, show, put, remove };
}
