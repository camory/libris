import { ref, type Ref } from "vue";
import type { WishesApi } from "./WishesApi";

export type TakeBackState =
  { status: "ready" } | { status: "takingBack" } | { status: "takenBack" };

export function useTakeBackWish(wishesApi: WishesApi): {
  state: Ref<TakeBackState>;
  takeBack: (editionId: string) => Promise<void>;
} {
  const state = ref<TakeBackState>({ status: "ready" });

  async function takeBack(editionId: string) {
    state.value = { status: "takingBack" };
    await wishesApi.takeBack(editionId);
    state.value = { status: "takenBack" };
  }

  return { state, takeBack };
}
