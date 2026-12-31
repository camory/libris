import { describe, expect, inject, it } from "vitest";
import { aWish } from "../../fixture/WishShapes";
import { FetchWishesApi } from "./FetchWishesApi";

describe("FetchWishesApi", () => {
  it("answers the wish made by the edition's id", async () => {
    // Given
    const api = new FetchWishesApi(inject("mockBaseUrl"));

    // When
    const answer = await api.wish("3c4d5e6f-7a8b-4c9d-8e0f-1a2b3c4d5e6f");

    // Then
    expect(answer).toEqual({ outcome: "wished", wish: aWish });
  });
});
