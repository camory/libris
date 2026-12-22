import { ref, type Ref } from "vue";
import type { ReaderBookshelf } from "../domain/ReaderBookshelf";
import type { BookshelvesApi } from "./BookshelvesApi";

export type ReaderBookshelvesState =
  | { status: "loading" }
  | { status: "listed"; memberships: ReaderBookshelf[] }
  | { status: "unavailable" };

export function useListReaderBookshelves(bookshelvesApi: BookshelvesApi): {
  state: Ref<ReaderBookshelvesState>;
  list: () => Promise<void>;
} {
  const state = ref<ReaderBookshelvesState>({ status: "loading" });

  async function list() {
    try {
      state.value = {
        status: "listed",
        memberships: await bookshelvesApi.memberships(),
      };
    } catch {
      state.value = { status: "unavailable" };
    }
  }

  return { state, list };
}
