import { ref, type Ref } from "vue";
import type { Wish } from "../domain/Wish";
import type { WishesApi } from "./WishesApi";

export type WishHeldState =
  | { status: "ready" }
  | { status: "wishing" }
  | { status: "wished"; wish: Wish };

export function useWishHeldEdition(wishesApi: WishesApi): {
  state: Ref<WishHeldState>;
  wish: (editionId: string) => Promise<void>;
} {
  const state = ref<WishHeldState>({ status: "ready" });

  async function wish(editionId: string) {
    state.value = { status: "wishing" };
    const answer = await wishesApi.wish(editionId);
    if (answer.outcome === "wished")
      state.value = { status: "wished", wish: answer.wish };
  }

  return { state, wish };
}
