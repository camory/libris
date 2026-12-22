import { afterEach, describe, expect, inject, it, vi } from "vitest";
import { anEdition } from "../../fixture/EditionShapes";
import { aReading } from "../../fixture/ReadingShapes";
import { FetchReadingsApi } from "./FetchReadingsApi";

describe("FetchReadingsApi", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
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

  it("answers a problem when the edition is not in the reader's catalogue", async () => {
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

  it("answers the editions whose reading has the state", async () => {
    // Given
    const api = new FetchReadingsApi(inject("mockBaseUrl"));

    // When
    const editions = await api.list("TO_READ");

    // Then
    expect(editions.length).toBeGreaterThan(0);
    for (const edition of editions) {
      expect(edition).toEqual(anEdition);
    }
  });

  it("fails when Libris refuses the state asked", async () => {
    // Given
    const api = new FetchReadingsApi(inject("mockBaseUrl"));

    // When
    const editions = api.list("FINISHED" as "TO_READ");

    // Then
    await expect(editions).rejects.toThrow("400");
  });
});
