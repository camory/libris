import { afterEach, describe, expect, inject, it, vi } from "vitest";
import { FetchTagsApi } from "./FetchTagsApi";

describe("FetchTagsApi", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("answers the ouvrage's tags once set", async () => {
    // Given
    const api = new FetchTagsApi(inject("mockBaseUrl"));

    // When
    const answer = await api.set("3c4d5e6f-7a8b-4c9d-8e0f-1a2b3c4d5e6f", [
      "manga",
    ]);

    // Then
    expect(answer).toEqual({ outcome: "set", tags: someTags });
  });

  it("answers a problem when a name is refused", async () => {
    // Given
    const api = new FetchTagsApi(inject("mockBaseUrl"));

    // When
    const answer = await api.set("3c4d5e6f-7a8b-4c9d-8e0f-1a2b3c4d5e6f", [
      "a".repeat(31),
    ]);

    // Then
    expect(answer).toEqual({
      outcome: "problem",
      type: "/problems/validation",
    });
  });

  it("answers a problem when the ouvrage is not in the reader's catalogue", async () => {
    // Given
    const api = new FetchTagsApi(inject("mockBaseUrl"));

    // When
    const answer = await api.set("3e4f5a6b-7c8d-4e9f-a0b1-c2d3e4f5a6b7", [
      "manga",
    ]);

    // Then
    expect(answer).toEqual({ outcome: "problem", type: "/problems/not-found" });
  });

  it("says the save comes from the application", async () => {
    // Given
    const api = new FetchTagsApi("http://libris.invalid");
    const sent: RequestInit[] = [];
    vi.stubGlobal("fetch", (_url: string, init: RequestInit) => {
      sent.push(init);
      return Promise.resolve(
        Response.json([{ name: "manga", mine: true }], { status: 200 }),
      );
    });

    // When
    await api.set("3c4d5e6f-7a8b-4c9d-8e0f-1a2b3c4d5e6f", ["manga"]);

    // Then
    expect(sent[0]).toMatchObject({
      method: "PUT",
      headers: { "X-Requested-With": "XMLHttpRequest" },
    });
  });

  it("answers the household's tag names", async () => {
    // Given
    const api = new FetchTagsApi(inject("mockBaseUrl"));

    // When
    const names = await api.names();

    // Then
    expect(names).toEqual(someNames);
  });
});

const aTag = expect.toSatisfy(
  (value: unknown) =>
    value !== null &&
    typeof value === "object" &&
    Object.keys(value).sort().join() === "mine,name" &&
    typeof (value as { name: unknown }).name === "string" &&
    typeof (value as { mine: unknown }).mine === "boolean",
  "a tag",
);

const someTags = expect.toSatisfy(
  (value: unknown) =>
    Array.isArray(value) &&
    value.length > 0 &&
    value.every((tag) => aTag.asymmetricMatch(tag)),
  "at least one tag",
);

const someNames = expect.toSatisfy(
  (value: unknown) =>
    Array.isArray(value) &&
    value.length > 0 &&
    value.every((name) => typeof name === "string"),
  "at least one name",
);
