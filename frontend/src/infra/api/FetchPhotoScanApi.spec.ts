import { afterEach, assert, describe, expect, inject, it, vi } from "vitest";
import {
  aKindOrNull,
  aNumberOrNull,
  aSeriesOrNull,
  aStringOrNull,
  candidatesWithSourceAndUrl,
  contributionsWithNameAndRole,
} from "../../fixture/EditionShapes";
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
});

function photo(content: string) {
  return new Blob([content], { type: "image/jpeg" });
}
