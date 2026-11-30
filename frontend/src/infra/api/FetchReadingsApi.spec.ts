import { describe, expect, inject, it } from "vitest";
import { FetchReadingsApi } from "./FetchReadingsApi";

describe("FetchReadingsApi", () => {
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
});

const states = ["TO_READ", "READING", "FINISHED", "ABANDONED"];

function isReading(value: { state: unknown; rating: unknown }) {
  return (
    (value.state === null || states.includes(value.state as string)) &&
    (value.rating === null || typeof value.rating === "number")
  );
}

const aReadingOrNull = expect.toSatisfy(
  (value: unknown) =>
    value === null ||
    (Object.keys(value as object)
      .sort()
      .join() === "rating,state" &&
      isReading(value as { state: unknown; rating: unknown })),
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
