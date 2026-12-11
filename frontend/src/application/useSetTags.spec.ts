import { describe, expect, it } from "vitest";
import type { Tag } from "../domain/Tag";
import { asterixLeGaulois } from "../fixture/Books";
import { FakeTagsApi } from "../fixture/FakeTagsApi";
import type { SetTagsAnswer, TagsApi } from "./TagsApi";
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

  it("shows the tags Libris answers", async () => {
    // Given
    const { state, show, put } = useSetTags(
      new FakeTagsApi().householdHasPut(["à lire"], asterixLeGaulois),
    );
    show([manga]);

    // When
    await put(asterixLeGaulois.id, "à prêter");

    // Then
    expect(state.value).toEqual({
      tags: [
        { name: "à lire", mine: false },
        { name: "manga", mine: true },
        { name: "à prêter", mine: true },
      ],
      putting: false,
    });
  });

  it("holds the put while Libris has not answered", () => {
    // Given
    const { state, show, put } = useSetTags(new LibrisNotSaving());
    show([manga]);

    // When
    void put(asterixLeGaulois.id, "à prêter");

    // Then
    expect(state.value).toEqual({
      tags: [{ name: "manga", mine: true }],
      putting: true,
    });
  });
});

class LibrisNotSaving implements TagsApi {
  set(): Promise<SetTagsAnswer> {
    return new Promise(() => {});
  }

  names(): Promise<string[]> {
    return Promise.resolve([]);
  }
}

const manga: Tag = { name: "manga", mine: true };
const aLire: Tag = { name: "à lire", mine: false };
