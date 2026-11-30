import { afterEach, describe, expect, inject, it, vi } from "vitest";
import { aBook } from "../../fixture/EditionShapes";
import { FetchReadingsApi } from "./FetchReadingsApi";

describe("FetchReadingsApi", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("reads the reader's reading and the household's of the ouvrage", async () => {
    // Given
    const api = new FetchReadingsApi(inject("mockBaseUrl"));

    // When
    const readings = await api.of("5e0c1b2a-3948-4d5e-8a6f-0b1c2d3e4f50");

    // Then
    expect(readings).toEqual({
      mine: aReadingOrNull,
      household: householdReadings,
    });
  });

  it("fails when Libris has no such ouvrage", async () => {
    // Given
    const api = new FetchReadingsApi(inject("mockBaseUrl"));

    // When
    const readings = api.of("3e4f5a6b-7c8d-4e9f-a0b1-c2d3e4f5a6b7");

    // Then
    await expect(readings).rejects.toThrow("404");
  });

  it("answers the reading saved", async () => {
    // Given
    const api = new FetchReadingsApi(inject("mockBaseUrl"));

    // When
    const answer = await api.set("3c4d5e6f-7a8b-4c9d-8e0f-1a2b3c4d5e6f", {
      state: "READING",
      rating: 4,
    });

    // Then
    expect(answer).toEqual({ outcome: "set", reading: aReading });
  });

  it("answers no reading once forgotten", async () => {
    // Given
    const api = new FetchReadingsApi(inject("mockBaseUrl"));

    // When
    const answer = await api.set("3c4d5e6f-7a8b-4c9d-8e0f-1a2b3c4d5e6f", {
      state: null,
      rating: null,
    });

    // Then
    expect(answer).toEqual({ outcome: "set", reading: null });
  });

  it("answers a problem when the reading is refused", async () => {
    // Given
    const api = new FetchReadingsApi(inject("mockBaseUrl"));

    // When
    const answer = await api.set("3c4d5e6f-7a8b-4c9d-8e0f-1a2b3c4d5e6f", {
      state: "READING",
      rating: 6,
    });

    // Then
    expect(answer).toEqual({
      outcome: "problem",
      type: "/problems/validation",
    });
  });

  it("answers a problem when the ouvrage is not in the reader's catalogue", async () => {
    // Given
    const api = new FetchReadingsApi(inject("mockBaseUrl"));

    // When
    const answer = await api.set("3e4f5a6b-7c8d-4e9f-a0b1-c2d3e4f5a6b7", {
      state: "READING",
      rating: 4,
    });

    // Then
    expect(answer).toEqual({ outcome: "problem", type: "/problems/not-found" });
  });

  it("says the save comes from the application", async () => {
    // Given
    const api = new FetchReadingsApi("http://libris.invalid");
    const sent: RequestInit[] = [];
    vi.stubGlobal("fetch", (_url: string, init: RequestInit) => {
      sent.push(init);
      return Promise.resolve(
        Response.json({ state: "READING", rating: 4 }, { status: 200 }),
      );
    });

    // When
    await api.set("3c4d5e6f-7a8b-4c9d-8e0f-1a2b3c4d5e6f", {
      state: "READING",
      rating: 4,
    });

    // Then
    expect(sent[0]).toMatchObject({
      method: "PUT",
      headers: { "X-Requested-With": "XMLHttpRequest" },
    });
  });

  it("answers the books whose reading has the state", async () => {
    // Given
    const api = new FetchReadingsApi(inject("mockBaseUrl"));

    // When
    const books = await api.list("TO_READ");

    // Then
    expect(books.length).toBeGreaterThan(0);
    for (const book of books) {
      expect(book).toEqual(aBook);
    }
  });

  it("fails when Libris refuses the state asked", async () => {
    // Given
    const api = new FetchReadingsApi(inject("mockBaseUrl"));

    // When
    const books = api.list("FINISHED" as "TO_READ");

    // Then
    await expect(books).rejects.toThrow("400");
  });
});

const states = ["TO_READ", "READING", "FINISHED", "ABANDONED"];

function isReading(value: { state: unknown; rating: unknown }) {
  return (
    (value.state === null || states.includes(value.state as string)) &&
    (value.rating === null || typeof value.rating === "number")
  );
}

const aReading = expect.toSatisfy(
  (value: unknown) =>
    value !== null &&
    typeof value === "object" &&
    Object.keys(value).sort().join() === "rating,state" &&
    isReading(value as { state: unknown; rating: unknown }),
  "a reading",
);

const aReadingOrNull = expect.toSatisfy(
  (value: unknown) => value === null || aReading.asymmetricMatch(value),
  "a reading or null",
);

const householdReadings = expect.toSatisfy(
  (value: unknown) =>
    Array.isArray(value) &&
    value.every(
      (reading) =>
        Object.keys(reading).sort().join() === "rating,reader,state" &&
        isReading(reading) &&
        Object.keys(reading.reader).sort().join() === "displayName,id" &&
        typeof reading.reader.id === "string" &&
        typeof reading.reader.displayName === "string",
    ),
  "household readings, each with its reader",
);
