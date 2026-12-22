import { describe, expect, it } from "vitest";
import type { Edition } from "../domain/Edition";
import {
  asterixEtSesAmis,
  asterixLeGaulois,
  lePetitPrince,
  romanceDawn,
} from "../fixture/Editions";
import { FakeReadingsApi } from "../fixture/FakeReadingsApi";
import { useListCurrentReadings } from "./useListCurrentReadings";

describe("useListCurrentReadings", () => {
  it("lists the ouvrages En cours and À lire in the order Libris answers", async () => {
    // Given
    const readings = new FakeReadingsApi([
      asterixLeGaulois,
      asterixEtSesAmis,
      lePetitPrince,
      romanceDawn,
    ])
      .readerHasSet({ state: "FINISHED", rating: 5 }, lePetitPrince)
      .readerHasSet({ state: "READING", rating: null }, asterixLeGaulois)
      .readerHasSet({ state: "READING", rating: 4 }, romanceDawn)
      .readerHasSet({ state: "TO_READ", rating: null }, asterixEtSesAmis);
    const { state, list } = useListCurrentReadings(readings);
    const before = state.value;

    // When
    await list();

    // Then
    expect(before).toEqual({ status: "loading" });
    expect(state.value).toEqual({
      status: "listed",
      editions: {
        READING: [romanceDawn, asterixLeGaulois],
        TO_READ: [asterixEtSesAmis],
      },
    });
  });

  it("is unavailable when Libris does not answer", async () => {
    // Given
    const { state, list } = useListCurrentReadings(
      new FakeReadingsApi().doesNotAnswer(),
    );

    // When
    const listed = list();

    // Then
    await expect(listed).resolves.toBeUndefined();
    expect(state.value).toEqual({ status: "unavailable" });
  });

  it("is unavailable when one list does not come", async () => {
    // Given
    const readings = new ToReadNotAnswering([romanceDawn]).readerHasSet(
      { state: "READING", rating: null },
      romanceDawn,
    );
    const { state, list } = useListCurrentReadings(readings);

    // When
    await list();

    // Then
    expect(state.value).toEqual({ status: "unavailable" });
  });
});

class ToReadNotAnswering extends FakeReadingsApi {
  override list(state: "READING" | "TO_READ"): Promise<Edition[]> {
    if (state === "TO_READ")
      return Promise.reject(new TypeError("Failed to fetch"));
    return super.list(state);
  }
}
