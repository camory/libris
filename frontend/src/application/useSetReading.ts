import { ref, type Ref } from "vue";
import type { Reading, ReadingState } from "../domain/Reading";
import type { ReadingsApi } from "./ReadingsApi";

export type ReadingShown =
  | { status: "loading" }
  | { status: "unavailable" }
  | { status: "shown"; reading: Reading; choosing: ReadingState | null };

export function useSetReading(readingsApi: ReadingsApi): {
  state: Ref<ReadingShown>;
  find: (bookId: string) => Promise<void>;
} {
  const state = ref<ReadingShown>({ status: "loading" });

  async function find(bookId: string) {
    try {
      const { mine } = await readingsApi.of(bookId);
      state.value = {
        status: "shown",
        reading: mine ?? { state: null, rating: null },
        choosing: null,
      };
    } catch {
      state.value = { status: "unavailable" };
    }
  }

  return { state, find };
}
