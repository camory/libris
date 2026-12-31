import { ref, type Ref } from "vue";
import type { EditionPreview } from "../domain/EditionPreview";
import type { WishesApi } from "./WishesApi";

export type WishState = { status: "ready" } | { status: "wishing" };

export function useWishEdition(wishesApi: WishesApi): {
  state: Ref<WishState>;
  wish: (
    edition: EditionPreview<string | null>,
    coverSource: string | null,
  ) => Promise<void>;
} {
  const state = ref<WishState>({ status: "ready" });

  async function wish(
    edition: EditionPreview<string | null>,
    coverSource: string | null,
  ) {
    state.value = { status: "wishing" };
    await wishesApi.wishEdition(edition, coverSource);
  }

  return { state, wish };
}
