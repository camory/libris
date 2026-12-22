import { describe, expect, it } from "vitest";
import type { ReaderBookshelf } from "../domain/ReaderBookshelf";
import { FakeBookshelvesApi } from "../fixture/FakeBookshelvesApi";
import { chloe } from "../fixture/Readers";
import { useListReaderBookshelves } from "./useListReaderBookshelves";

describe("useListReaderBookshelves", () => {
  it("lists the reader's bookshelves", async () => {
    // Given
    const { state, list } = useListReaderBookshelves(
      new FakeBookshelvesApi({
        readerBookshelves: [viewerOfSalon, ownerOfDefault],
      }),
    );
    const before = state.value;

    // When
    await list();

    // Then
    expect(before).toEqual({ status: "loading" });
    expect(state.value).toEqual({
      status: "listed",
      readerBookshelves: [viewerOfSalon, ownerOfDefault],
    });
  });

  it("is unavailable when Libris does not answer", async () => {
    // Given
    const { state, list } = useListReaderBookshelves(
      new FakeBookshelvesApi({
        readerBookshelves: new TypeError("Failed to fetch"),
      }),
    );

    // When
    const listed = list();

    // Then
    await expect(listed).resolves.toBeUndefined();
    expect(state.value).toEqual({ status: "unavailable" });
  });
});

const viewerOfSalon: ReaderBookshelf = {
  id: "1c2f3e4d-5a6b-4c7d-9e8f-0a1b2c3d4e5f",
  name: "Salon",
  role: "VIEWER",
};

const ownerOfDefault: ReaderBookshelf = {
  ...chloe.defaultBookshelf,
  role: "OWNER",
};
