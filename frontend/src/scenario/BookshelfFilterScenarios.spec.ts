import {
  fireEvent,
  queries,
  waitFor,
  within,
  type BoundFunctions,
} from "@testing-library/dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { App } from "vue";
import type { CataloguePage } from "../application/CatalogueApi";
import { createLibrisApp } from "../createLibrisApp";
import type { ReaderBookshelf } from "../domain/ReaderBookshelf";
import type { Series } from "../domain/Series";
import {
  asterixEtSesAmis,
  asterixLeGaulois,
  bibliothequeDeLea,
  lePetitPrince,
  romanceDawn,
  salon,
} from "../fixture/Editions";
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
import { later } from "../fixture/later";
import { lea } from "../fixture/Readers";

type Screen = BoundFunctions<typeof queries>;

const leas: ReaderBookshelf = { ...bibliothequeDeLea, role: "OWNER" };

const theSalon: ReaderBookshelf = { ...salon, role: "OWNER" };

const bureau: ReaderBookshelf = {
  id: "2d3a4f5e-6b7c-4d8e-8f9a-1b2c3d4e5f60",
  name: "Bureau",
  role: "OWNER",
};

const ecurie: ReaderBookshelf = {
  id: "3e4b5a6f-7c8d-4e9f-9a0b-2c3d4e5f6a71",
  name: "écurie",
  role: "VIEWER",
};

const notLeas = "9e8d7c6b-5a4f-4e3d-8c2b-1a0f9e8d7c6b";

const asterix: Series = {
  id: "4d5e6f7a-8b9c-4d0e-9f1a-3b4c5d6e7f80",
  name: "Astérix",
  editionCount: 2,
  coverUrl: null,
  kind: "BD",
};

const onePiece: Series = {
  id: "1a2b3c4d-5e6f-4a7b-8c9d-0e1f2a3b4c5d",
  name: "One piece",
  editionCount: 3,
  coverUrl: null,
  kind: "MANGA",
};

const theWholeCatalogue = [
  asterixLeGaulois,
  asterixEtSesAmis,
  lePetitPrince,
  romanceDawn,
];

const everyTitle = theWholeCatalogue.map(({ title }) => title);

const everyBookshelf = "Toutes les bibliothèques";

