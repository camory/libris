import { afterEach, assert, describe, expect, inject, it, vi } from "vitest";
import {
  aKind,
  aKindOrNull,
  aNumberOrNull,
  aSeriesOrNull,
  aStringOrNull,
  candidatesWithSourceAndUrl,
  contributionsWithNameAndRole,
  copiesWithIdAndReaderBookshelf,
} from "../../fixture/EditionShapes";
import { aReadingOrNull, readerReadings } from "../../fixture/ReadingShapes";
import { someTags } from "../../fixture/TagShapes";
import { FetchPhotoScanApi } from "./FetchPhotoScanApi";

describe("FetchPhotoScanApi", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("answers what the photos say", async () => {
    // Given
    const api = new FetchPhotoScanApi(inject("mockBaseUrl"));

    // When
    const answer = await api.scan([photo("scanned")]);

    // Then
    assert(answer.outcome === "scanned", `the answer is a ${answer.outcome}`);
    expect(answer.covers).toEqual(candidatesWithSourceAndUrl);
    expect(answer.scan).toEqual({
      isbn13: aStringOrNull,
      kind: aKindOrNull,
      title: aStringOrNull,
      subtitle: aStringOrNull,
      contributions: contributionsWithNameAndRole,
      series: aSeriesOrNull,
      collection: aStringOrNull,
      publisher: aStringOrNull,
      publicationYear: aNumberOrNull,
      language: aStringOrNull,
      summary: aStringOrNull,
    });
  });

  it("answers the edition Libris holds under the ISBN the photos carry", async () => {
    // Given
    const api = new FetchPhotoScanApi(inject("mockBaseUrl"));

    // When
    const answer = await api.scan([photo("held")]);

    // Then
    assert(answer.outcome === "held", `the answer is a ${answer.outcome}`);
    expect(answer.id).toEqual(expect.any(String));
    expect(answer.edition).toEqual({
      isbn13: expect.any(String),
      kind: aKind,
      title: expect.any(String),
      subtitle: aStringOrNull,
      contributions: contributionsWithNameAndRole,
      series: aSeriesOrNull,
      collection: aStringOrNull,
      publisher: aStringOrNull,
      publicationYear: aNumberOrNull,
      language: aStringOrNull,
      pageCount: aNumberOrNull,
      summary: aStringOrNull,
    });
    expect(answer.copies).toEqual(copiesWithIdAndReaderBookshelf);
    expect(answer.covers).toEqual(candidatesWithSourceAndUrl);
    expect(answer.readings).toEqual({
      mine: aReadingOrNull,
      others: readerReadings,
    });
    expect(answer.tags).toEqual(someTags);
  });

  it("answers a problem when the API refuses the photos", async () => {
    // Given
    const api = new FetchPhotoScanApi(inject("mockBaseUrl"));

    // When
    const answer = await api.scan(
      ["one", "two", "three", "four", "five"].map(photo),
    );

    // Then
    expect(answer).toEqual({
      outcome: "problem",
      type: "/problems/validation",
    });
  });

  it("answers a problem when this Libris cannot read photos", async () => {
    // Given
    const api = new FetchPhotoScanApi(inject("mockBaseUrl"));

    // When
    const answer = await api.scan([photo("no photo scan")]);

    // Then
    expect(answer).toEqual({ outcome: "problem", type: "/problems/not-found" });
  });

  it("answers a problem when the photo scan did not answer in time", async () => {
    // Given
    const api = new FetchPhotoScanApi(inject("mockBaseUrl"));

    // When
    const answer = await api.scan([photo("late")]);

    // Then
    expect(answer).toEqual({
      outcome: "problem",
      type: "/problems/photo-scan-unavailable",
    });
  });
});

function photo(content: string) {
  return new Blob([content], { type: "image/jpeg" });
}
