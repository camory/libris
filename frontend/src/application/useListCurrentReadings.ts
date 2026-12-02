import { ref, type Ref } from "vue";
import type { Book } from "../domain/Book";
import type { ReadingsApi } from "./ReadingsApi";

export type CurrentReadingsState =
  | { status: "loading" }
  | { status: "listed"; books: { READING: Book[]; TO_READ: Book[] } };

export function useListCurrentReadings(readingsApi: ReadingsApi): {
  state: Ref<CurrentReadingsState>;
  list: () => Promise<void>;
} {
  const state = ref<CurrentReadingsState>({ status: "loading" });

  async function list() {
    const [reading, toRead] = await Promise.all([
      readingsApi.list("READING"),
      readingsApi.list("TO_READ"),
    ]);
    state.value = {
      status: "listed",
      books: { READING: reading, TO_READ: toRead },
    };
  }

  return { state, list };
}
