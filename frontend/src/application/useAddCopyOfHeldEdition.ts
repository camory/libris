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
    await bookshelfApi.addHeld("", editionId);
  }

  return { state, add };
}
