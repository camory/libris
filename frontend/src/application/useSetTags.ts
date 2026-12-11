import { ref, type Ref } from "vue";
import type { Tag } from "../domain/Tag";
import type { TagsApi } from "./TagsApi";

export interface TagsShown {
  tags: Tag[];
  putting: boolean;
  removing: string | null;
}

export function useSetTags(tagsApi: TagsApi): {
  state: Ref<TagsShown | null>;
  show: (tags: Tag[]) => void;
  put: (bookId: string, name: string) => Promise<void>;
  remove: (bookId: string, name: string) => Promise<void>;
} {
  const state = ref<TagsShown | null>(null);

  function show(tags: Tag[]) {
    state.value = { tags, putting: false, removing: null };
  }

  async function put(bookId: string, name: string) {
    if (state.value === null) return;
    const mine = state.value.tags.filter((tag) => tag.mine);
    state.value = { ...state.value, putting: true };
    const sent = state.value;
    const answer = await tagsApi.set(bookId, [
      ...mine.map((tag) => tag.name),
      name,
    ]);
    if (state.value !== sent) return;
    if (answer.outcome === "set") show(answer.tags);
  }

  async function remove(bookId: string, name: string) {
    if (state.value === null) return;
    const mine = state.value.tags.filter((tag) => tag.mine);
    state.value = { ...state.value, removing: name };
    const sent = state.value;
    const answer = await tagsApi.set(
      bookId,
      mine.map((tag) => tag.name).filter((kept) => kept !== name),
    );
    if (state.value !== sent) return;
    if (answer.outcome === "set") show(answer.tags);
  }

  return { state, show, put, remove };
}
