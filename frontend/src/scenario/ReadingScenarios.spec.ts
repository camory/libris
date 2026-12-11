import {
  fireEvent,
  queries,
  waitFor,
  within,
  type BoundFunctions,
} from "@testing-library/dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { App } from "vue";
import type { BookshelfApi } from "../application/BookshelfApi";
import type { IsbnAnswer } from "../application/IsbnApi";
import { createLibrisApp } from "../createLibrisApp";
import type { Book } from "../domain/Book";
import type { KnownReader } from "../domain/KnownReader";
import {
  asterixEtSesAmis,
  asterixLeGaulois,
  bibliothequeDeLea,
  lePetitPrince,
  romanceDawn,
} from "../fixture/Books";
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

const tom: KnownReader = {
  id: "0199c0de-1000-7000-8000-000000000003",
  displayName: "Tom",
};

const zoe: KnownReader = {
  id: "0199c0de-1000-7000-8000-000000000004",
  displayName: "Zoé",
};

const laSerpeDOr: Book = {
  ...asterixLeGaulois,
  id: "7b2e3d4c-5a6b-4f70-8c81-2d3e4f5a6b7c",
  title: "La serpe d'or",
  series: { name: "Astérix", volumeNumber: 2 },
  copies: [
    {
      id: "9d5b6a7f-8e9d-4ca3-9fb4-5a6b7c8d9ea5",
      bookshelf: { ...bibliothequeDeLea, role: "OWNER" },
    },
  ],
};

const ouvrages = [
  asterixLeGaulois,
  laSerpeDOr,
  asterixEtSesAmis,
  lePetitPrince,
  romanceDawn,
];

