import { ref, type Ref } from "vue";
import type { Wishes } from "../domain/Wish";
import type { WishesApi } from "./WishesApi";

export type WishesState =
  { status: "loading" } | { status: "listed"; wishes: Wishes };

export function useListWishes(wishesApi: WishesApi): {
  state: Ref<WishesState>;
  list: () => Promise<void>;
} {
  const state = ref<WishesState>({ status: "loading" });

  async function list() {
    state.value = { status: "listed", wishes: await wishesApi.wishes() };
  }

  return { state, list };
}
