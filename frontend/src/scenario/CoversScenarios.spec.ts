import {
  fireEvent,
  queries,
  within,
  type BoundFunctions,
} from "@testing-library/dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { App } from "vue";
import type { BookshelfApi } from "../application/BookshelfApi";
import type { CatalogueApi } from "../application/CatalogueApi";
import type { IsbnApi } from "../application/IsbnApi";
import { createLibrisApp } from "../createLibrisApp";
import type { Copy } from "../domain/Copy";
import type { CoverCandidate } from "../domain/Cover";
import type { Edition } from "../domain/Edition";
import type { EditionPreview } from "../domain/EditionPreview";
import { onePiece1 } from "../fixture/EditionPreviews";
import { asterixLeGaulois, bibliothequeDeLea } from "../fixture/Editions";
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

type Screen = BoundFunctions<typeof queries>;

const inventaire: CoverCandidate = {
  source: "inventaire.io",
  url: "https://inventaire.io/img/entities/480x600/34d6e7d99cec5b0922b9eccfeb03748ab2b4db99",
};

const openLibrary: CoverCandidate = {
  source: "Open Library",
  url: "https://covers.openlibrary.org/b/isbn/9782723488525-L.jpg?default=false",
};

const bnf: CoverCandidate = {
  source: "BnF",
  url: "https://catalogue.bnf.fr/couverture?&appName=NE&idArk=ark:/12148/cb43636708p&couverture=1",
};

const libris: CoverCandidate = {
  source: "Libris",
  url: "/api/v1/covers/9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08",
};

