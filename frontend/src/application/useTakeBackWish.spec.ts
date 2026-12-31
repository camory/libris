import { describe, expect, it } from "vitest";
import { romanceDawn } from "../fixture/Editions";
import { FakeWishesApi } from "../fixture/FakeWishesApi";
import { lea } from "../fixture/Readers";
import { useTakeBackWish } from "./useTakeBackWish";

describe("useTakeBackWish", () => {
  it("takes the wish back by the edition's id", async () => {
    // Given
    const wishesApi = new FakeWishesApi(lea);
    const { takeBack } = useTakeBackWish(wishesApi);

    // When
    await takeBack(romanceDawn.id);

    // Then
    expect(wishesApi.asked).toEqual([{ takeBack: romanceDawn.id }]);
  });
});
