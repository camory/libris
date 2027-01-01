import { ref, type Ref } from "vue";
import type { CurrentReader } from "../domain/CurrentReader";
import type { ReaderBookshelf } from "../domain/ReaderBookshelf";
import type { BookshelvesApi } from "./BookshelvesApi";
import type { MeApi } from "./MeApi";

export type BookshelfChoicesState =
  | { status: "loading" }
  | {
      status: "listed";
      reader: CurrentReader;
      readerBookshelves: ReaderBookshelf[];
    }
  | { status: "unavailable" };

export function useListBookshelfChoices(
  meApi: MeApi,
  bookshelvesApi: BookshelvesApi,
): {
  state: Ref<BookshelfChoicesState>;
  list: () => Promise<void>;
} {
  const state = ref<BookshelfChoicesState>({ status: "loading" });

  async function list() {
    try {
      const [reader, readerBookshelves] = await Promise.all([
        meApi.currentReader(),
        bookshelvesApi.readerBookshelves(),
      ]);
      state.value = { status: "listed", reader, readerBookshelves };
    } catch {
      state.value = { status: "unavailable" };
    }
  }

  return { state, list };
}
