import { describe, expect, it } from "vitest";
import { onePiece1 } from "../fixture/EditionPreviews";
import { romanceDawn } from "../fixture/Editions";
import { FakeWishesApi } from "../fixture/FakeWishesApi";
import { lea } from "../fixture/Readers";
import { useWishEdition } from "./useWishEdition";

describe("useWishEdition", () => {
  it("wishes the edition, with the source of its cover", async () => {
    // Given
    const wishesApi = new FakeWishesApi(lea).theWishStores(romanceDawn);
    const { wish } = useWishEdition(wishesApi);

    // When
    await wish(onePiece1, "Open Library");

    // Then
    expect(wishesApi.asked).toEqual([
      { wishEdition: onePiece1, coverSource: "Open Library" },
    ]);
  });
});