describe("Reading", () => {
  const host = document.createElement("div");
  let app: App;

  afterEach(() => {
    app.unmount();
    window.history.replaceState(null, "", "/");
    vi.unstubAllGlobals();
  });

  it("S1 A reader sets their reading, the state", async () => {
    // Given
    const readings = new FakeReadingsApi([asterixLeGaulois]);
    const screen = await theOuvrageOpen(asterixLeGaulois, readings);

    // When
    await fireEvent.click(state(screen, "En cours"));

    // Then
    await waitFor(() => expect(chosenStates(screen)).toEqual(["En cours"]));
    expect(readings.asked).toEqual([
      {
        bookId: asterixLeGaulois.id,
        reading: { state: "READING", rating: null },
      },
    ]);
  });

  it("S1 A reader sets their reading, the stars", async () => {
    // Given
    const readings = new FakeReadingsApi([asterixLeGaulois]);
    const screen = await theOuvrageOpen(asterixLeGaulois, readings);

    // When
    await fireEvent.click(state(screen, "En cours"));
    await waitFor(() => expect(chosenStates(screen)).toEqual(["En cours"]));
    await fireEvent.click(star(screen, 4));

    // Then
    await waitFor(() =>
      expect(shownRating(screen)).toEqual(["Note\u00a0: 4 étoiles"]),
    );
    expect(chosenStates(screen)).toEqual(["En cours"]);
    expect(readings.asked).toEqual([
      {
        bookId: asterixLeGaulois.id,
        reading: { state: "READING", rating: null },
      },
      {
        bookId: asterixLeGaulois.id,
        reading: { state: "READING", rating: 4 },
      },
    ]);
  });

  it("S2 A reader clears their reading, the state", async () => {
    // Given
    const readings = new FakeReadingsApi([asterixLeGaulois]).readerHasSet(
      { state: "READING", rating: 4 },
      asterixLeGaulois,
    );
    const screen = await theOuvrageOpen(asterixLeGaulois, readings);
    await waitFor(() => expect(chosenStates(screen)).toEqual(["En cours"]));

    // When
    await fireEvent.click(state(screen, "En cours"));

    // Then
    await waitFor(() => expect(chosenStates(screen)).toEqual([]));
    expect(shownRating(screen)).toEqual(["Note\u00a0: 4 étoiles"]);
    expect(readings.asked).toEqual([
      { bookId: asterixLeGaulois.id, reading: { state: null, rating: 4 } },
    ]);
  });

  it("S2 A reader clears their reading, the stars", async () => {
    // Given
    const readings = new FakeReadingsApi([asterixLeGaulois]).readerHasSet(
      { state: null, rating: 4 },
      asterixLeGaulois,
    );
    const screen = await theOuvrageOpen(asterixLeGaulois, readings);
    await waitFor(() =>
      expect(shownRating(screen)).toEqual(["Note\u00a0: 4 étoiles"]),
    );

    // When
    await fireEvent.click(star(screen, 4));

    // Then
    await waitFor(() => expect(shownRating(screen)).toEqual([]));
    expect(chosenStates(screen)).toEqual([]);
    expect(readings.asked).toEqual([
      { bookId: asterixLeGaulois.id, reading: { state: null, rating: null } },
    ]);
  });

  it("S5 The household's readings", async () => {
    // Given
    const readings = new FakeReadingsApi([asterixLeGaulois])
      .readerHasSet({ state: "FINISHED", rating: 5 }, asterixLeGaulois)
      .householdHasSet(
        [
          { reader: zoe, state: "FINISHED", rating: null },
          { reader: tom, state: "READING", rating: 4 },
        ],
        asterixLeGaulois,
      );

    // When
    const screen = await theOuvrageOpen(asterixLeGaulois, readings);

    // Then
    await waitFor(() => expect(householdLines(screen)).toHaveLength(2));
    const [first, second] = householdLines(screen);
    within(first).getByText("Tom");
    within(first).getByText("En cours");
    within(first).getByRole("img", { name: "Note\u00a0: 4 étoiles" });
    within(second).getByText("Zoé");
    within(second).getByText("Lu");
    expect(within(second).queryByRole("img")).toBeNull();
    expect(chosenStates(screen)).toEqual(["Lu"]);
    expect(shownRating(screen)).toEqual(["Note\u00a0: 5 étoiles"]);
  });

  it("S5 The household's readings, with none", async () => {
    // Given
    const readings = new FakeReadingsApi([asterixLeGaulois]).readerHasSet(
      { state: "FINISHED", rating: 5 },
      asterixLeGaulois,
    );

    // When
    const screen = await theOuvrageOpen(asterixLeGaulois, readings);

    // Then
    await waitFor(() => expect(chosenStates(screen)).toEqual(["Lu"]));
    expect(householdLines(screen)).toEqual([]);
  });

  it("S9 Libris unavailable, choosing a state", async () => {
    // Given
    const readings = new FakeReadingsApi([asterixLeGaulois]).readerHasSet(
      { state: "READING", rating: 4 },
      asterixLeGaulois,
    );
    const screen = await theOuvrageOpen(asterixLeGaulois, readings);
    await waitFor(() => expect(chosenStates(screen)).toEqual(["En cours"]));
    readings.doesNotAnswer();

    // When
    await fireEvent.click(state(screen, "Lu"));

    // Then
    await screen.findByText(
      "Erreur lors de l'enregistrement, veuillez réessayer plus tard.",
    );
    expect(chosenStates(screen)).toEqual(["En cours"]);
    expect(shownRating(screen)).toEqual(["Note\u00a0: 4 étoiles"]);
  });

  it("S9 Libris unavailable, choosing the stars", async () => {
    // Given
    const readings = new FakeReadingsApi([asterixLeGaulois]).readerHasSet(
      { state: "READING", rating: 4 },
      asterixLeGaulois,
    );
    const screen = await theOuvrageOpen(asterixLeGaulois, readings);
    await waitFor(() => expect(chosenStates(screen)).toEqual(["En cours"]));
    readings.doesNotAnswer();

    // When
    await fireEvent.click(star(screen, 2));

    // Then
    await screen.findByText(
      "Erreur lors de l'enregistrement, veuillez réessayer plus tard.",
    );
    expect(chosenStates(screen)).toEqual(["En cours"]);
    expect(shownRating(screen)).toEqual(["Note\u00a0: 4 étoiles"]);
  });

  it("S9 Libris unavailable, the readings of the card of an ISBN", async () => {
    // Given
    const readings = new FakeReadingsApi([romanceDawn])
      .readerHasSet({ state: "TO_READ", rating: 3 }, romanceDawn)
      .householdHasSet(
        [{ reader: tom, state: "FINISHED", rating: 5 }],
        romanceDawn,
      );
    const screen = open("/isbn", {
      catalogue: [romanceDawn],
      find: new TypeError("Failed to fetch"),
      readings,
      lookup: {
        outcome: "found",
        id: romanceDawn.id,
        edition: onePiece1,
        copies: romanceDawn.copies,
        covers: [],
      },
    });

    // When
    await ask(screen, "9782723488525");

    // Then
    await screen.findByText("Romance dawn");
    await screen.findByText(
      "Erreur lors du chargement, veuillez réessayer plus tard.",
    );
    screen.getByText("Dans Bibliothèque de Léa");
    expect(screen.queryByRole("group", { name: "État de lecture" })).toBeNull();
    expect(screen.queryAllByRole("button", { name: /^Note\u00a0: / })).toEqual([]);
    expect(householdLines(screen)).toEqual([]);
  });

  it("S8 A reading set from the card of an ISBN, an ouvrage already there", async () => {
    // Given
    const readings = new FakeReadingsApi([romanceDawn])
      .readerHasSet({ state: "TO_READ", rating: 3 }, romanceDawn)
      .householdHasSet(
        [{ reader: tom, state: "FINISHED", rating: 5 }],
        romanceDawn,
      );
    const screen = open("/isbn", {
      catalogue: [romanceDawn],
      readings,
      lookup: {
        outcome: "found",
        id: romanceDawn.id,
        edition: onePiece1,
        copies: romanceDawn.copies,
        covers: [],
      },
    });

    // When
    await ask(screen, "9782723488525");

    // Then
    await screen.findByText("Romance dawn");
    await waitFor(() => expect(chosenStates(screen)).toEqual(["À lire"]));
    expect(shownRating(screen)).toEqual(["Note\u00a0: 3 étoiles"]);
    const [line] = householdLines(screen);
    within(line).getByText("Tom");
    within(line).getByText("Lu");
    within(line).getByRole("img", { name: "Note\u00a0: 5 étoiles" });
  });

  it("S8 A reading set from the card of an ISBN, a state set after an add", async () => {
    // Given
    const readings = new FakeReadingsApi([romanceDawn]);
    const [copy] = romanceDawn.copies;
    const screen = open("/isbn", {
      catalogue: [romanceDawn],
      readings,
      lookup: [
        {
          outcome: "found",
          id: null,
          edition: onePiece1,
          copies: [],
          covers: [],
        },
        {
          outcome: "found",
          id: romanceDawn.id,
          edition: onePiece1,
          copies: [copy],
          covers: [],
        },
      ],
      add: new FakeBookshelfApi({ outcome: "added", copy }),
    });
    await ask(screen, "9782723488525");
    await fireEvent.click(
      await screen.findByRole("button", { name: "Ajouter à ma bibliothèque" }),
    );
    await screen.findByText("Dans Bibliothèque de Léa");
    await screen.findByRole("group", { name: "État de lecture" });

    // When
    await fireEvent.click(state(screen, "À lire"));

    // Then
    await waitFor(() => expect(chosenStates(screen)).toEqual(["À lire"]));
    expect(shownRating(screen)).toEqual([]);
    expect(readings.asked).toEqual([
      { bookId: romanceDawn.id, reading: { state: "TO_READ", rating: null } },
    ]);
    app.unmount();
    const page = await theOuvrageOpen(romanceDawn, readings);
    await waitFor(() => expect(chosenStates(page)).toEqual(["À lire"]));
  });

  it("S8 A reading set from the card of an ISBN, the card with no copy", async () => {
    // Given
    const readings = new FakeReadingsApi([romanceDawn])
      .readerHasSet({ state: "TO_READ", rating: 3 }, romanceDawn)
      .householdHasSet(
        [{ reader: tom, state: "FINISHED", rating: 5 }],
        romanceDawn,
      );
    const screen = open("/isbn", {
      catalogue: [],
      readings,
      lookup: {
        outcome: "found",
        id: romanceDawn.id,
        edition: onePiece1,
        copies: [],
        covers: [],
      },
    });

    // When
    await ask(screen, "9782723488525");

    // Then
    await screen.findByText("Romance dawn");
    await screen.findByText("Dans aucune de vos bibliothèques");
    expect(screen.queryByRole("group", { name: "État de lecture" })).toBeNull();
    expect(screen.queryAllByRole("button", { name: /^Note\u00a0: / })).toEqual([]);
    expect(householdLines(screen)).toEqual([]);
  });

  it("S7 The reader's current readings", async () => {
    // Given
    const readings = new FakeReadingsApi(ouvrages)
      .readerHasSet({ state: "FINISHED", rating: 5 }, lePetitPrince)
      .readerHasSet({ state: "TO_READ", rating: null }, asterixEtSesAmis)
      .readerHasSet({ state: "READING", rating: null }, asterixLeGaulois)
      .readerHasSet({ state: "READING", rating: 4 }, romanceDawn);

    // When
    const screen = open("/", { catalogue: ouvrages, readings });

    // Then
    await waitFor(() =>
      expect(block(screen, "En cours")).toEqual([
        "Romance dawn",
        "Astérix le Gaulois",
      ]),
    );
    expect(block(screen, "À lire")).toEqual(["Astérix et ses amis"]);
    expect(screen.queryByText("Le Petit Prince")).toBeNull();
    expect(
      inOrder(
        screen.getByText("En cours"),
        screen.getByText("À lire"),
        await screen.findByText("Mes bibliothèques"),
      ),
    ).toBe(true);
  });

  it("S7 The reader's current readings, the block À lire alone", async () => {
    // Given
    const readings = new FakeReadingsApi(ouvrages)
      .readerHasSet({ state: "FINISHED", rating: 5 }, lePetitPrince)
      .readerHasSet({ state: "TO_READ", rating: null }, asterixEtSesAmis);

    // When
    const screen = open("/", { catalogue: ouvrages, readings });

    // Then
    await waitFor(() =>
      expect(block(screen, "À lire")).toEqual(["Astérix et ses amis"]),
    );
    expect(block(screen, "En cours")).toBeNull();
    expect(screen.queryByText("En cours")).toBeNull();
  });

  it("S7 The reader's current readings, five ouvrages À lire", async () => {
    // Given
    const readings = new FakeReadingsApi(ouvrages)
      .readerHasSet({ state: "TO_READ", rating: null }, asterixLeGaulois)
      .readerHasSet({ state: "TO_READ", rating: null }, laSerpeDOr)
      .readerHasSet({ state: "TO_READ", rating: null }, asterixEtSesAmis)
      .readerHasSet({ state: "TO_READ", rating: null }, lePetitPrince)
      .readerHasSet({ state: "TO_READ", rating: null }, romanceDawn);
    const screen = open("/", { catalogue: ouvrages, readings });
    await waitFor(() =>
      expect(block(screen, "À lire")).toEqual([
        "Romance dawn",
        "Le Petit Prince",
        "Astérix et ses amis",
      ]),
    );

    // When
    await fireEvent.click(screen.getByRole("button", { name: "Voir tout" }));

    // Then
    await waitFor(() =>
      expect(block(screen, "À lire")).toEqual([
        "Romance dawn",
        "Le Petit Prince",
        "Astérix et ses amis",
        "La serpe d'or",
        "Astérix le Gaulois",
      ]),
    );
    expect(screen.queryByRole("button", { name: "Voir tout" })).toBeNull();
  });

  it("S7 The reader's current readings, a row opening the ouvrage's page", async () => {
    // Given
    const readings = new FakeReadingsApi(ouvrages).readerHasSet(
      { state: "READING", rating: null },
      romanceDawn,
    );
    const screen = open("/", { catalogue: [romanceDawn], readings });
    const enCours = await screen.findByRole("list", { name: "En cours" });

    // When
    await fireEvent.click(
      within(enCours).getByRole("link", { name: /Romance dawn/ }),
    );

    // Then
    await screen.findByRole("heading", { level: 1, name: "Romance dawn" });
    expect(window.location.pathname).toBe(
      `/catalogue/ouvrages/${romanceDawn.id}`,
    );
  });

  it("S9 Libris unavailable, the home page's readings", async () => {
    // Given
    const readings = new FakeReadingsApi(ouvrages)
      .readerHasSet({ state: "READING", rating: null }, romanceDawn)
      .doesNotAnswer();

    // When
    const screen = open("/", { catalogue: ouvrages, readings });

    // Then
    const message = await screen.findByText(
      "Erreur lors du chargement, veuillez réessayer plus tard.",
    );
    expect(block(screen, "En cours")).toBeNull();
    expect(block(screen, "À lire")).toBeNull();
    await screen.findByText("Bibliothèque de Léa");
    expect(inOrder(message, screen.getByText("Mes bibliothèques"))).toBe(true);
  });

  async function theOuvrageOpen(book: Book, readings: FakeReadingsApi) {
    const screen = open(`/catalogue/ouvrages/${book.id}`, {
      catalogue: [book],
      readings,
    });
    await screen.findByRole("heading", { level: 1, name: book.title });
    await screen.findByRole("group", { name: "État de lecture" });
    return screen;
  }

  function open(
    path: string,
    world: {
      catalogue: Book[];
      find?: Error;
      readings: FakeReadingsApi;
      lookup?: IsbnAnswer | IsbnAnswer[];
      add?: BookshelfApi;
    },
  ) {
    vi.stubGlobal(
      "IntersectionObserver",
      class {
        observe() {}
        unobserve() {}
        disconnect() {}
      },
    );
    window.history.replaceState(null, "", path);
    app = createLibrisApp(
      {
        meApi: new FakeMeApi(lea),
        isbnApi: new FakeIsbnApi(
          world.lookup ?? { outcome: "problem", type: "/problems/not-found" },
        ),
        bookshelfApi:
          world.add ??
          new FakeBookshelfApi(new Error("no add in this scenario")),
        barcodeScanner: new FakeBarcodeScanner(false),
        appUpdate: new FakeAppUpdate(),
        catalogueApi: new FakeCatalogueApi(
          [{ books: world.catalogue, next: null }],
          world.find ??
            world.catalogue.map((book) => ({ outcome: "found", book })),
          world.readings,
        ),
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
        readingsApi: world.readings,
        tagsApi: new FakeTagsApi(),
      },
      "sha-abc1234",
    );
    app.mount(host);
    return within(host);
  }

  function block(screen: Screen, label: string) {
    const list = screen.queryByRole("list", { name: label });
    if (list === null) return null;
    return within(list)
      .getAllByRole("listitem")
      .map(
        (row) =>
          ouvrages.find(({ title }) => within(row).queryByText(title) !== null)
            ?.title,
      );
  }

  function inOrder(...elements: HTMLElement[]) {
    return elements.every(
      (element, index) =>
        index === 0 ||
        (elements[index - 1].compareDocumentPosition(element) &
          Node.DOCUMENT_POSITION_FOLLOWING) !==
          0,
    );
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

  function chosenStates(screen: Screen) {
    return within(states(screen))
      .queryAllByRole("button", { pressed: true })
      .map((chip) => chip.textContent.trim());
  }

  function star(screen: Screen, rating: number) {
    return screen.getByRole("button", {
      name: `Note\u00a0: ${rating} étoile${rating > 1 ? "s" : ""}`,
    });
  }

  function shownRating(screen: Screen) {
    return screen
      .queryAllByRole("button", { name: /^Note\u00a0: /, pressed: true })
      .map((each) => each.getAttribute("aria-label"));
  }

  function householdLines(screen: Screen) {
    const lines = screen.queryByRole("list", {
      name: "Lectures de la maison",
    });
    return lines === null ? [] : within(lines).getAllByRole("listitem");
  }

  function states(screen: Screen) {
    return screen.getByRole("group", { name: "État de lecture" });
  }
});
