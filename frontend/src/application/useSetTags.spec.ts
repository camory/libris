import { describe, expect, it } from "vitest";
import type { Tag } from "../domain/Tag";
import { asterixLeGaulois } from "../fixture/Editions";
import { FakeTagsApi } from "../fixture/FakeTagsApi";
import { later } from "../fixture/later";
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
      {
        tags: [{ name: "manga", mine: true }],
        putting: false,
        removing: null,
        failed: false,
      },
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
      { editionId: asterixLeGaulois.id, names: ["manga", "à prêter"] },
    ]);
  });

  it("shows the tags Libris answers", async () => {
    // Given
    const { state, show, put } = useSetTags(
      new FakeTagsApi().anotherReaderHasPut(["à lire"], asterixLeGaulois),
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
      removing: null,
      failed: false,
    });
  });

  it("holds the put while Libris has not answered", () => {
    // Given
    const { state, show, put } = useSetTags(
      new LibrisSavingLater(new Promise(() => {})),
    );
    show([manga]);

    // When
    void put(asterixLeGaulois.id, "à prêter");

    // Then
    expect(state.value).toEqual({
      tags: [{ name: "manga", mine: true }],
      putting: true,
      removing: null,
      failed: false,
    });
  });

  it("forgets an answer once other tags are shown", async () => {
    // Given
    const answered = later<SetTagsAnswer>();
    const { state, show, put } = useSetTags(
      new LibrisSavingLater(answered.answer),
    );
    show([manga]);
    const putting = put(asterixLeGaulois.id, "à prêter");
    show([aLire]);

    // When
    answered.arrives({ outcome: "set", tags: [manga, aPreter] });
    await putting;

    // Then
    expect(state.value).toEqual({
      tags: [{ name: "à lire", mine: false }],
      putting: false,
      removing: null,
      failed: false,
    });
  });

  it("sends the reader's names without the one removed", async () => {
    // Given
    const tagsApi = new FakeTagsApi();
    const { show, remove } = useSetTags(tagsApi);
    show([manga, aPreter, aLire]);

    // When
    await remove(asterixLeGaulois.id, "à prêter");

    // Then
    expect(tagsApi.asked).toEqual([
      { editionId: asterixLeGaulois.id, names: ["manga"] },
    ]);
  });

  it("holds the removal while Libris has not answered", () => {
    // Given
    const { state, show, remove } = useSetTags(
      new LibrisSavingLater(new Promise(() => {})),
    );
    show([manga, aPreter]);

    // When
    void remove(asterixLeGaulois.id, "à prêter");

    // Then
    expect(state.value).toEqual({
      tags: [
        { name: "manga", mine: true },
        { name: "à prêter", mine: true },
      ],
      putting: false,
      removing: "à prêter",
      failed: false,
    });
  });

  it("shows the tags Libris answers once a tag is removed", async () => {
    // Given
    const { state, show, remove } = useSetTags(
      new FakeTagsApi()
        .readerHasPut(["manga", "à prêter"], asterixLeGaulois)
        .anotherReaderHasPut(["à lire"], asterixLeGaulois),
    );
    show([manga, aPreter, aLire]);

    // When
    await remove(asterixLeGaulois.id, "à prêter");

    // Then
    expect(state.value).toEqual({
      tags: [
        { name: "à lire", mine: false },
        { name: "manga", mine: true },
      ],
      putting: false,
      removing: null,
      failed: false,
    });
  });

  it("forgets a removal's answer once other tags are shown", async () => {
    // Given
    const answered = later<SetTagsAnswer>();
    const { state, show, remove } = useSetTags(
      new LibrisSavingLater(answered.answer),
    );
    show([manga, aPreter]);
    const removing = remove(asterixLeGaulois.id, "à prêter");
    show([aLire]);

    // When
    answered.arrives({ outcome: "set", tags: [manga] });
    await removing;

    // Then
    expect(state.value).toEqual({
      tags: [{ name: "à lire", mine: false }],
      putting: false,
      removing: null,
      failed: false,
    });
  });

  it("says the tags were not saved when Libris refuses them, the tags as they were", async () => {
    // Given
    const { state, show, put } = useSetTags(
      new LibrisSavingLater(
        Promise.resolve({ outcome: "problem", type: "/problems/validation" }),
      ),
    );
    show([manga]);

    // When
    await put(asterixLeGaulois.id, "à prêter");

    // Then
    expect(state.value).toEqual({
      tags: [{ name: "manga", mine: true }],
      putting: false,
      removing: null,
      failed: true,
    });
  });

  it("says the tags were not saved when Libris does not answer a put", async () => {
    // Given
    const { state, show, put } = useSetTags(new FakeTagsApi().doesNotAnswer());
    show([manga]);

    // When
    await put(asterixLeGaulois.id, "à prêter");

    // Then
    expect(state.value).toEqual({
      tags: [{ name: "manga", mine: true }],
      putting: false,
      removing: null,
      failed: true,
    });
  });

  it("keeps the tags as they were when Libris does not answer a removal", async () => {
    // Given
    const { state, show, remove } = useSetTags(
      new FakeTagsApi().doesNotAnswer(),
    );
    show([manga, aPreter]);

    // When
    await remove(asterixLeGaulois.id, "à prêter");

    // Then
    expect(state.value).toEqual({
      tags: [
        { name: "manga", mine: true },
        { name: "à prêter", mine: true },
      ],
      putting: false,
      removing: null,
      failed: true,
    });
  });

  it("forgets the failure from the next put on", async () => {
    // Given
    const { state, show, put } = useSetTags(new FakeTagsApi().doesNotAnswer());
    show([manga]);
    await put(asterixLeGaulois.id, "à prêter");

    // When
    void put(asterixLeGaulois.id, "à prêter");

    // Then
    expect(state.value).toEqual({
      tags: [{ name: "manga", mine: true }],
      putting: true,
      removing: null,
      failed: false,
    });
  });

  it("leaves the tags shown since as they are when Libris fails late", async () => {
    // Given
    const answered = later<SetTagsAnswer>();
    const { state, show, put } = useSetTags(
      new LibrisSavingLater(answered.answer),
    );
    show([manga]);
    const putting = put(asterixLeGaulois.id, "à prêter");
    show([aLire]);

    // When
    answered.fails(new TypeError("Failed to fetch"));
    await putting;

    // Then
    expect(state.value).toEqual({
      tags: [{ name: "à lire", mine: false }],
      putting: false,
      removing: null,
      failed: false,
    });
  });
});

class LibrisSavingLater implements TagsApi {
  constructor(private readonly answer: Promise<SetTagsAnswer>) {}

  set(): Promise<SetTagsAnswer> {
    return this.answer;
  }

  names(): Promise<string[]> {
    return Promise.resolve([]);
  }
}

const manga: Tag = { name: "manga", mine: true };
const aLire: Tag = { name: "à lire", mine: false };
const aPreter: Tag = { name: "à prêter", mine: true };
