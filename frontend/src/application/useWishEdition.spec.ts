import { describe, expect, it } from "vitest";
import { onePiece1 } from "../fixture/EditionPreviews";
import { romanceDawn } from "../fixture/Editions";
import { FakeWishesApi } from "../fixture/FakeWishesApi";
import { lea } from "../fixture/Readers";
import { useWishEdition } from "./useWishEdition";

describe("useWishEdition", () => {
  it("is ready, then wishing while the wish is sent", () => {
    // Given
    const { state, wish } = useWishEdition(
      new FakeWishesApi(lea).answersAfter(new Promise<void>(() => {})),
    );
    const before = state.value;

    // When
    void wish(onePiece1, null);

    // Then
    expect(before).toEqual({ status: "ready" });
    expect(state.value).toEqual({ status: "wishing" });
  });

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
