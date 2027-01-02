import {
  fireEvent,
  queries,
  waitFor,
  within,
  type BoundFunctions,
} from "@testing-library/dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { App } from "vue";
import type { IsbnApi } from "../application/IsbnApi";
import type { SeriesApi } from "../application/SeriesApi";
import { createLibrisApp } from "../createLibrisApp";
import type { Edition } from "../domain/Edition";
import type { Kind } from "../domain/EditionPreview";
import type {
  Series,
  SeriesNameKinds,
  SeriesWithEditions,
} from "../domain/Series";
import { onePiece1 } from "../fixture/EditionPreviews";
import { bibliothequeDeLea } from "../fixture/Editions";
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

const coverOfTheLivres =
  "/api/v1/covers/bca2696091a9d263f2fc7dd08a8819fb719f07c1db310800be1aa5f1d9bcf293";
const coverOfTheManga =
  "/api/v1/covers/51aa137dfc73ec01925c94b5951649898ac8e50e911a392afb7af90baae87535";

const lesCarnetsEnLivres: SeriesWithEditions = {
  id: "5e6f7a8b-9c0d-4e1f-8a2b-4c5d6e7f8091",
  name: "Les Carnets de l'apothicaire",
  editionCount: 2,
  coverUrl: coverOfTheLivres,
  kind: "BOOK",
  sharesName: true,
  editions: [
    tome("BOOK", 1, "Le Palais intérieur"),
    tome("BOOK", 2, "Le Palais extérieur"),
  ],
};

const lesCarnetsEnManga: SeriesWithEditions = {
  id: "6f7a8b9c-0d1e-4f2a-9b3c-5d6e7f8091a2",
  name: "Les Carnets de l'apothicaire",
  editionCount: 3,
  coverUrl: coverOfTheManga,
  kind: "MANGA",
  sharesName: true,
  editions: [
    tome("MANGA", 1, "La Goûteuse"),
    tome("MANGA", 3, "Le Miel"),
    tome("MANGA", 4, "La Fleur de lune"),
  ],
};

const asterix: SeriesWithEditions = {
  id: "4d5e6f7a-8b9c-4d0e-9f1a-3b4c5d6e7f80",
  name: "Astérix",
  editionCount: 1,
  coverUrl: null,
  kind: "BD",
  sharesName: false,
  editions: [
    {
      ...tome("BD", 1, "Astérix le Gaulois"),
      series: { name: "Astérix", volumeNumber: 1 },
    },
  ],
};

function tome(kind: Kind, volumeNumber: number, title: string): Edition {
  return {
    id: crypto.randomUUID(),
    isbn13: null,
    kind,
    title,
    subtitle: null,
    contributions: [],
    series: { name: "Les Carnets de l'apothicaire", volumeNumber },
    collection: null,
    publisher: null,
    publicationYear: null,
    language: null,
    pageCount: null,
    summary: null,
    coverUrl: null,
    copies: [
      {
        id: crypto.randomUUID(),
        bookshelf: { ...bibliothequeDeLea, role: "OWNER" },
      },
    ],
  };
}

