import { flushPromises } from "@vue/test-utils";
import { describe, expect, it } from "vitest";
import type { Copy } from "../domain/Copy";
import type { EditionWishes } from "../domain/Wish";
import { onePiece1 } from "../fixture/EditionPreviews";
import { FakeBookshelfApi } from "../fixture/FakeBookshelfApi";
import { FakeMeApi } from "../fixture/FakeMeApi";
import { lea } from "../fixture/Readers";
import type { AddAnswer } from "./BookshelfApi";
import type { MeApi } from "./MeApi";
import { useAddCopyToBookshelf } from "./useAddCopyToBookshelf";

const copy: Copy = {
  id: "5e0c1b2a-3948-4d5e-8a6f-0b1c2d3e4f50",
  bookshelf: { ...lea.defaultBookshelf, role: "OWNER" },
};

const tomsWish: EditionWishes = {
  mine: null,
  others: [
    {
      reader: {
        id: "0199c0de-1000-7000-8000-000000000007",
        displayName: "Tom",
      },
      wishedAt: new Date("2026-12-30T09:30:00Z"),
    },
  ],
};

const added: AddAnswer = {
  outcome: "added",
  copy,
  editionId: "0199c0de-2000-7000-8000-0000000000b1",
  readings: { mine: { state: "READING", rating: 4 }, others: [] },
  tags: [{ name: "manga", mine: true }],
  wishes: tomsWish,
};

describe("useAddCopyToBookshelf", () => {
  it("is ready before any add", () => {
    // When
    const { state } = useAddCopyToBookshelf(
      new FakeMeApi(lea),
      new FakeBookshelfApi(added),
    );

    // Then
    expect(state.value).toEqual({ status: "ready" });
  });

  it("is adding while the add runs", async () => {
    // Given
    const { state, add } = useAddCopyToBookshelf(
      new FakeMeApi(lea),
      new FakeBookshelfApi(new Promise<AddAnswer>(() => {})),
    );

    // When
    void add(onePiece1, null);
    await flushPromises();

    // Then
    expect(state.value).toEqual({ status: "adding" });
  });

  it("adds the edition, with the source of its cover, to the reader's default bookshelf", async () => {
    // Given
    const bookshelfApi = new FakeBookshelfApi(added);
    const { add } = useAddCopyToBookshelf(new FakeMeApi(lea), bookshelfApi);

    // When
    await add(onePiece1, "Open Library");

    // Then
    expect(bookshelfApi.asked).toEqual([
      {
        bookshelfId: lea.defaultBookshelf.id,
        edition: onePiece1,
        coverSource: "Open Library",
      },
    ]);
  });

  it("is added with the copy Libris answered", async () => {
    // Given
    const { state, add } = useAddCopyToBookshelf(
      new FakeMeApi(lea),
      new FakeBookshelfApi(added),
    );

    // When
    await add(onePiece1, null);

    // Then
    expect(state.value).toEqual({
      status: "added",
      copy,
      editionId: "0199c0de-2000-7000-8000-0000000000b1",
      readings: { mine: { state: "READING", rating: 4 }, others: [] },
      tags: [{ name: "manga", mine: true }],
      wishes: tomsWish,
    });
  });

  it("is not added when Libris refuses the add", async () => {
    // Given
    const { state, add } = useAddCopyToBookshelf(
      new FakeMeApi(lea),
      new FakeBookshelfApi({
        outcome: "problem",
        type: "/problems/validation",
      }),
    );

    // When
    await add(onePiece1, null);

    // Then
    expect(state.value).toEqual({ status: "notAdded" });
  });

  it("is not added when Libris does not answer the add", async () => {
    // Given
    const { state, add } = useAddCopyToBookshelf(
      new FakeMeApi(lea),
      new FakeBookshelfApi(new TypeError("Failed to fetch")),
    );

    // When
    await add(onePiece1, null);

    // Then
    expect(state.value).toEqual({ status: "notAdded" });
  });

  it("is not added when Libris does not answer the reader", async () => {
    // Given
    const noReader: MeApi = {
      currentReader: () => Promise.reject(new TypeError("Failed to fetch")),
    };
    const bookshelfApi = new FakeBookshelfApi(added);
    const { state, add } = useAddCopyToBookshelf(noReader, bookshelfApi);

    // When
    await add(onePiece1, null);

    // Then
    expect(state.value).toEqual({ status: "notAdded" });
    expect(bookshelfApi.asked).toEqual([]);
  });
});
