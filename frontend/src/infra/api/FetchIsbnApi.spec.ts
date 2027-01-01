import { afterEach, assert, describe, expect, inject, it, vi } from "vitest";
import {
  aKind,
  aNumberOrNull,
  aSeriesOrNull,
  aStringOrNull,
  contributionsWithNameAndRole,
  candidatesWithSourceAndUrl,
  copiesWithIdAndReaderBookshelf,
} from "../../fixture/EditionShapes";
import { aReadingOrNull, readerReadings } from "../../fixture/ReadingShapes";
import { someTags } from "../../fixture/TagShapes";
import { aWish, someReaderWishes } from "../../fixture/WishShapes";
import { FetchIsbnApi } from "./FetchIsbnApi";

describe("FetchIsbnApi", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("answers what the sources know about the ISBN", async () => {
    // Given
    const api = new FetchIsbnApi(inject("mockBaseUrl"), () => {});

    // When
    const answer = await api.lookUp("9782723488525");

    // Then
    assert(answer.outcome === "found", `the answer is a ${answer.outcome}`);
    expect(answer.id).toEqual(aStringOrNull);
    expect(answer.covers).toEqual(candidatesWithSourceAndUrl);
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
  });

  it("answers the copies on the reader's bookshelves beside the edition", async () => {
    // Given
    const api = new FetchIsbnApi(inject("mockBaseUrl"), () => {});

    // When
    const answer = await api.lookUp("9782723489898");

    // Then
    assert(answer.outcome === "found", `the answer is a ${answer.outcome}`);
    expect(answer.copies).not.toEqual([]);
    expect(answer.copies).toEqual(copiesWithIdAndReaderBookshelf);
  });

  it("answers the reader's reading, the other readers' and the tags beside the copies", async () => {
    // Given
    const api = new FetchIsbnApi(inject("mockBaseUrl"), () => {});

    // When
    const answer = await api.lookUp("9782723489898");

    // Then
    assert(answer.outcome === "found", `the answer is a ${answer.outcome}`);
    expect(answer.readings).toEqual({
      mine: aReadingOrNull,
      others: readerReadings,
    });
    expect(answer.tags).toEqual(someTags);
  });

  it("answers the reader's wish and the other readers' beside the copies", async () => {
    // Given
    const api = new FetchIsbnApi(inject("mockBaseUrl"), () => {});

    // When
    const answer = await api.lookUp("9782723489898");

    // Then
    assert(answer.outcome === "found", `the answer is a ${answer.outcome}`);
    expect(answer.wishes).toEqual({ mine: aWish, others: someReaderWishes });
  });

  it("answers a problem when no source knows the ISBN", async () => {
    // Given
    const api = new FetchIsbnApi(inject("mockBaseUrl"), () => {});

    // When
    const answer = await api.lookUp("9782000000013");

    // Then
    expect(answer).toEqual({ outcome: "problem", type: "/problems/not-found" });
  });

  it("answers a problem when no source answered", async () => {
    // Given
    const api = new FetchIsbnApi(inject("mockBaseUrl"), () => {});

    // When
    const answer = await api.lookUp("9791000000008");

    // Then
    expect(answer).toEqual({
      outcome: "problem",
      type: "/problems/sources-unavailable",
    });
  });

  it("answers a problem when the API refuses the ISBN", async () => {
    // Given
    const api = new FetchIsbnApi(inject("mockBaseUrl"), () => {});

    // When
    const answer = await api.lookUp("9782723488526");

    // Then
    expect(answer).toEqual({
      outcome: "problem",
      type: "/problems/validation",
    });
  });

  it("answers no problem for a 404 without a problem body", async () => {
    // Given
    const api = new FetchIsbnApi("http://libris.invalid", () => {});
    vi.stubGlobal("fetch", () =>
      Promise.resolve(
        new Response("404 page not found", {
          status: 404,
          headers: { "Content-Type": "text/plain" },
        }),
      ),
    );

    // When
    const answer = api.lookUp("9782723488525");

    // Then
    await expect(answer).rejects.toThrow();
  });

  it("reports an expired session and answers nothing", async () => {
    // Given
    const onUnauthenticated = vi.fn();
    const api = new FetchIsbnApi("http://libris.invalid", onUnauthenticated);
    vi.stubGlobal("fetch", () =>
      Promise.resolve(new Response(null, { status: 401 })),
    );

    // When
    const answer = api.lookUp("9782723488525");

    // Then
    await expect(answer).rejects.toThrow();
    expect(onUnauthenticated).toHaveBeenCalledOnce();
  });

  it("reads the fields it knows when the answer carries one it does not", async () => {
    // Given
    const api = new FetchIsbnApi("http://an-older-backend", () => {});
    const body = {
      isbn13: "9782723488525",
      kind: "MANGA",
      title: "Romance dawn",
      subtitle: "à l'aube d'une grande aventure",
      contributions: [
        { name: "Eiichirō Oda", role: "WRITER" },
        { name: "Eiichirō Oda", role: "ARTIST" },
      ],
      series: { name: "One piece", volumeNumber: 1 },
      collection: "Shonen manga",
      publisher: "Glénat",
      publicationYear: 2013,
      language: "fr",
      pageCount: 203,
      summary: null,
      coverUrl: "https://covers.openlibrary.org/b/isbn/9782723488525-L.jpg",
      copies: [],
      id: null,
      covers: [],
      sources: ["BNF", "OPEN_LIBRARY"],
      myReading: null,
      readings: [],
      tags: [],
      myWish: null,
      wishes: [],
    };
    vi.stubGlobal("fetch", () =>
      Promise.resolve(new Response(JSON.stringify(body), { status: 200 })),
    );

    // When
    const answer = await api.lookUp("9782723488525");

    // Then
    assert(answer.outcome === "found", `the answer is a ${answer.outcome}`);
    expect(answer.edition).toMatchObject({
      isbn13: "9782723488525",
      title: "Romance dawn",
      contributions: [
        { name: "Eiichirō Oda", role: "WRITER" },
        { name: "Eiichirō Oda", role: "ARTIST" },
      ],
    });
  });
});
