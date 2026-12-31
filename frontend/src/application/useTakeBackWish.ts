import type { WishesApi } from "./WishesApi";

export function useTakeBackWish(wishesApi: WishesApi): {
  takeBack: (editionId: string) => Promise<void>;
} {
  async function takeBack(editionId: string) {
    await wishesApi.takeBack(editionId);
  }

  return { takeBack };
}
