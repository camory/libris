import { describe, expect, it } from "vitest";
import { romanceDawn } from "../fixture/Editions";
import { FakeWishesApi } from "../fixture/FakeWishesApi";
import { lea } from "../fixture/Readers";
import { useTakeBackWish } from "./useTakeBackWish";

describe("useTakeBackWish", () => {
  it("is ready, then taking back while the take-back is sent", () => {
    // Given
    const { state, takeBack } = useTakeBackWish(
      new FakeWishesApi(lea).answersAfter(new Promise<void>(() => {})),
    );
    const before = state.value;

    // When
    void takeBack(romanceDawn.id);

    // Then
    expect(before).toEqual({ status: "ready" });
    expect(state.value).toEqual({ status: "takingBack" });
  });

  it("takes the wish back by the edition's id", async () => {
    // Given
    const wishesApi = new FakeWishesApi(lea);
    const { takeBack } = useTakeBackWish(wishesApi);

    // When
    await takeBack(romanceDawn.id);

    // Then
    expect(wishesApi.asked).toEqual([{ takeBack: romanceDawn.id }]);
  });

  it("is taken back once Libris has answered", async () => {
    // Given
    const { state, takeBack } = useTakeBackWish(new FakeWishesApi(lea));

    // When
    await takeBack(romanceDawn.id);

    // Then
    expect(state.value).toEqual({ status: "takenBack" });
  });

  it("is not taken back when Libris does not answer", async () => {
    // Given
    const { state, takeBack } = useTakeBackWish(
      new FakeWishesApi(lea).doesNotAnswer(),
    );

    // When
    await takeBack(romanceDawn.id);

    // Then
    expect(state.value).toEqual({ status: "notTakenBack" });
  });
});
