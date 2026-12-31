import { ref, type Ref } from "vue";
import type { Wish } from "../domain/Wish";
import type { WishesApi } from "./WishesApi";

export type WishHeldState =
  | { status: "ready" }
  | { status: "wishing" }
  | { status: "wished"; wish: Wish }
  | { status: "notWished" };

export function useWishHeldEdition(wishesApi: WishesApi): {
  state: Ref<WishHeldState>;
  wish: (editionId: string) => Promise<void>;
} {
  const state = ref<WishHeldState>({ status: "ready" });

  async function wish(editionId: string) {
    state.value = { status: "wishing" };
    try {
      const answer = await wishesApi.wish(editionId);
      state.value =
        answer.outcome === "wished"
          ? { status: "wished", wish: answer.wish }
          : { status: "notWished" };
    } catch {
      state.value = { status: "notWished" };
    }
  }

  return { state, wish };
}
