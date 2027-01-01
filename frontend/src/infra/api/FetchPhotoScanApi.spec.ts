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
import { aWish, someReaderWishes } from "../../fixture/WishShapes";
import { FetchPhotoScanApi } from "./FetchPhotoScanApi";

describe("FetchPhotoScanApi", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.useRealTimers();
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
    expect(answer.wishes).toEqual({ mine: aWish, others: someReaderWishes });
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

  it("sends each photo as a part, from the application", async () => {
    // Given
    const api = new FetchPhotoScanApi("http://libris.invalid");
    const sent: { url: string; init: RequestInit }[] = [];
    vi.stubGlobal("fetch", (url: string, init: RequestInit) => {
      sent.push({ url, init });
      return Promise.resolve(
        new Response(JSON.stringify(murena14Scanned), { status: 200 }),
      );
    });

    // When
    await api.scan([photo("cover"), photo("title page")]);

    // Then
    const [{ url, init }] = sent;
    expect(url).toBe("http://libris.invalid/api/v1/photo-scans");
    expect(init.method).toBe("POST");
    expect(init.headers).toMatchObject({
      "X-Requested-With": "XMLHttpRequest",
    });
    expect(init.headers).not.toHaveProperty("Content-Type");
    const parts = (init.body as FormData).getAll("photos") as File[];
    expect(await Promise.all(parts.map((part) => part.text()))).toEqual([
      "cover",
      "title page",
    ]);
  });

  it("gives up after 25 seconds", async () => {
    // Given
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
    vi.stubGlobal("fetch", neverAnswering([]));
    const api = new FetchPhotoScanApi("http://libris.invalid");
    const scanning = expect(api.scan([photo("cover")])).rejects.toThrow();

    // When
    await vi.advanceTimersByTimeAsync(25_000);

    // Then
    await scanning;
  });

  it("still waits at 24 999 ms", async () => {
    // Given
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
    const signals: AbortSignal[] = [];
    vi.stubGlobal("fetch", neverAnswering(signals));
    const api = new FetchPhotoScanApi("http://libris.invalid");
    void api.scan([photo("cover")]);

    // When
    await vi.advanceTimersByTimeAsync(24_999);

    // Then
    expect(signals.map((signal) => signal.aborted)).toEqual([false]);
  });

  it("leaves no timer once Libris answers", async () => {
    // Given
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
    vi.stubGlobal("fetch", () =>
      Promise.resolve(
        new Response(JSON.stringify(murena14Scanned), { status: 200 }),
      ),
    );
    const api = new FetchPhotoScanApi("http://libris.invalid");

    // When
    await api.scan([photo("cover")]);

    // Then
    expect(vi.getTimerCount()).toBe(0);
  });
});

function photo(content: string) {
  return new Blob([content], { type: "image/jpeg" });
}

const murena14Scanned = {
  id: null,
  isbn13: "9782505145516",
  kind: "BD",
  title: "À l'ombre de Mithra",
  subtitle: null,
  contributions: [{ name: "Jean Dufaux", role: "WRITER" }],
  series: { name: "Murena", volumeNumber: 14 },
  collection: null,
  publisher: null,
  publicationYear: 2026,
  language: "fr",
  pageCount: null,
  summary: null,
  copies: [],
  covers: [],
  myReading: null,
  readings: [],
  tags: [],
};

function neverAnswering(signals: AbortSignal[]) {
  return (_url: string, init: RequestInit) =>
    new Promise<Response>((_, reject) => {
      const signal = init.signal;
      if (!signal) return;
      signals.push(signal);
      signal.addEventListener("abort", () => reject(signal.reason));
    });
}
