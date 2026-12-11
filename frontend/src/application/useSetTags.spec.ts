import { describe, expect, it } from "vitest";
import type { Tag } from "../domain/Tag";
import { asterixLeGaulois } from "../fixture/Books";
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

  it("sends the reader's names with the one put", async () => {
    // Given
    const tagsApi = new FakeTagsApi();
    const { show, put } = useSetTags(tagsApi);
    show([manga, aLire]);

    // When
    await put(asterixLeGaulois.id, "à prêter");

    // Then
    expect(tagsApi.asked).toEqual([
      { bookId: asterixLeGaulois.id, names: ["manga", "à prêter"] },
    ]);
  });
});

const manga: Tag = { name: "manga", mine: true };
const aLire: Tag = { name: "à lire", mine: false };
