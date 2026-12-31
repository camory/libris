import { describe, expect, it } from "vitest";
import { asterixLeGaulois } from "../fixture/Editions";
import { FakeMeApi } from "../fixture/FakeMeApi";
import { FakeWishesApi } from "../fixture/FakeWishesApi";
import { chloe, lea } from "../fixture/Readers";
import type { MeApi } from "./MeApi";
import { useListWishes } from "./useListWishes";

describe("useListWishes", () => {
  it("lists the readers and the editions Libris answers, for the reader", async () => {
    // Given
    const chloesWish = {
      reader: chloe,
      wishedAt: new Date("2026-12-29T18:30:00Z"),
    };
    const { state, list } = useListWishes(
      new FakeMeApi(lea),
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
      reader: lea,
      wishes: {
        readers: [chloe],
        editions: [{ edition: asterixLeGaulois, wishes: [chloesWish] }],
      },
    });
  });

  it("is unavailable when Libris does not answer", async () => {
    // Given
    const { state, list } = useListWishes(
      new FakeMeApi(lea),
      new FakeWishesApi(lea).doesNotAnswer(),
    );

    // When
    const listed = list();

    // Then
    await expect(listed).resolves.toBeUndefined();
    expect(state.value).toEqual({ status: "unavailable" });
  });

  it("is unavailable when Libris does not say who reads", async () => {
    // Given
    const noReader: MeApi = {
      currentReader: () => Promise.reject(new TypeError("Failed to fetch")),
    };
    const { state, list } = useListWishes(noReader, new FakeWishesApi(lea));

    // When
    const listed = list();

    // Then
    await expect(listed).resolves.toBeUndefined();
    expect(state.value).toEqual({ status: "unavailable" });
  });
});
