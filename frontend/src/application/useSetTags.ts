import { ref, type Ref } from "vue";
import type { Tag } from "../domain/Tag";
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
  put: (bookId: string, name: string) => Promise<void>;
  remove: (bookId: string, name: string) => Promise<void>;
} {
  const state = ref<TagsShown | null>(null);

  function show(tags: Tag[]) {
    state.value = { tags, putting: false, removing: null, failed: false };
  }

  async function put(bookId: string, name: string) {
    if (state.value === null) return;
    const names = [...namesOfMine(state.value), name];
    await send(bookId, names, { ...state.value, putting: true });
  }

  async function remove(bookId: string, name: string) {
    if (state.value === null) return;
    const names = namesOfMine(state.value).filter((kept) => kept !== name);
    await send(bookId, names, { ...state.value, removing: name });
  }

  async function send(bookId: string, names: string[], sending: TagsShown) {
    state.value = { ...sending, failed: false };
    const sent = state.value;
    const answer = await tagsApi.set(bookId, names).catch(() => null);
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

function namesOfMine(shown: TagsShown): string[] {
  return shown.tags.filter((tag) => tag.mine).map((tag) => tag.name);
}
