import { describe, expect, it } from "vitest";
import type { Tag } from "../domain/Tag";
import { FakeTagsApi } from "../fixture/FakeTagsApi";
import { useSetTags } from "./useSetTags";

describe("useSetTags", () => {
  it("holds the tags shown", () => {
    // Given
    const { state, show } = useSetTags(new FakeTagsApi());
    const before = state.value;

    // When
    show([manga]);

    // Then
    expect([before, state.value]).toEqual([
      null,
      { tags: [{ name: "manga", mine: true }], putting: false },
    ]);
  });
});

const manga: Tag = { name: "manga", mine: true };
