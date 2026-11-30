import { ref, type Ref } from "vue";
import type { Reading, ReadingState } from "../domain/Reading";
import type { ReadingsApi } from "./ReadingsApi";

export interface ReadingShown {
  reading: Reading;
  choosing: ReadingState | null;
  giving: number | null;
}

export type ReadingChange = { state: ReadingState } | { rating: number };

export function useSetReading(readingsApi: ReadingsApi): {
  state: Ref<ReadingShown | null>;
  show: (mine: Reading | null) => void;
  set: (bookId: string, change: ReadingChange) => Promise<void>;
} {
  const state = ref<ReadingShown | null>(null);

  function show(mine: Reading | null) {
    state.value = {
      reading: mine ?? { state: null, rating: null },
      choosing: null,
      giving: null,
    };
  }

  async function set(bookId: string, change: ReadingChange) {
    if (state.value === null) return;
    const reading = { ...state.value.reading, ...change };
    state.value =
      "state" in change
        ? { ...state.value, choosing: change.state }
        : { ...state.value, giving: change.rating };
    const answer = await readingsApi.set(bookId, reading);
    if (answer.outcome === "set" && answer.reading !== null)
      show(answer.reading);
  }

  return { state, show, set };
}
