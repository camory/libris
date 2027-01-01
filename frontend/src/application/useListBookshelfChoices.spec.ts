import { describe, expect, it } from "vitest";
import type { ReaderBookshelf } from "../domain/ReaderBookshelf";
import { bibliothequeDeLea, salon } from "../fixture/Editions";
import { FakeBookshelvesApi } from "../fixture/FakeBookshelvesApi";
import { FakeMeApi } from "../fixture/FakeMeApi";
import { lea } from "../fixture/Readers";
import type { MeApi } from "./MeApi";
import { useListBookshelfChoices } from "./useListBookshelfChoices";

describe("useListBookshelfChoices", () => {
  it("lists the reader's bookshelves in the order Libris answers, for the reader", async () => {
    // Given
    const readerBookshelves: ReaderBookshelf[] = [
      { ...salon, role: "VIEWER" },
      { ...bibliothequeDeLea, role: "OWNER" },
    ];
    const { state, list } = useListBookshelfChoices(
      new FakeMeApi(lea),
      new FakeBookshelvesApi({ readerBookshelves }),
    );
    const before = state.value;

    // When
    await list();

    // Then
    expect(before).toEqual({ status: "loading" });
    expect(state.value).toEqual({
      status: "listed",
      reader: lea,
      readerBookshelves,
    });
  });

  it("is unavailable when Libris does not answer the bookshelves", async () => {
    // Given
    const { state, list } = useListBookshelfChoices(
      new FakeMeApi(lea),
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

  it("is unavailable when Libris does not say who reads", async () => {
    // Given
    const noReader: MeApi = {
      currentReader: () => Promise.reject(new TypeError("Failed to fetch")),
    };
    const { state, list } = useListBookshelfChoices(
      noReader,
      new FakeBookshelvesApi({ readerBookshelves: [] }),
    );

    // When
    const listed = list();

    // Then
    await expect(listed).resolves.toBeUndefined();
    expect(state.value).toEqual({ status: "unavailable" });
  });
});
