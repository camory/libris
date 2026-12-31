import { describe, expect, it } from "vitest";
import { romanceDawn } from "../fixture/Editions";
import { FakeWishesApi } from "../fixture/FakeWishesApi";
import { lea } from "../fixture/Readers";
import type { WishAnswer } from "./WishesApi";
import { useWishHeldEdition } from "./useWishHeldEdition";

describe("useWishHeldEdition", () => {
  it("is ready, then wishing while the wish is sent", () => {
    // Given
    const { state, wish } = useWishHeldEdition(
      new FakeWishesApi(lea).answersAfter(new Promise<void>(() => {})),
    );
    const before = state.value;

    // When
    void wish(romanceDawn.id);

    // Then
    expect(before).toEqual({ status: "ready" });
    expect(state.value).toEqual({ status: "wishing" });
  });

  it("wishes the edition by its id", async () => {
    // Given
    const wishesApi = new FakeWishesApi(lea);
    const { wish } = useWishHeldEdition(wishesApi);

    // When
    await wish(romanceDawn.id);

    // Then
    expect(wishesApi.asked).toEqual([{ wish: romanceDawn.id }]);
  });

  it("is wished with the wish Libris answered", async () => {
    // Given
    const { state, wish } = useWishHeldEdition(
      new FakeWishesApi(lea).readerHasWished(
        romanceDawn,
        new Date(2026, 11, 30),
      ),
    );

    // When
    await wish(romanceDawn.id);

    // Then
    expect(state.value).toEqual({
      status: "wished",
      wish: { wishedAt: new Date(2026, 11, 30) },
    });
  });

  it("is not wished when Libris refuses the wish", async () => {
    // Given
    const { state, wish } = useWishHeldEdition(new LibrisRefusingTheWish(lea));

    // When
    await wish(romanceDawn.id);

    // Then
    expect(state.value).toEqual({ status: "notWished" });
  });

  it("is not wished when Libris does not answer the wish", async () => {
    // Given
    const { state, wish } = useWishHeldEdition(
      new FakeWishesApi(lea).doesNotAnswer(),
    );

    // When
    await wish(romanceDawn.id);

    // Then
    expect(state.value).toEqual({ status: "notWished" });
  });
});

class LibrisRefusingTheWish extends FakeWishesApi {
  override wish(): Promise<WishAnswer> {
    return Promise.resolve({
      outcome: "problem",
      type: "/problems/not-found",
    });
  }
}
