import { describe, expect, it } from "vitest";
import type { KnownReader } from "./KnownReader";
import { householdInOrder, readingToggled } from "./Reading";
import type { HouseholdReading } from "./Reading";

describe("readingToggled", () => {
  it("clears the state held when it is chosen again, the rating kept", () => {
    // When
    const reading = readingToggled(
      { state: "READING", rating: 4 },
      { state: "READING" },
    );

    // Then
    expect(reading).toEqual({ state: null, rating: 4 });
  });

  it("clears the rating held when it is given again, the state kept", () => {
    // When
    const reading = readingToggled(
      { state: "READING", rating: 4 },
      { rating: 4 },
    );

    // Then
    expect(reading).toEqual({ state: "READING", rating: null });
  });

  it("sets a state other than the one held, the rating kept", () => {
    // When
    const reading = readingToggled(
      { state: "TO_READ", rating: 3 },
      { state: "READING" },
    );

    // Then
    expect(reading).toEqual({ state: "READING", rating: 3 });
  });

  it("sets a rating other than the one held, the state kept", () => {
    // When
    const reading = readingToggled(
      { state: "TO_READ", rating: 3 },
      { rating: 5 },
    );

    // Then
    expect(reading).toEqual({ state: "TO_READ", rating: 5 });
  });
});

describe("householdInOrder", () => {
  it("answers the readings by their reader's display name", () => {
    // When
    const readings = householdInOrder([readingOf(zoe), readingOf(tom)], "fr");

    // Then
    expect(readerNames(readings)).toEqual(["Tom", "Zoé"]);
  });

  it("ignores case and accents in the names", () => {
    // When
    const readings = householdInOrder(
      [
        readingOf({ ...zoe, displayName: "zoé" }),
        readingOf(emile),
        readingOf(tom),
      ],
      "fr",
    );

    // Then
    expect(readerNames(readings)).toEqual(["Émile", "Tom", "zoé"]);
  });

  it("leaves the readings it is given as they were", () => {
    // Given
    const given = [readingOf(zoe), readingOf(tom)];

    // When
    householdInOrder(given, "fr");

    // Then
    expect(readerNames(given)).toEqual(["Zoé", "Tom"]);
  });
});

function readingOf(reader: KnownReader): HouseholdReading {
  return { reader, state: "FINISHED", rating: null };
}

function readerNames(readings: HouseholdReading[]): string[] {
  return readings.map((reading) => reading.reader.displayName);
}

const tom: KnownReader = {
  id: "0199c0de-1000-7000-8000-000000000007",
  displayName: "Tom",
};

const emile: KnownReader = {
  id: "0199c0de-1000-7000-8000-000000000009",
  displayName: "Émile",
};

const zoe: KnownReader = {
  id: "0199c0de-1000-7000-8000-000000000008",
  displayName: "Zoé",
};
