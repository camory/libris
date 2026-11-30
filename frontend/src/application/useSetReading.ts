import { ref, type Ref } from "vue";
import type { Reading, ReadingState } from "../domain/Reading";
import type { ReadingsApi } from "./ReadingsApi";

export interface ReadingShown {
  reading: Reading;
  choosing: ReadingState | null;
}

export function useSetReading(readingsApi: ReadingsApi): {
  state: Ref<ReadingShown | null>;
  show: (mine: Reading | null) => void;
  set: (bookId: string, chosen: ReadingState) => Promise<void>;
} {
  const state = ref<ReadingShown | null>(null);

  function show(mine: Reading | null) {
    state.value = {
      reading: mine ?? { state: null, rating: null },
      choosing: null,
    };
  }

  async function set(bookId: string, chosen: ReadingState) {
    if (state.value === null) return;
    const reading = { ...state.value.reading, state: chosen };
    state.value = { ...state.value, choosing: chosen };
    const answer = await readingsApi.set(bookId, reading);
    if (answer.outcome === "set" && answer.reading !== null)
      show(answer.reading);
  }

  return { state, show, set };
}
