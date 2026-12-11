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
