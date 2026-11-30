import { describe, expect, it } from "vitest";
import type { Book } from "../domain/Book";
import type { BookReadings } from "../domain/Reading";
import { asterixLeGaulois } from "../fixture/Books";
import { FakeReadingsApi } from "../fixture/FakeReadingsApi";
import type { ReadingsApi, SetReadingAnswer } from "./ReadingsApi";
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

  it("holds no reading as one with no state and no rating", async () => {
    // Given
    const { state, find } = useSetReading(new FakeReadingsApi());

    // When
    await find(asterixLeGaulois.id);

    // Then
    expect(state.value).toEqual({
      status: "shown",
      reading: { state: null, rating: null },
      choosing: null,
    });
  });

  it("has nothing to show when Libris does not answer", async () => {
    // Given
    const { state, find } = useSetReading(
      new FakeReadingsApi().doesNotAnswer(),
    );

    // When
    await find(asterixLeGaulois.id);

    // Then
    expect(state.value).toEqual({ status: "unavailable" });
  });

  it("sends the state chosen with the rating as it stands", async () => {
    // Given
    const readingsApi = new FakeReadingsApi().readerHasSet(
      { state: "TO_READ", rating: 3 },
      asterixLeGaulois,
    );
    const { state, find, set } = useSetReading(readingsApi);
    await find(asterixLeGaulois.id);

    // When
    await set(asterixLeGaulois.id, "READING");

    // Then
    expect(readingsApi.asked.at(-1)).toEqual({
      bookId: asterixLeGaulois.id,
      reading: { state: "READING", rating: 3 },
    });
    expect(state.value).toEqual({
      status: "shown",
      reading: { state: "READING", rating: 3 },
      choosing: null,
    });
  });

  it("shows the state chosen once Libris answers, not before", async () => {
    // Given
    const { state, find, set } = useSetReading(new LibrisNotSaving());
    await find(asterixLeGaulois.id);

    // When
    void set(asterixLeGaulois.id, "READING");

    // Then
    expect(state.value).toEqual({
      status: "shown",
      reading: { state: "TO_READ", rating: null },
      choosing: "READING",
    });
  });
});

class LibrisNotSaving implements ReadingsApi {
  of(): Promise<BookReadings> {
    return Promise.resolve({
      mine: { state: "TO_READ", rating: null },
      household: [],
    });
  }

  set(): Promise<SetReadingAnswer> {
    return new Promise(() => {});
  }

  list(): Promise<Book[]> {
    return Promise.resolve([]);
  }
}
