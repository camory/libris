import { ref, type Ref } from "vue";
import type { EditionPreview } from "../domain/EditionPreview";
import type { EditionWishes } from "../domain/Wish";
import type { WishesApi } from "./WishesApi";

export type WishState =
  | { status: "ready" }
  | { status: "wishing" }
  | { status: "wished"; editionId: string; wishes: EditionWishes }
  | { status: "notWished" };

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
    try {
      const answer = await wishesApi.wishEdition(edition, coverSource);
      state.value =
        answer.outcome === "wished"
          ? {
              status: "wished",
              editionId: answer.editionId,
              wishes: answer.wishes,
            }
          : { status: "notWished" };
    } catch {
      state.value = { status: "notWished" };
    }
  }

  return { state, wish };
}
