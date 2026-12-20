import {
  fireEvent,
  queries,
  waitFor,
  within,
  type BoundFunctions,
} from "@testing-library/dom";
import { afterEach, describe, expect, expectTypeOf, it, vi } from "vitest";
import type { App } from "vue";
import type { AddAnswer, BookshelfApi } from "../application/BookshelfApi";
import type { IsbnAnswer } from "../application/IsbnApi";
import { createLibrisApp } from "../createLibrisApp";
import type { Book } from "../domain/Book";
import type { KnownReader } from "../domain/KnownReader";
import { bibliothequeDeLea, romanceDawn } from "../fixture/Books";
import { FakeAppUpdate } from "../fixture/FakeAppUpdate";
import { FakeAuthorsApi } from "../fixture/FakeAuthorsApi";
import { FakeBarcodeScanner } from "../fixture/FakeBarcodeScanner";
import { FakeBeepSetting } from "../fixture/FakeBeepSetting";
import { FakeBeeper } from "../fixture/FakeBeeper";
import { FakeBookshelfApi } from "../fixture/FakeBookshelfApi";
import { FakeBookshelvesApi } from "../fixture/FakeBookshelvesApi";
import { FakeCatalogueApi } from "../fixture/FakeCatalogueApi";
import { FakeCopiesApi } from "../fixture/FakeCopiesApi";
import { FakeEditionsApi } from "../fixture/FakeEditionsApi";
import { FakeIsbnApi } from "../fixture/FakeIsbnApi";
import { FakeMeApi } from "../fixture/FakeMeApi";
import { FakeReadersApi } from "../fixture/FakeReadersApi";
import { FakeReadingsApi } from "../fixture/FakeReadingsApi";
import { FakeSearchApi } from "../fixture/FakeSearchApi";
import { FakeSeriesApi } from "../fixture/FakeSeriesApi";
import { FakeTagsApi } from "../fixture/FakeTagsApi";
import { lea } from "../fixture/Readers";
import { onePiece1 } from "../fixture/SourceEditions";

type Screen = BoundFunctions<typeof queries>;

type Found = Extract<IsbnAnswer, { outcome: "found" }>;

type Added = Extract<AddAnswer, { outcome: "added" }>;

const tom: KnownReader = {
  id: "0199c0de-1000-7000-8000-000000000003",
  displayName: "Tom",
};

const loadFailedSentence =
  "Erreur lors du chargement, veuillez réessayer plus tard.";

