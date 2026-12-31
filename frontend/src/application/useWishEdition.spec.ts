import { describe, expect, it } from "vitest";
import type { Reader } from "../domain/Reader";
import { onePiece1 } from "../fixture/EditionPreviews";
import { romanceDawn } from "../fixture/Editions";
import { FakeWishesApi } from "../fixture/FakeWishesApi";
import { lea } from "../fixture/Readers";
import type { WishEditionAnswer } from "./WishesApi";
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

  it("is wished with the wishes Libris answered", async () => {
    // Given
    const tomsWish = { reader: tom, wishedAt: new Date(2026, 11, 28) };
    const { state, wish } = useWishEdition(
      new FakeWishesApi(lea)
        .theWishStores(romanceDawn)
        .anotherReaderHasWished(romanceDawn, [tomsWish])
        .readerHasWished(romanceDawn, new Date(2026, 11, 30)),
    );

    // When
    await wish(onePiece1, null);

    // Then
    expect(state.value).toEqual({
      status: "wished",
      editionId: romanceDawn.id,
      wishes: {
        mine: { wishedAt: new Date(2026, 11, 30) },
        others: [tomsWish],
      },
    });
  });

  it("is not wished when Libris refuses the wish", async () => {
    // Given
    const { state, wish } = useWishEdition(new LibrisRefusingTheWish(lea));

    // When
    await wish(onePiece1, null);

    // Then
    expect(state.value).toEqual({ status: "notWished" });
  });

  it("is not wished when Libris does not answer the wish", async () => {
    // Given
    const { state, wish } = useWishEdition(
      new FakeWishesApi(lea).doesNotAnswer(),
    );

    // When
    await wish(onePiece1, null);

    // Then
    expect(state.value).toEqual({ status: "notWished" });
  });
});

const tom: Reader = {
  id: "0199c0de-1000-7000-8000-000000000007",
  displayName: "Tom",
};

class LibrisRefusingTheWish extends FakeWishesApi {
  override wishEdition(): Promise<WishEditionAnswer> {
    return Promise.resolve({
      outcome: "problem",
      type: "/problems/validation",
    });
  }
}
