import type { WishAnswer } from "../../application/WishesApi";
import { wishOf, type WishResponse } from "./wishesOf";

export class FetchWishesApi {
  constructor(private readonly baseUrl: string) {}

  async wish(editionId: string): Promise<WishAnswer> {
    const response = await fetch(
      `${this.baseUrl}/api/v1/me/wishes/${encodeURIComponent(editionId)}`,
      {
        method: "PUT",
        headers: { Accept: "application/json" },
      },
    );
    const body = (await response.json()) as WishResponse;
    return { outcome: "wished", wish: wishOf(body) };
  }
}
