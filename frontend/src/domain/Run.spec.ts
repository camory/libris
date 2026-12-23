import { describe, expect, it } from "vitest";
import type { Edition } from "./Edition";
import { runsOf } from "./Run";

describe("runsOf", () => {
  it("reads a tome alone as a run of its own", () => {
    // Given
    const editions = [tome(3), tome(1)];

    // When
    const runs = runsOf(editions);

    // Then
    expect(runs).toEqual({
      owned: [
        { first: 1, last: 1 },
        { first: 3, last: 3 },
      ],
      missing: [{ first: 2, last: 2 }],
    });
  });

  it("fills a tome once for two editions of it", () => {
    // Given
    const editions = [tome(1), tome(1)];

    // When
    const runs = runsOf(editions);

    // Then
    expect(runs).toEqual({ owned: [{ first: 1, last: 1 }], missing: [] });
  });

  it("fills no tome for an edition without one", () => {
    // Given
    const editions = [tome(2), tome(null)];

    // When
    const runs = runsOf(editions);

    // Then
    expect(runs).toEqual({
      owned: [{ first: 2, last: 2 }],
      missing: [{ first: 1, last: 1 }],
    });
  });

  it("joins consecutive tomes in one run", () => {
    // Given
    const editions = [tome(3), tome(4), tome(5), tome(9)];

    // When
    const runs = runsOf(editions);

    // Then
    expect(runs).toEqual({
      owned: [
        { first: 3, last: 5 },
        { first: 9, last: 9 },
      ],
      missing: [
        { first: 1, last: 2 },
        { first: 6, last: 8 },
      ],
    });
  });

  it("answers no missing run when no tome is missing", () => {
    // Given
    const editions = [tome(1), tome(2), tome(3)];

    // When
    const runs = runsOf(editions);

    // Then
    expect(runs).toEqual({ owned: [{ first: 1, last: 3 }], missing: [] });
  });
});

function tome(volumeNumber: number | null): Edition {
  return {
    id: crypto.randomUUID(),
    isbn13: null,
    kind: "MANGA",
    title: `One piece ${volumeNumber}`,
    subtitle: null,
    contributions: [],
    series: { name: "One piece", volumeNumber },
    collection: null,
    publisher: null,
    publicationYear: null,
    language: null,
    pageCount: null,
    summary: null,
    coverUrl: null,
    copies: [],
  };
}
