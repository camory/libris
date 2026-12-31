import { ref, type Ref } from "vue";
import type { WishesApi } from "./WishesApi";

export type WishHeldState = { status: "ready" } | { status: "wishing" };

export function useWishHeldEdition(wishesApi: WishesApi): {
  state: Ref<WishHeldState>;
  wish: (editionId: string) => Promise<void>;
} {
  const state = ref<WishHeldState>({ status: "ready" });

  async function wish(editionId: string) {
    state.value = { status: "wishing" };
    await wishesApi.wish(editionId);
  }

  return { state, wish };
}
