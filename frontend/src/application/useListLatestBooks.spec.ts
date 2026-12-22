import { describe, expect, it } from "vitest";
import {
  asterixLeGaulois,
  lePetitPrince,
  romanceDawn,
} from "../fixture/Editions";
import { FakeCatalogueApi } from "../fixture/FakeCatalogueApi";
import { useListLatestBooks } from "./useListLatestBooks";

describe("useListLatestBooks", () => {
  it("lists the latest ouvrages in the order Libris answers", async () => {
    // Given
    const catalogue = new FakeCatalogueApi([]).latestAre([
      romanceDawn,
      lePetitPrince,
      asterixLeGaulois,
    ]);
    const { state, list } = useListLatestBooks(catalogue);
    const before = state.value;

    // When
    await list();

    // Then
    expect(before).toEqual({ status: "loading" });
    expect(state.value).toEqual({
      status: "listed",
      books: [romanceDawn, lePetitPrince, asterixLeGaulois],
    });
  });

  it("says the latest ouvrages are unavailable when Libris does not answer", async () => {
    // Given
    const catalogue = new FakeCatalogueApi([]).latestDoNotAnswer();
    const { state, list } = useListLatestBooks(catalogue);

    // When
    await list();

    // Then
    expect(state.value).toEqual({ status: "unavailable" });
  });
});
