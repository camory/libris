import { describe, expect, it } from "vitest";
import { romanceDawn } from "../fixture/Editions";
import { FakeWishesApi } from "../fixture/FakeWishesApi";
import { lea } from "../fixture/Readers";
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
});