describe("Covers", () => {
  const host = document.createElement("div");
  let app: App;

  afterEach(() => {
    app.unmount();
    window.history.replaceState(null, "", "/");
    vi.unstubAllGlobals();
  });

  it("S1 The lookup offers the sources' covers", async () => {
    // Given
    const screen = open("/isbn", {
      isbn: theSourcesOffer(onePiece1, [inventaire, openLibrary, bnf]),
    });

    // When
    await ask(screen, "9782723488525");

    // Then
    await screen.findByRole("button", { name: "Ajouter à Bibliothèque de Léa" });
    expect(coverImage(screen).getAttribute("src")).toBe(inventaire.url);
  });

  it("S2 The card shows the first cover that loads", async () => {
    // Given
    const screen = open("/isbn", {
      isbn: theSourcesOffer(onePiece1, [inventaire, openLibrary, bnf]),
    });
    await ask(screen, "9782723488525");
    await screen.findByRole("button", { name: "Ajouter à Bibliothèque de Léa" });

    // When
    await loads(coverImage(screen));
    await loads(coverImage(screen));
    await loads(coverImage(screen));

    // Then
    expect(coverImage(screen).getAttribute("src")).toBe(inventaire.url);
    expect(sourceName(screen)).toBe("inventaire.io");
    expect(dots(screen).map((dot) => dot.getAttribute("aria-label"))).toEqual(
      ["Couverture inventaire.io", "Couverture Open Library", "Couverture BnF"],
    );
    expect(dots(screen).map(isFilled)).toEqual([true, false, false]);
  });

  it("S2 The card shows the first cover that loads, the reader switches", async () => {
    // Given
    const screen = open("/isbn", {
      isbn: theSourcesOffer(onePiece1, [inventaire, openLibrary, bnf]),
    });
    await ask(screen, "9782723488525");
    await screen.findByRole("button", { name: "Ajouter à Bibliothèque de Léa" });
    await loads(coverImage(screen));
    await loads(coverImage(screen));
    await loads(coverImage(screen));

    // When
    await fireEvent.click(
      screen.getByRole("button", { name: "Couverture Open Library" }),
    );

    // Then
    expect(coverImage(screen).getAttribute("src")).toBe(openLibrary.url);
    expect(sourceName(screen)).toBe("Open Library");
    expect(dots(screen).map(isFilled)).toEqual([false, true, false]);
  });

  it("S2 The card shows the first cover that loads, a candidate does not load", async () => {
    // Given
    const screen = open("/isbn", {
      isbn: theSourcesOffer(onePiece1, [inventaire, openLibrary, bnf]),
    });
    await ask(screen, "9782723488525");
    await screen.findByRole("button", { name: "Ajouter à Bibliothèque de Léa" });

    // When
    await fails(coverImage(screen));
    await loads(coverImage(screen));
    await loads(coverImage(screen));

    // Then
    expect(coverImage(screen).getAttribute("src")).toBe(openLibrary.url);
    expect(sourceName(screen)).toBe("Open Library");
    expect(dots(screen).map((dot) => dot.getAttribute("aria-label"))).toEqual(
      ["Couverture Open Library", "Couverture BnF"],
    );
  });

  it("S2 The card shows the first cover that loads, none loads", async () => {
    // Given
    const screen = open("/isbn", {
      isbn: theSourcesOffer(onePiece1, [inventaire, openLibrary, bnf]),
    });
    await ask(screen, "9782723488525");
    await screen.findByRole("button", { name: "Ajouter à Bibliothèque de Léa" });

    // When
    await fails(coverImage(screen));
    await fails(coverImage(screen));
    await fails(coverImage(screen));

    // Then
    expect(screen.queryByRole("img", { name: "Couverture de Romance dawn" }))
      .toBeNull();
    expect(dots(screen)).toEqual([]);
    expect(sourceName(screen)).toBeNull();
  });

  it("S3 The add carries the cover's source", async () => {
    // Given
    const add = librisAdds(on(lea.defaultBookshelf));
    const screen = open("/isbn", {
      isbn: theSourcesOffer(onePiece1, [inventaire, openLibrary, bnf]),
      add,
    });
    await ask(screen, "9782723488525");
    await screen.findByRole("button", { name: "Ajouter à Bibliothèque de Léa" });
    await fails(coverImage(screen));
    await loads(coverImage(screen));

    // When
    await fireEvent.click(addButton(screen));

    // Then
    await screen.findByText("Dans Bibliothèque de Léa");
    expect(add.asked.map((call) => call.coverSource)).toEqual(["Open Library"]);
    expect(coverImage(screen).getAttribute("src")).toBe(openLibrary.url);
    expect(sourceName(screen)).toBe("Open Library");
  });

  it("S3 The add carries the cover's source, the stand-in", async () => {
    // Given
    const add = librisAdds(on(lea.defaultBookshelf));
    const screen = open("/isbn", {
      isbn: theSourcesOffer(onePiece1, [inventaire]),
      add,
    });
    await ask(screen, "9782723488525");
    await screen.findByRole("button", { name: "Ajouter à Bibliothèque de Léa" });
    await fails(coverImage(screen));

    // When
    await fireEvent.click(addButton(screen));

    // Then
    await screen.findByText("Dans Bibliothèque de Léa");
    expect(add.asked.map((call) => call.coverSource)).toEqual([null]);
  });

  it("S10 A held edition offers its own cover", async () => {
    // Given
    const screen = open("/isbn", {
      isbn: librisHolds(onePiece1, [on(lea.defaultBookshelf)], [libris]),
    });

    // When
    await ask(screen, "9782723488525");
    await screen.findByText("Romance dawn");
    await loads(coverImage(screen));

    // Then
    expect(coverImage(screen).getAttribute("src")).toBe(libris.url);
    expect(dots(screen)).toEqual([]);
    expect(sourceName(screen)).toBeNull();
    expect(screen.queryByText("Libris")).toBeNull();
  });

  it("S10 A held edition offers its own cover, not yet stored", async () => {
    // Given
    const screen = open("/isbn", {
      isbn: librisHolds(onePiece1, [on(lea.defaultBookshelf)], []),
    });

    // When
    await ask(screen, "9782723488525");

    // Then
    await screen.findByText("Romance dawn");
    expect(screen.queryByRole("img", { name: "Couverture de Romance dawn" }))
      .toBeNull();
    expect(dots(screen)).toEqual([]);
  });

  it("S11 The catalogue shows the covers", async () => {
    // Given
    const withCover: Edition = { ...asterixLeGaulois, coverUrl: libris.url };
    const withoutCover: Edition = {
      ...asterixLeGaulois,
      id: "7a2e3d4c-5b6a-4f70-9c81-2d3e4f5a6b72",
      title: "La serpe d'or",
      series: { name: "Astérix", volumeNumber: 2 },
      coverUrl: null,
    };

    // When
    const screen = open("/catalogue", {
      isbn: theSourcesOffer(onePiece1, []),
      catalogue: librisLists(withCover, withoutCover),
    });

    // Then
    await screen.findByText("La serpe d'or");
    const [first, second] = screen.getAllByRole("listitem");
    expect(
      within(first)
        .getByRole("img", { name: "Couverture de Astérix le Gaulois" })
        .getAttribute("src"),
    ).toBe(libris.url);
    expect(within(second).queryByRole("img")).toBeNull();
  });

  function theSourcesOffer(
    edition: EditionPreview,
    covers: CoverCandidate[],
  ): IsbnApi {
    return new FakeIsbnApi({
      outcome: "found",
      id: null,
      edition,
      copies: [],
      covers,
      readings: { mine: null, others: [] },
      tags: [],
    });
  }

  function librisHolds(
    edition: EditionPreview,
    copies: Copy[],
    covers: CoverCandidate[],
  ): IsbnApi {
    return new FakeIsbnApi({
      outcome: "found",
      id: "3c4d5e6f-7a8b-4c9d-8e0f-1a2b3c4d5e6f",
      edition,
      copies,
      covers,
      readings: { mine: null, others: [] },
      tags: [],
    });
  }

  function librisAdds(copy: Copy): FakeBookshelfApi {
    return new FakeBookshelfApi({
      outcome: "added",
      copy,
      editionId: "0199c0de-2000-7000-8000-0000000000b1",
      readings: { mine: null, others: [] },
      tags: [],
    });
  }

  function librisLists(...editions: Edition[]): CatalogueApi {
    return new FakeCatalogueApi([{ editions, next: null }]);
  }

  function on(bookshelf: typeof bibliothequeDeLea): Copy {
    return {
      id: crypto.randomUUID(),
      bookshelf: { ...bookshelf, role: "OWNER" },
    };
  }

  function open(
    path: string,
    world: { isbn: IsbnApi; add?: BookshelfApi; catalogue?: CatalogueApi },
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
        isbnApi: world.isbn,
        bookshelfApi:
          world.add ??
          new FakeBookshelfApi(new Error("no add in this scenario")),
        barcodeScanner: new FakeBarcodeScanner(false),
        appUpdate: new FakeAppUpdate(),
        catalogueApi: world.catalogue ?? new FakeCatalogueApi([]),
        bookshelvesApi: new FakeBookshelvesApi({ readerBookshelves: [] }),
        readersApi: new FakeReadersApi([]),
        seriesApi: new FakeSeriesApi([]),
        copiesApi: new FakeCopiesApi(new Error("no removal in this scenario")),
        beeper: new FakeBeeper(),
        beepSetting: new FakeBeepSetting(),
        authorsApi: new FakeAuthorsApi([]),
        editionsApi: new FakeEditionsApi(new Error("no save in this scenario")),
        searchApi: new FakeSearchApi(),
        readingsApi: new FakeReadingsApi(),
        tagsApi: new FakeTagsApi(),
      },
      "sha-abc1234",
    );
    app.mount(host);
    return within(host);
  }

  async function ask(screen: Screen, text: string) {
    await fireEvent.input(
      screen.getByRole<HTMLInputElement>("textbox", { name: "ISBN" }),
      { target: { value: text } },
    );
    await fireEvent.click(screen.getByRole("button", { name: "Chercher" }));
  }

  function addButton(screen: Screen) {
    return screen.getByRole("button", { name: "Ajouter à Bibliothèque de Léa" });
  }

  function coverImage(screen: Screen) {
    return screen.getByRole("img", { name: "Couverture de Romance dawn" });
  }

  async function loads(image: Element) {
    await fireEvent.load(image);
  }

  async function fails(image: Element) {
    await fireEvent.error(image);
  }

  function dots(screen: Screen) {
    return screen.queryAllByRole("button", { name: /^Couverture / });
  }

  function isFilled(dot: Element) {
    return dot.getAttribute("aria-pressed") === "true";
  }

  function sourceName(screen: Screen) {
    return (
      screen.queryByText(/^(inventaire\.io|Open Library|BnF)$/)?.textContent ??
      null
    );
  }
});
