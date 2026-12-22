import { ref, type Ref } from "vue";
import type { Edition } from "../domain/Edition";
import type { ReadingsApi } from "./ReadingsApi";

export type CurrentReadingsState =
  | { status: "loading" }
  | { status: "listed"; editions: { READING: Edition[]; TO_READ: Edition[] } }
  | { status: "unavailable" };

export function useListCurrentReadings(readingsApi: ReadingsApi): {
  state: Ref<CurrentReadingsState>;
  list: () => Promise<void>;
} {
  const state = ref<CurrentReadingsState>({ status: "loading" });

  async function list() {
    try {
      const [reading, toRead] = await Promise.all([
        readingsApi.list("READING"),
        readingsApi.list("TO_READ"),
      ]);
      state.value = {
        status: "listed",
        editions: { READING: reading, TO_READ: toRead },
      };
    } catch {
      state.value = { status: "unavailable" };
    }
  }

  return { state, list };
}
