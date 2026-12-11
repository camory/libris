import { ref, type Ref } from "vue";
import type { Tag } from "../domain/Tag";
import type { TagsApi } from "./TagsApi";

export interface TagsShown {
  tags: Tag[];
  putting: boolean;
}

export function useSetTags(tagsApi: TagsApi): {
  state: Ref<TagsShown | null>;
  show: (tags: Tag[]) => void;
} {
  const state = ref<TagsShown | null>(null);

  function show(tags: Tag[]) {
    state.value = { tags, putting: false };
  }

  return { state, show };
}