describe("Series by kind", () => {
  const host = document.createElement("div");
  let app: App;

  beforeEach(() => {
    document.body.append(host);
    Object.defineProperty(Element.prototype, "scrollIntoView", {
      configurable: true,
      value: () => {},
    });
  });

  afterEach(() => {
    app.unmount();
    host.remove();
    Reflect.deleteProperty(Element.prototype, "scrollIntoView");
    window.history.replaceState(null, "", "/");
    vi.unstubAllGlobals();
  });

  it.skip("S4 A name under several kinds is listed once per kind", async () => {
    // Given
    const libris = librisAnswers([lesCarnetsEnManga, lesCarnetsEnLivres]);

    // When
    const screen = open("/catalogue/series", { series: libris });

    // Then
    await waitFor(() => expect(rows(screen)).toHaveLength(2));
    expect(rows(screen)[0]).toContain("2 tomes");
    expect(rows(screen)[1]).toContain("3 tomes");
    expect(
      screen
        .getAllByRole("img", {
          name: "Couverture de Les Carnets de l'apothicaire",
        })
        .map((cover) => cover.getAttribute("src")),
    ).toEqual([coverOfTheLivres, coverOfTheManga]);
  });

  it.skip("S6 The kind is written under a shared name, the list", async () => {
    // Given
    const libris = librisAnswers([
      lesCarnetsEnManga,
      asterix,
      lesCarnetsEnLivres,
    ]);

    // When
    const screen = open("/catalogue/series", { series: libris });

    // Then
    await screen.findByText("Astérix");
    expect(rows(screen)).toEqual([
      "Astérix 1 album",
      "Les Carnets de l'apothicaire Livre · 2 tomes",
      "Les Carnets de l'apothicaire Manga · 3 tomes",
    ]);
  });

  it.skip("S6 The kind is written under a shared name, the page", async () => {
    // Given
    const libris = librisAnswers([lesCarnetsEnManga], lesCarnetsEnManga);

    // When
    const screen = open(`/catalogue/series/${lesCarnetsEnManga.id}`, {
      series: libris,
    });

    // Then
    await screen.findByRole("heading", {
      name: "Les Carnets de l'apothicaire",
    });
    expect(
      screen.getByText("Manga · 3 tomes dans vos bibliothèques."),
    ).toBeDefined();
  });

  it.skip("S6 The kind is written under a shared name, the page of a name alone", async () => {
    // Given
    const libris = librisAnswers([asterix], asterix);

    // When
    const screen = open(`/catalogue/series/${asterix.id}`, { series: libris });

    // Then
    await screen.findByRole("heading", { name: "Astérix" });
    expect(screen.getByText("1 album dans vos bibliothèques.")).toBeDefined();
  });

  it.skip.each([
    {
      case: "the manga",
      series: lesCarnetsEnManga,
      then: {
        rows: [
          "Tome 1 La Goûteuse Bibliothèque de Léa",
          "Tome 2 Manquant",
          "Tome 3 Le Miel Bibliothèque de Léa",
          "Tome 4 La Fleur de lune Bibliothèque de Léa",
        ],
        ownedAndMissing: ["Tomes possédés 1, 3, 4", "Tomes manquants 2"],
      },
    },
    {
      case: "the livres",
      series: lesCarnetsEnLivres,
      then: {
        rows: [
          "Tome 1 Le Palais intérieur Bibliothèque de Léa",
          "Tome 2 Le Palais extérieur Bibliothèque de Léa",
        ],
        ownedAndMissing: ["Tomes possédés 1, 2"],
      },
    },
  ])(
    "S8 The page of a series shows the editions of its kind, $case",
    async ({ series, then }) => {
      // Given
      const libris = librisAnswers(
        [lesCarnetsEnLivres, lesCarnetsEnManga],
        series,
      );

      // When
      const screen = open(`/catalogue/series/${series.id}`, { series: libris });

      // Then
      await screen.findByRole("heading", {
        name: "Les Carnets de l'apothicaire",
      });
      expect(rowsOfTheListHolding(screen, series.editions[0].title)).toEqual(
        then.rows,
      );
      expect(ownedAndMissing()).toEqual(then.ownedAndMissing);
    },
  );

  it.skip("S9 The series field follows the kind of the form, the kind of the form", async () => {
    // Given
    const screen = await formOfOnePiece1(
      librisKnows({ name: "One piece", kinds: ["MANGA"] }),
    );

    // When
    await fill(screen, "Série", "One piece");

    // Then
    await screen.findByText("Existante");
    expect(suggestions(screen)).toEqual(["One piece"]);
  });

  it.skip("S9 The series field follows the kind of the form, the kind changed", async () => {
    // Given
    const screen = await formOfOnePiece1(
      librisKnows({ name: "One piece", kinds: ["MANGA"] }),
    );
    await fill(screen, "Série", "One piece");
    await screen.findByText("Existante");

    // When
    await fireEvent.click(kind(screen, "Livre"));

    // Then
    await screen.findByText("Nouvelle");
    expect(screen.queryByText("Existante")).toBeNull();
  });

  it.skip("S9 The series field follows the kind of the form, a name held under another kind", async () => {
    // Given
    const screen = await formOfOnePiece1(
      librisKnows({ name: "One piece", kinds: ["MANGA"] }),
    );
    await fireEvent.click(kind(screen, "Livre"));

    // When
    await fill(screen, "Série", "One piece");

    // Then
    await screen.findByText("Nouvelle");
    expect(suggestions(screen)).toEqual(["One piece"]);
  });

  it.skip("S9 The series field follows the kind of the form, a name under two kinds", async () => {
    // Given
    const screen = await formOfOnePiece1(
      librisKnows({ name: "One piece", kinds: ["MANGA", "BOOK"] }),
    );

    // When
    await fill(screen, "Série", "one pi");

    // Then
    await waitFor(() => expect(suggestions(screen)).toEqual(["One piece"]));
  });

  function librisAnswers(
    series: Series[],
    found?: SeriesWithEditions,
  ): SeriesApi {
    return new FakeSeriesApi(
      series,
      found === undefined ? undefined : { outcome: "found", series: found },
    );
  }

  function librisKnows(...names: SeriesNameKinds[]): SeriesApi {
    return new FakeSeriesApi(
      [],
      undefined,
      names.map((one) => one.name),
      names,
    );
  }

  function aSourceKnowsOnePiece1(): IsbnApi {
    return new FakeIsbnApi({
      outcome: "found",
      id: null,
      edition: onePiece1,
      copies: [],
      covers: [],
      readings: { mine: null, others: [] },
      tags: [],
    });
  }

  async function formOfOnePiece1(names: SeriesApi) {
    const screen = open("/isbn", {
      series: names,
      isbn: aSourceKnowsOnePiece1(),
    });
    await fireEvent.input(
      screen.getByRole<HTMLInputElement>("textbox", { name: "ISBN" }),
      { target: { value: "9782723488525" } },
    );
    await fireEvent.click(screen.getByRole("button", { name: "Chercher" }));
    await fireEvent.click(
      await screen.findByRole("button", { name: "Modifier" }),
    );
    await screen.findByLabelText("Titre");
    return screen;
  }

  function open(path: string, world: { series: SeriesApi; isbn?: IsbnApi }) {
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
        isbnApi:
          world.isbn ??
          new FakeIsbnApi({ outcome: "problem", type: "/problems/not-found" }),
        bookshelfApi: new FakeBookshelfApi(
          new Error("no add in this scenario"),
        ),
        barcodeScanner: new FakeBarcodeScanner(false),
        appUpdate: new FakeAppUpdate(),
        catalogueApi: new FakeCatalogueApi([]),
        bookshelvesApi: new FakeBookshelvesApi({ readerBookshelves: [] }),
        readersApi: new FakeReadersApi([]),
        seriesApi: world.series,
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

  async function fill(screen: Screen, label: string, text: string) {
    const target = screen.getByLabelText<HTMLInputElement>(label);
    target.focus();
    await fireEvent.input(target, { target: { value: text } });
  }

  function kind(screen: Screen, name: string) {
    return screen.getByRole<HTMLInputElement>("radio", { name });
  }

  function suggestions(screen: Screen) {
    return screen
      .queryAllByRole("button")
      .map((button) => button.textContent?.trim() ?? "")
      .filter((name) => name === "One piece");
  }

  function rows(screen: Screen) {
    return screen.queryAllByRole("listitem").map(words);
  }

  function rowsOfTheListHolding(screen: Screen, text: string) {
    const list = screen
      .getAllByRole("list")
      .find((each) => within(each).queryByText(text) !== null);
    return list === undefined
      ? []
      : within(list).queryAllByRole("listitem").map(words);
  }

  function ownedAndMissing() {
    return (
      words(host).match(
        /(Tomes|Albums) (possédés|manquants) \d([\d, à]*\d)?/g,
      ) ?? []
    );
  }

  function words(element: HTMLElement) {
    const texts = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
    const found: string[] = [];
    while (texts.nextNode()) {
      const text = texts.currentNode.textContent?.trim();
      if (text) found.push(text);
    }
    return found.join(" ");
  }
});
