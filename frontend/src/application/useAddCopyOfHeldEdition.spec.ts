import { flushPromises } from "@vue/test-utils";
import { describe, expect, it } from "vitest";
import { FakeBookshelfApi } from "../fixture/FakeBookshelfApi";
import { FakeMeApi } from "../fixture/FakeMeApi";
import { lea } from "../fixture/Readers";
import type { AddAnswer } from "./BookshelfApi";
import type { MeApi } from "./MeApi";
import { useAddCopyOfHeldEdition } from "./useAddCopyOfHeldEdition";

describe("useAddCopyOfHeldEdition", () => {
  it("is ready, then adding while the add runs", async () => {
    // Given
    const { state, add } = useAddCopyOfHeldEdition(
      new FakeMeApi(lea),
      new FakeBookshelfApi(new Promise<AddAnswer>(() => {})),
    );
    const before = state.value;

    // When
    void add(editionId);
    await flushPromises();

    // Then
    expect([before, state.value]).toEqual([
      { status: "ready" },
      { status: "adding" },
    ]);
  });

  it("asks for a copy on the reader's default bookshelf by the edition's id", async () => {
    // Given
    const bookshelfApi = new FakeBookshelfApi(added);
    const { add } = useAddCopyOfHeldEdition(new FakeMeApi(lea), bookshelfApi);

    // When
    await add(editionId);

    // Then
    expect(bookshelfApi.askedHeld).toEqual([
      { bookshelfId: lea.defaultBookshelf.id, editionId },
    ]);
    expect(bookshelfApi.asked).toEqual([]);
  });

  it("is added with the copy, the readings, the tags and the wishes Libris answered", async () => {
    // Given
    const { state, add } = useAddCopyOfHeldEdition(
      new FakeMeApi(lea),
      new FakeBookshelfApi(added),
    );

    // When
    await add(editionId);

    // Then
    expect(state.value).toEqual({
      status: "added",
      copy: added.copy,
      editionId,
      readings: added.readings,
      tags: added.tags,
      wishes: added.wishes,
    });
  });

  it("is not added when Libris refuses the add", async () => {
    // Given
    const { state, add } = useAddCopyOfHeldEdition(
      new FakeMeApi(lea),
      new FakeBookshelfApi({
        outcome: "problem",
        type: "/problems/not-found",
      }),
    );

    // When
    await add(editionId);

    // Then
    expect(state.value).toEqual({ status: "notAdded" });
  });

  it("is not added when Libris does not answer the add", async () => {
    // Given
    const { state, add } = useAddCopyOfHeldEdition(
      new FakeMeApi(lea),
      new FakeBookshelfApi(new TypeError("Failed to fetch")),
    );

    // When
    await add(editionId);

    // Then
    expect(state.value).toEqual({ status: "notAdded" });
  });

  it("is not added when Libris does not answer the reader", async () => {
    // Given
    const noReader: MeApi = {
      currentReader: () => Promise.reject(new TypeError("Failed to fetch")),
    };
    const bookshelfApi = new FakeBookshelfApi(added);
    const { state, add } = useAddCopyOfHeldEdition(noReader, bookshelfApi);

    // When
    await add(editionId);

    // Then
    expect(state.value).toEqual({ status: "notAdded" });
    expect(bookshelfApi.askedHeld).toEqual([]);
  });
});

const editionId = "0199c0de-2000-7000-8000-0000000000b1";

const added = {
  outcome: "added",
  copy: {
    id: "5e0c1b2a-3948-4d5e-8a6f-0b1c2d3e4f50",
    bookshelf: { ...lea.defaultBookshelf, role: "OWNER" },
  },
  editionId,
  readings: { mine: { state: "READING", rating: 4 }, others: [] },
  tags: [{ name: "manga", mine: true }],
  wishes: {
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
  },
} satisfies AddAnswer;
