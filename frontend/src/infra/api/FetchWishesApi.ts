import type { WishAnswer } from "../../application/WishesApi";
import { problemOf, validationOrNotFound } from "./problemOf";
import { wishOf, type WishResponse } from "./wishesOf";

export class FetchWishesApi {
  constructor(private readonly baseUrl: string) {}

  async wish(editionId: string): Promise<WishAnswer> {
    const response = await fetch(
      `${this.baseUrl}/api/v1/me/wishes/${encodeURIComponent(editionId)}`,
      {
        method: "PUT",
        headers: {
          Accept: "application/json, application/problem+json",
          "X-Requested-With": "XMLHttpRequest",
        },
      },
    );
    if (response.status !== 200)
      return problemOf(response, validationOrNotFound);
    const body = (await response.json()) as WishResponse;
    return { outcome: "wished", wish: wishOf(body) };
  }
}
