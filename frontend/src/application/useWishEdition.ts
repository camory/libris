import type { EditionPreview } from "../domain/EditionPreview";
import type { WishesApi } from "./WishesApi";

export function useWishEdition(wishesApi: WishesApi): {
  wish: (
    edition: EditionPreview<string | null>,
    coverSource: string | null,
  ) => Promise<void>;
} {
  async function wish(
    edition: EditionPreview<string | null>,
    coverSource: string | null,
  ) {
    await wishesApi.wishEdition(edition, coverSource);
  }

  return { wish };
}
