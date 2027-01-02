import { afterEach, describe, expect, inject, it, vi } from "vitest";
import { aKind, anEdition } from "../../fixture/EditionShapes";
import { FetchSeriesApi } from "./FetchSeriesApi";

describe("FetchSeriesApi", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("lists the series of the reader's catalogue", async () => {
    // Given
    const api = new FetchSeriesApi(inject("mockBaseUrl"));

    // When
    const series = await api.owned();

    // Then
    expect(series.length).toBeGreaterThan(0);
    for (const each of series) {
      expect(each).toEqual({
        id: expect.any(String),
        name: expect.any(String),
        editionCount: expect.any(Number),
        coverUrl: aStringOrNull,
        kind: aKind,
        sharesName: expect.any(Boolean),
      });
    }
  });

  it("lists none for a bookshelf that is not the reader's", async () => {
    // Given
    const api = new FetchSeriesApi(inject("mockBaseUrl"));

    // When
    const series = await api.owned("9e8d7c6b-5a4f-4e3d-8c2b-1a0f9e8d7c6b");

    // Then
    expect(series).toEqual([]);
  });

  it("fails when Libris answers anything but the list", async () => {
    // Given
    const api = new FetchSeriesApi("http://libris.invalid");
    vi.stubGlobal("fetch", () =>
      Promise.resolve(
        new Response(JSON.stringify({ status: 500 }), { status: 500 }),
      ),
    );

    // When
    const series = api.owned();

    // Then
    await expect(series).rejects.toThrow("The series answered 500");
  });

  it("finds the series with its editions", async () => {
    // Given
    const api = new FetchSeriesApi(inject("mockBaseUrl"));

    // When
    const answer = await api.find("1c2f3e4d-5a6b-4c7d-9e8f-0a1b2c3d4e5f");

    // Then
    expect(answer).toEqual({
      outcome: "found",
      series: {
        id: expect.any(String),
        name: expect.any(String),
        editionCount: expect.any(Number),
        coverUrl: aStringOrNull,
        kind: aKind,
        sharesName: expect.any(Boolean),
        editions: expect.any(Array),
      },
    });
    const editions = answer.outcome === "found" ? answer.series.editions : [];
    expect(editions.length).toBeGreaterThan(0);
    for (const edition of editions) {
      expect(edition).toEqual(anEdition);
    }
  });

  it("answers a problem when no edition of the series is on the reader's bookshelves", async () => {
    // Given
    const api = new FetchSeriesApi(inject("mockBaseUrl"));

    // When
    const answer = await api.find("5b6c7d8e-9f0a-4b1c-8d2e-3f4a5b6c7d8e");

    // Then
    expect(answer).toEqual({ outcome: "problem", type: "/problems/not-found" });
  });

  it("answers a problem when the id is not one", async () => {
    // Given
    const api = new FetchSeriesApi(inject("mockBaseUrl"));

    // When
    const answer = await api.find("not-a-uuid");

    // Then
    expect(answer).toEqual({
      outcome: "problem",
      type: "/problems/validation",
    });
  });

  it("answers a problem when the id holds a slash", async () => {
    // Given
    const api = new FetchSeriesApi(inject("mockBaseUrl"));

    // When
    const answer = await api.find("a/b");

    // Then
    expect(answer).toEqual({
      outcome: "problem",
      type: "/problems/validation",
    });
  });

  it("answers the names of the series Libris knows", async () => {
    // Given
    const api = new FetchSeriesApi(inject("mockBaseUrl"));

    // When
    const names = await api.names();

    // Then
    expect(names.length).toBeGreaterThan(0);
    for (const name of names) {
      expect(name).toEqual(expect.stringMatching(/./));
    }
  });

  it("fails when Libris answers anything but the names", async () => {
    // Given
    const api = new FetchSeriesApi("http://libris.invalid");
    vi.stubGlobal("fetch", () =>
      Promise.resolve(
        new Response(JSON.stringify({ status: 500 }), { status: 500 }),
      ),
    );

    // When
    const names = api.names();

    // Then
    await expect(names).rejects.toThrow("The series names answered 500");
  });

  it("answers the names of the series Libris knows with their kinds", async () => {
    // Given
    const api = new FetchSeriesApi(inject("mockBaseUrl"));

    // When
    const names = await api.nameKinds();

    // Then
    expect(names.length).toBeGreaterThan(0);
    for (const each of names) {
      expect(each).toEqual({
        name: expect.stringMatching(/./),
        kinds: expect.any(Array),
      });
      expect(each.kinds.length).toBeGreaterThan(0);
      for (const kind of each.kinds) {
        expect(kind).toEqual(aKind);
      }
    }
  });

  it("fails when Libris answers anything but the names with their kinds", async () => {
    // Given
    const api = new FetchSeriesApi("http://libris.invalid");
    vi.stubGlobal("fetch", () =>
      Promise.resolve(
        new Response(JSON.stringify({ status: 500 }), { status: 500 }),
      ),
    );

    // When
    const names = api.nameKinds();

    // Then
    await expect(names).rejects.toThrow("The series names answered 500");
  });
});

const aStringOrNull = expect.toSatisfy(
  (value: unknown) => value === null || typeof value === "string",
  "a string or null",
);
