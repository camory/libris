import { ref, type Ref } from "vue";
import type { CurrentReader } from "../domain/CurrentReader";
import type { Wishes } from "../domain/Wish";
import type { MeApi } from "./MeApi";
import type { WishesApi } from "./WishesApi";

export type WishesState =
  | { status: "loading" }
  | { status: "listed"; reader: CurrentReader; wishes: Wishes }
  | { status: "unavailable" };

export function useListWishes(
  meApi: MeApi,
  wishesApi: WishesApi,
): {
  state: Ref<WishesState>;
  list: () => Promise<void>;
} {
  const state = ref<WishesState>({ status: "loading" });

  async function list() {
    try {
      const [reader, wishes] = await Promise.all([
        meApi.currentReader(),
        wishesApi.wishes(),
      ]);
      state.value = { status: "listed", reader, wishes };
    } catch {
      state.value = { status: "unavailable" };
    }
  }

  return { state, list };
}