describe("Bookshelf filter", () => {
  const host = document.createElement("div");
  let app: App;

  beforeEach(() => {
    document.body.append(host);
  });

  afterEach(() => {
    app.unmount();
    host.remove();
    window.history.replaceState(null, "", "/");
    vi.unstubAllGlobals();
  });

  it.skip("S1 The catalogue narrowed to a bookshelf", async () => {
    // Given
    const libris = librisHolds();
    const screen = await theCatalogueOpen(libris);

    // When
    await choose(screen, "Salon");

    // Then
    await waitFor(() =>
      expect(titles(screen)).toEqual(["Astérix et ses amis", "Romance dawn"]),
    );
    expect(chosen(screen)).toBe("Salon");
    expect(rowOf(screen, "Romance dawn")).toContain(
      "Bibliothèque de Léa · 2 exemplaires, Salon",
    );
    expect(libris.catalogue.askedBookshelves).toEqual([salon.id]);
  });

  it.skip("S1 The catalogue narrowed to a bookshelf, every bookshelf chosen again", async () => {
    // Given
    const libris = librisHolds();
    const screen = await theCatalogueOpen(libris);
    await choose(screen, "Salon");
    await waitFor(() =>
      expect(titles(screen)).toEqual(["Astérix et ses amis", "Romance dawn"]),
    );

    // When
    await choose(screen, everyBookshelf);

    // Then
    await waitFor(() => expect(titles(screen)).toEqual(everyTitle));
    expect(chosen(screen)).toBe(everyBookshelf);
    expect(address()).toBe("/catalogue");
  });

  it.skip("S1 The catalogue narrowed to a bookshelf, a bookshelf with no copy", async () => {
    // Given
    const libris = librisHolds();
    const screen = await theCatalogueOpen(libris);

    // When
    await choose(screen, "Bureau");

    // Then
    await screen.findByText("Les ouvrages de Bureau apparaîtront ici.");
    expect(titles(screen)).toEqual([]);
    expect(chosen(screen)).toBe("Bureau");
  });

  it.skip("S2 The search within a bookshelf", async () => {
    // Given
    const libris = librisHolds({
      search: {
        oda: [found(romanceDawn)],
        goscinny: [found(asterixEtSesAmis)],
      },
    });
    const screen = await theCatalogueOpen(libris);
    await choose(screen, "Salon");
    await waitFor(() =>
      expect(titles(screen)).toEqual(["Astérix et ses amis", "Romance dawn"]),
    );

    // When
    await type(screen, "goscinny");

    // Then
    await waitFor(() =>
      expect(titles(screen)).toEqual(["Astérix et ses amis"]),
    );
    expect(libris.search.asked).toEqual([
      { query: "goscinny", after: null, bookshelfId: salon.id },
    ]);
  });

  it.skip("S2 The search within a bookshelf, the sentence naming the bookshelf", async () => {
    // Given
    const libris = librisHolds({
      search: { prince: [found(lePetitPrince)] },
    });
    const screen = await theCatalogueOpen(libris);
    await choose(screen, "Salon");
    await waitFor(() =>
      expect(titles(screen)).toEqual(["Astérix et ses amis", "Romance dawn"]),
    );

    // When
    await type(screen, "prince");

    // Then
    await screen.findByText(
      "Aucun ouvrage ne correspond à « prince » dans Salon.",
    );
    expect(titles(screen)).toEqual([]);
  });

  it.skip("S2 The search within a bookshelf, another bookshelf chosen", async () => {
    // Given
    const libris = librisHolds({
      search: { prince: [found(lePetitPrince), found(lePetitPrince)] },
    });
    const screen = await theCatalogueOpen(libris);
    await choose(screen, "Salon");
    await type(screen, "prince");
    await screen.findByText(
      "Aucun ouvrage ne correspond à « prince » dans Salon.",
    );

    // When
    await choose(screen, "Bibliothèque de Léa");

    // Then
    await waitFor(() => expect(titles(screen)).toEqual(["Le Petit Prince"]));
    expect(box(screen).value).toBe("prince");
    expect(libris.search.asked.at(-1)).toEqual({
      query: "prince",
      after: null,
      bookshelfId: bibliothequeDeLea.id,
    });
  });

  it.skip("S3 The series of a bookshelf", async () => {
    // Given
    const libris = librisHolds();
    const screen = await theCatalogueOpen(libris);
    await choose(screen, "Salon");
    await waitFor(() =>
      expect(titles(screen)).toEqual(["Astérix et ses amis", "Romance dawn"]),
    );

    // When
    await fireEvent.click(
      viewSwitch(screen).getByRole("link", { name: "Séries" }),
    );

    // Then
    await waitFor(() =>
      expect(rows(screen)).toEqual(["Astérix 1 album", "One piece 1 tome"]),
    );
    expect(chosen(screen)).toBe("Salon");
    expect(address()).toBe(`/catalogue/series?bibliotheque=${salon.id}`);
    expect(libris.series.ownedBookshelves).toEqual([salon.id]);
  });

  it.skip("S3 The series of a bookshelf, a bookshelf with no series", async () => {
    // Given
    const libris = librisHolds();

    // When
    const screen = open(`/catalogue/series?bibliotheque=${bureau.id}`, libris);

    // Then
    await screen.findByText("Les séries de Bureau apparaîtront ici.");
    expect(rows(screen)).toEqual([]);
  });

  it.skip("S3 The series of a bookshelf, words that find none", async () => {
    // Given
    const libris = librisHolds();
    const screen = open(`/catalogue/series?bibliotheque=${salon.id}`, libris);
    await waitFor(() =>
      expect(rows(screen)).toEqual(["Astérix 1 album", "One piece 1 tome"]),
    );

    // When
    await fireEvent.input(seriesBox(screen), { target: { value: "gaston" } });

    // Then
    await screen.findByText(
      "Aucune série ne correspond à « gaston » dans Salon.",
    );
    expect(rows(screen)).toEqual([]);
  });

  it.skip("S5 The selector lists the reader's bookshelves", async () => {
    // Given
    const libris = librisHolds({
      bookshelves: [theSalon, ecurie, bureau, leas],
    });
    const screen = await theCatalogueOpen(libris);

    // When
    await fireEvent.click(selector(screen));

    // Then
    expect(choices(screen)).toEqual([
      everyBookshelf,
      "Bibliothèque de Léa",
      "Bureau",
      "écurie",
      "Salon",
    ]);
    expect(checked(screen)).toEqual([everyBookshelf]);
  });

  it.skip("S5 The selector lists the reader's bookshelves, one bookshelf", async () => {
    // Given
    const libris = librisHolds({ bookshelves: [leas] });

    // When
    const screen = open("/catalogue", libris);

    // Then
    await waitFor(() => expect(titles(screen)).toEqual(everyTitle));
    expect(screen.queryByRole("button", { name: "Bibliothèque" })).toBeNull();
  });

  it.skip("S5 The selector lists the reader's bookshelves, the bookshelves not answered", async () => {
    // Given
    const libris = librisHolds({
      bookshelves: new TypeError("Failed to fetch"),
    });

    // When
    const screen = open(`/catalogue?bibliotheque=${salon.id}`, libris);

    // Then
    await waitFor(() => expect(titles(screen)).toEqual(everyTitle));
    expect(screen.queryByRole("button", { name: "Bibliothèque" })).toBeNull();
    expect(screen.queryByRole("alert")).toBeNull();
    expect(libris.catalogue.askedBookshelves).toEqual([]);
  });

  it.skip("S5 The selector lists the reader's bookshelves, the rows staying until the answer", async () => {
    // Given
    const ofTheSalon = later<CataloguePage>();
    const libris = librisHolds();
    libris.catalogue.bookshelfAnswers(salon.id, ofTheSalon.answer);
    const screen = await theCatalogueOpen(libris);

    // When
    await choose(screen, "Salon");

    // Then
    expect(titles(screen)).toEqual(everyTitle);
    ofTheSalon.arrives({ editions: [asterixEtSesAmis], next: null });
    await waitFor(() =>
      expect(titles(screen)).toEqual(["Astérix et ses amis"]),
    );
  });

  it.skip("S6 The choice survives a visit", async () => {
    // Given
    const libris = librisHolds();
    const screen = await theCatalogueOpen(libris);
    await choose(screen, "Salon");
    await waitFor(() =>
      expect(titles(screen)).toEqual(["Astérix et ses amis", "Romance dawn"]),
    );
    expect(address()).toBe(`/catalogue?bibliotheque=${salon.id}`);

    // When
    await fireEvent.click(screen.getByRole("link", { name: /Romance dawn/ }));
    await screen.findByRole("heading", { name: "Romance dawn" });
    window.history.back();

    // Then
    await waitFor(() =>
      expect(titles(screen)).toEqual(["Astérix et ses amis", "Romance dawn"]),
    );
    expect(chosen(screen)).toBe("Salon");
  });

  it.skip("S6 The choice survives a visit, the Catalogue tab", async () => {
    // Given
    const libris = librisHolds();
    const screen = await theCatalogueOpen(libris);
    await choose(screen, "Salon");
    await waitFor(() =>
      expect(titles(screen)).toEqual(["Astérix et ses amis", "Romance dawn"]),
    );

    // When
    await fireEvent.click(screen.getByRole("link", { name: "Catalogue" }));

    // Then
    await waitFor(() => expect(titles(screen)).toEqual(everyTitle));
    expect(chosen(screen)).toBe(everyBookshelf);
    expect(address()).toBe("/catalogue");
  });

  it.skip("S6 The choice survives a visit, an address with a bookshelf of the reader", async () => {
    // Given
    const libris = librisHolds();

    // When
    const screen = open(`/catalogue?bibliotheque=${salon.id}`, libris);

    // Then
    await waitFor(() =>
      expect(titles(screen)).toEqual(["Astérix et ses amis", "Romance dawn"]),
    );
    expect(chosen(screen)).toBe("Salon");
  });

  it.skip("S6 The choice survives a visit, an address with an id that is not theirs", async () => {
    // Given
    const libris = librisHolds();

    // When
    const screen = open(`/catalogue?bibliotheque=${notLeas}`, libris);

    // Then
    await waitFor(() => expect(titles(screen)).toEqual(everyTitle));
    expect(chosen(screen)).toBe(everyBookshelf);
    expect(libris.catalogue.askedBookshelves).toEqual([]);
  });

  function found(...editions: CataloguePage["editions"]) {
    return { editions, next: null, near: false };
  }

  function librisHolds(
    world: {
      bookshelves?: ReaderBookshelf[] | Error;
      search?: ConstructorParameters<typeof FakeSearchApi>[0];
    } = {},
  ) {
    return {
      bookshelves: new FakeBookshelvesApi({
        readerBookshelves: world.bookshelves ?? [theSalon, bureau, leas],
      }),
      catalogue: new FakeCatalogueApi(
        [{ editions: theWholeCatalogue, next: null }],
        { outcome: "found", edition: romanceDawn },
      ),
      search: new FakeSearchApi(world.search),
      series: new FakeSeriesApi([asterix, onePiece]).onBookshelf(salon.id, [
        { ...asterix, editionCount: 1 },
        { ...onePiece, editionCount: 1 },
      ]),
    };
  }

  async function theCatalogueOpen(libris: ReturnType<typeof librisHolds>) {
    const screen = open("/catalogue", libris);
    await waitFor(() => expect(titles(screen)).toEqual(everyTitle));
    await waitFor(() => selector(screen));
    return screen;
  }

  function open(path: string, libris: ReturnType<typeof librisHolds>) {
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
        isbnApi: new FakeIsbnApi({
          outcome: "problem",
          type: "/problems/not-found",
        }),
        bookshelfApi: new FakeBookshelfApi(
          new Error("no add in this scenario"),
        ),
        barcodeScanner: new FakeBarcodeScanner(false),
        appUpdate: new FakeAppUpdate(),
        catalogueApi: libris.catalogue,
        bookshelvesApi: libris.bookshelves,
        readersApi: new FakeReadersApi([]),
        seriesApi: libris.series,
        copiesApi: new FakeCopiesApi(new Error("no removal in this scenario")),
        beeper: new FakeBeeper(),
        beepSetting: new FakeBeepSetting(),
        authorsApi: new FakeAuthorsApi([]),
        editionsApi: new FakeEditionsApi(new Error("no save in this scenario")),
        searchApi: libris.search,
        readingsApi: new FakeReadingsApi(),
        tagsApi: new FakeTagsApi(),
      },
      "sha-abc1234",
    );
    app.mount(host);
    return within(host);
  }

  function selector(screen: Screen) {
    return screen.getByRole("button", { name: "Bibliothèque" });
  }

  function chosen(screen: Screen) {
    return selector(screen).textContent?.trim();
  }

  function theChoices(screen: Screen) {
    return within(screen.getByRole("radiogroup", { name: "Bibliothèque" }));
  }

  function choices(screen: Screen) {
    return theChoices(screen)
      .getAllByRole("radio")
      .map((choice) => choice.textContent?.trim());
  }

  function checked(screen: Screen) {
    return theChoices(screen)
      .getAllByRole("radio", { checked: true })
      .map((choice) => choice.textContent?.trim());
  }

  async function choose(screen: Screen, name: string) {
    await fireEvent.click(selector(screen));
    await fireEvent.click(theChoices(screen).getByRole("radio", { name }));
  }

  function box(screen: Screen) {
    return screen.getByRole<HTMLInputElement>("searchbox", {
      name: "Rechercher dans le catalogue",
    });
  }

  function seriesBox(screen: Screen) {
    return screen.getByRole<HTMLInputElement>("searchbox", {
      name: "Rechercher dans les séries",
    });
  }

  async function type(screen: Screen, text: string) {
    await fireEvent.input(box(screen), { target: { value: text } });
  }

  function viewSwitch(screen: Screen) {
    return within(screen.getByRole("navigation", { name: "Vue du catalogue" }));
  }

  function address() {
    return window.location.pathname + window.location.search;
  }

  function theRows(screen: Screen) {
    return screen
      .queryAllByRole("listitem")
      .filter((row) => within(row).queryByRole("link") !== null);
  }

  function rows(screen: Screen) {
    return theRows(screen).map(words);
  }

  function titles(screen: Screen) {
    return theRows(screen).map(
      (row) =>
        theWholeCatalogue.find(({ title }) => words(row).includes(title))
          ?.title,
    );
  }

  function rowOf(screen: Screen, title: string) {
    return rows(screen).find((row) => row.includes(title));
  }

  function words(row: HTMLElement) {
    return row.textContent?.replace(/\s+/g, " ").trim() ?? "";
  }
});
