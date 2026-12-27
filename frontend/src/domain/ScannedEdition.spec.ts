import { describe, expect, it } from "vitest";
import { saysNothing, type ScannedEdition } from "./ScannedEdition";

describe("saysNothing", () => {
  it("is true of a scan with every field empty", () => {
    // When
    const nothing = saysNothing(emptyScan);

    // Then
    expect(nothing).toBe(true);
  });
});

const emptyScan: ScannedEdition = {
  isbn13: null,
  kind: null,
  title: null,
  subtitle: null,
  contributions: [],
  series: null,
  collection: null,
  publisher: null,
  publicationYear: null,
  language: null,
  summary: null,
};
