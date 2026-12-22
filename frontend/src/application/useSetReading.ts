import { ref, type Ref } from "vue";
import {
  readingToggled,
  type Reading,
  type ReadingChange,
  type ReadingState,
} from "../domain/Reading";
import type { ReadingsApi } from "./ReadingsApi";

export interface ReadingShown {
  reading: Reading;
  choosing: ReadingState | null;
  giving: number | null;
  failed: boolean;
}

export function useSetReading(readingsApi: ReadingsApi): {
  state: Ref<ReadingShown | null>;
  show: (mine: Reading | null) => void;
  set: (editionId: string, change: ReadingChange) => Promise<void>;
} {
  const state = ref<ReadingShown | null>(null);

  function show(mine: Reading | null) {
    state.value = {
      reading: mine ?? { state: null, rating: null },
      choosing: null,
      giving: null,
      failed: false,
    };
  }

  async function set(editionId: string, change: ReadingChange) {
    if (state.value === null) return;
    const held = state.value.reading;
    const reading = readingToggled(held, change);
    state.value =
      "state" in change
        ? { ...state.value, choosing: change.state, failed: false }
        : { ...state.value, giving: change.rating, failed: false };
    const sent = state.value;
    const answer = await readingsApi.set(editionId, reading).catch(() => null);
    if (state.value !== sent) return;
    if (answer?.outcome === "set") show(answer.reading);
    else
      state.value = {
        reading: held,
        choosing: null,
        giving: null,
        failed: true,
      };
  }

  return { state, show, set };
}
