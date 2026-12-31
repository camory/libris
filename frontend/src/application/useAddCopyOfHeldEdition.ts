import { ref, type Ref } from "vue";
import type { BookshelfApi } from "./BookshelfApi";
import type { MeApi } from "./MeApi";
import type { AddState } from "./useAddCopyToBookshelf";

export function useAddCopyOfHeldEdition(
  meApi: MeApi,
  bookshelfApi: BookshelfApi,
): {
  state: Ref<AddState>;
  add: (editionId: string) => Promise<void>;
} {
  const state = ref<AddState>({ status: "ready" });

  async function add(editionId: string) {
    state.value = { status: "adding" };
    const reader = await meApi.currentReader();
    const answer = await bookshelfApi.addHeld(
      reader.defaultBookshelf.id,
      editionId,
    );
    if (answer.outcome === "added")
      state.value = {
        status: "added",
        copy: answer.copy,
        editionId: answer.editionId,
        readings: answer.readings,
        tags: answer.tags,
        wishes: answer.wishes,
      };
  }

  return { state, add };
}