describe("Card answers", () => {
  const host = document.createElement("div");
  let app: App;

  afterEach(() => {
    app.unmount();
    window.history.replaceState(null, "", "/");
    vi.unstubAllGlobals();
  });

  it.skip("S1 The lookup of a held edition answers its readings and its tags", async () => {
    // Given
    const isbn = new FakeIsbnApi({
      outcome: "found",
      id: romanceDawn.id,
      edition: onePiece1,
      copies: romanceDawn.copies,
      covers: [],
      readings: {
        mine: { state: "TO_READ", rating: 3 },
        household: [{ reader: tom, state: "FINISHED", rating: 5 }],
      },
      tags: [
        { name: "manga", mine: true },
        { name: "pirates", mine: false },
      ],
    });
    const screen = open({ isbn });

    // When
    await ask(screen, "9782723488525");

    // Then
    await screen.findByText("Dans Bibliothèque de Léa");
    await waitFor(() => expect(chosenStates(screen)).toEqual(["À lire"]));
    expect(shownRating(screen)).toEqual(["Note : 3 étoiles"]);
    const [line] = householdLines(screen);
    within(line).getByText("Tom");
    within(line).getByText("Lu");
    within(line).getByRole("img", { name: "Note : 5 étoiles" });
    expect(shownTags(screen)).toEqual(["manga", "pirates"]);
    expect(removableTags(screen)).toEqual(["manga"]);
    expect(screen.queryByText(loadFailedSentence)).toBeNull();
    expect(isbn.asked).toEqual(["9782723488525"]);
    // @ts-expect-error card-answers
    expectTypeOf<Found>().toEqualTypeOf<Required<Found>>();
  });

  it.skip("S3 The add answers the edition it stored, the card whole", async () => {
    // Given
    const isbn = theHouseDoesNotHoldOnePiece1();
    const screen = open({ isbn, add: theAddStoresRomanceDawn() });
    await ask(screen, "9782723488525");

    // When
    await fireEvent.click(
      await screen.findByRole("button", { name: "Ajouter à ma bibliothèque" }),
    );

    // Then
    await screen.findByText("Dans Bibliothèque de Léa");
    await waitFor(() => expect(chosenStates(screen)).toEqual([]));
    expect(shownRating(screen)).toEqual([]);
    expect(householdLines(screen)).toEqual([]);
    expect(shownTags(screen)).toEqual([]);
    expect(screen.queryByText(loadFailedSentence)).toBeNull();
    expect(isbn.asked).toEqual(["9782723488525"]);
    // @ts-expect-error card-answers
    expectTypeOf<Added>().toEqualTypeOf<Required<Added>>();
  });

  it.skip("S3 The add answers the edition it stored, a state chosen on the card", async () => {
    // Given
    const readings = new FakeReadingsApi([romanceDawn]);
    const screen = open({
      isbn: theHouseDoesNotHoldOnePiece1(),
      add: theAddStoresRomanceDawn(),
      readings,
    });
    await ask(screen, "9782723488525");
    await fireEvent.click(
      await screen.findByRole("button", { name: "Ajouter à ma bibliothèque" }),
    );
    await screen.findByRole("group", { name: "État de lecture" });

    // When
    await fireEvent.click(state(screen, "À lire"));

    // Then
    await waitFor(() => expect(chosenStates(screen)).toEqual(["À lire"]));
    expect(readings.asked).toEqual([
      { bookId: romanceDawn.id, reading: { state: "TO_READ", rating: null } },
    ]);
    app.unmount();
    const page = await theOuvrageOpen(romanceDawn, readings);
    await waitFor(() => expect(chosenStates(page)).toEqual(["À lire"]));
  });

  it.skip("S4 The add of a held edition answers its readings and its tags", async () => {
    // Given
    const isbn = new FakeIsbnApi({
      outcome: "found",
      id: romanceDawn.id,
      edition: onePiece1,
      copies: [],
      covers: [],
      readings: { mine: null, household: [] },
      tags: [],
    });
    const [copy] = romanceDawn.copies;
    const add = new FakeBookshelfApi({
      outcome: "added",
      copy,
      bookId: romanceDawn.id,
      readings: {
        mine: { state: "FINISHED", rating: 4 },
        household: [{ reader: tom, state: "TO_READ", rating: 2 }],
      },
      tags: [{ name: "pirates", mine: false }],
    });
    const screen = open({ isbn, add });
    await ask(screen, "9782723488525");

    // When
    await fireEvent.click(
      await screen.findByRole("button", { name: "Ajouter à ma bibliothèque" }),
    );

    // Then
    await screen.findByText("Dans Bibliothèque de Léa");
    await waitFor(() => expect(chosenStates(screen)).toEqual(["Lu"]));
    expect(shownRating(screen)).toEqual(["Note : 4 étoiles"]);
    const [line] = householdLines(screen);
    within(line).getByText("Tom");
    within(line).getByText("À lire");
    within(line).getByRole("img", { name: "Note : 2 étoiles" });
    expect(shownTags(screen)).toEqual(["pirates"]);
    expect(removableTags(screen)).toEqual([]);
    expect(screen.queryByText(loadFailedSentence)).toBeNull();
    expect(isbn.asked).toEqual(["9782723488525"]);
  });

  function theHouseDoesNotHoldOnePiece1() {
    return new FakeIsbnApi({
      outcome: "found",
      id: null,
      edition: onePiece1,
      copies: [],
      covers: [],
      readings: { mine: null, household: [] },
      tags: [],
    });
  }

  function theAddStoresRomanceDawn() {
    const [copy] = romanceDawn.copies;
    return new FakeBookshelfApi({
      outcome: "added",
      copy,
      bookId: romanceDawn.id,
      readings: { mine: null, household: [] },
      tags: [],
    });
  }

  async function theOuvrageOpen(book: Book, readings: FakeReadingsApi) {
    const screen = open({
      path: `/catalogue/ouvrages/${book.id}`,
      isbn: new FakeIsbnApi(new Error("no lookup on this page")),
      catalogue: new FakeCatalogueApi(
        [{ books: [book], next: null }],
        { outcome: "found", book },
        readings,
      ),
      readings,
    });
    await screen.findByRole("heading", { level: 1, name: book.title });
    await screen.findByRole("group", { name: "État de lecture" });
    return screen;
  }

  function open(world: {
    path?: string;
    isbn: FakeIsbnApi;
    add?: BookshelfApi;
    catalogue?: FakeCatalogueApi;
    readings?: FakeReadingsApi;
  }) {
    vi.stubGlobal(
      "IntersectionObserver",
      class {
        observe() {}
        unobserve() {}
        disconnect() {}
      },
    );
    window.history.replaceState(null, "", world.path ?? "/isbn");
    app = createLibrisApp(
      {
        meApi: new FakeMeApi(lea),
        isbnApi: world.isbn,
        bookshelfApi:
          world.add ??
          new FakeBookshelfApi(new Error("no add in this scenario")),
        barcodeScanner: new FakeBarcodeScanner(false),
        appUpdate: new FakeAppUpdate(),
        catalogueApi: world.catalogue ?? new FakeCatalogueApi([]),
        bookshelvesApi: new FakeBookshelvesApi({
          memberships: [{ bookshelf: bibliothequeDeLea, role: "OWNER" }],
        }),
        readersApi: new FakeReadersApi([]),
        seriesApi: new FakeSeriesApi([]),
        copiesApi: new FakeCopiesApi(new Error("no removal in this scenario")),
        beeper: new FakeBeeper(),
        beepSetting: new FakeBeepSetting(),
        authorsApi: new FakeAuthorsApi([]),
        editionsApi: new FakeEditionsApi(new Error("no save in this scenario")),
        searchApi: new FakeSearchApi(),
        readingsApi: world.readings ?? new FakeReadingsApi(),
        tagsApi: new FakeTagsApi(),
      },
      "sha-abc1234",
    );
    app.mount(host);
    return within(host);
  }

  async function ask(screen: Screen, isbn: string) {
    await fireEvent.input(screen.getByRole("textbox", { name: "ISBN" }), {
      target: { value: isbn },
    });
    await fireEvent.click(screen.getByRole("button", { name: "Chercher" }));
  }

  function state(screen: Screen, word: string) {
    return within(states(screen)).getByRole("button", { name: word });
  }

  function states(screen: Screen) {
    return screen.getByRole("group", { name: "État de lecture" });
  }

  function chosenStates(screen: Screen) {
    return within(states(screen))
      .queryAllByRole("button", { pressed: true })
      .map((chip) => chip.textContent.trim());
  }

  function shownRating(screen: Screen) {
    return screen
      .queryAllByRole("button", { name: /^Note : /, pressed: true })
      .map((each) => each.getAttribute("aria-label"));
  }

  function householdLines(screen: Screen) {
    const lines = screen.queryByRole("list", {
      name: "Lectures de la maison",
    });
    return lines === null ? [] : within(lines).getAllByRole("listitem");
  }

  function shownTags(screen: Screen) {
    const list = screen.queryByRole("list", { name: "Tags" });
    if (list === null) return [];
    return within(list)
      .getAllByRole("link")
      .map((tag) => tag.textContent.trim());
  }

  function removableTags(screen: Screen) {
    return screen
      .queryAllByRole("button", { name: /^Retirer le tag / })
      .map((cross) =>
        cross.getAttribute("aria-label")?.replace("Retirer le tag ", ""),
      );
  }
});
