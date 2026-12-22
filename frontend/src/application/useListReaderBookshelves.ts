import { ref, type Ref } from "vue";
import type { ReaderBookshelf } from "../domain/ReaderBookshelf";
import type { BookshelvesApi } from "./BookshelvesApi";

export type ReaderBookshelvesState =
  | { status: "loading" }
  | { status: "listed"; readerBookshelves: ReaderBookshelf[] }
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
        readerBookshelves: await bookshelvesApi.readerBookshelves(),
      };
    } catch {
      state.value = { status: "unavailable" };
    }
  }

  return { state, list };
}
