import { describe, expect, it } from "vitest";
import { asterixLeGaulois } from "../fixture/Editions";
import { FakeWishesApi } from "../fixture/FakeWishesApi";
import { chloe, lea } from "../fixture/Readers";
import { useListWishes } from "./useListWishes";

describe("useListWishes", () => {
  it("lists the readers and the editions Libris answers", async () => {
    // Given
    const chloesWish = {
      reader: chloe,
      wishedAt: new Date("2026-12-29T18:30:00Z"),
    };
    const { state, list } = useListWishes(
      new FakeWishesApi(lea)
        .sharingReadersAre([chloe])
        .anotherReaderHasWished(asterixLeGaulois, [chloesWish]),
    );
    const before = state.value;

    // When
    await list();

    // Then
    expect(before).toEqual({ status: "loading" });
    expect(state.value).toEqual({
      status: "listed",
      wishes: {
        readers: [chloe],
        editions: [{ edition: asterixLeGaulois, wishes: [chloesWish] }],
      },
    });
  });

  it("is unavailable when Libris does not answer", async () => {
    // Given
    const { state, list } = useListWishes(
      new FakeWishesApi(lea).doesNotAnswer(),
    );

    // When
    const listed = list();

    // Then
    await expect(listed).resolves.toBeUndefined();
    expect(state.value).toEqual({ status: "unavailable" });
  });
});
