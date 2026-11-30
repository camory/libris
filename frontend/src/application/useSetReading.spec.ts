import { describe, expect, it } from "vitest";
import { asterixLeGaulois } from "../fixture/Books";
import { FakeReadingsApi } from "../fixture/FakeReadingsApi";
import { useSetReading } from "./useSetReading";

describe("useSetReading", () => {
  it("holds the reader's reading once found", async () => {
    // Given
    const readingsApi = new FakeReadingsApi().readerHasSet(
      { state: "FINISHED", rating: 2 },
      asterixLeGaulois,
    );
    const { state, find } = useSetReading(readingsApi);

    // When
    await find(asterixLeGaulois.id);

    // Then
    expect(state.value).toEqual({
      status: "shown",
      reading: { state: "FINISHED", rating: 2 },
      choosing: null,
    });
  });
});
