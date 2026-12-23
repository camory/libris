import { queries, within, type BoundFunctions } from "@testing-library/dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { App } from "vue";
import type { CatalogueApi } from "../application/CatalogueApi";
import type { SeriesApi } from "../application/SeriesApi";
import { createLibrisApp } from "../createLibrisApp";
import type { Bookshelf } from "../domain/Bookshelf";
import type { Edition } from "../domain/Edition";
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

const salon: Bookshelf = {
  id: "1c2f3e4d-5a6b-4c7d-9e8f-0a1b2c3d4e5f",
  name: "Salon",
};

describe("Row title", () => {
  const host = document.createElement("div");
  let app: App;

  afterEach(() => {
    app.unmount();
    window.history.replaceState(null, "", "/");
    vi.unstubAllGlobals();
  });

  it.skip("S1 A row titled as its series says the subtitle, a row of the catalogue", async () => {
    // Given
    const catalogue = theCatalogueHolds(onePiece1);

    // When
    const screen = open("/catalogue", { catalogueApi: catalogue });

    // Then
    await screen.findByText("Eiichirō Oda");
    expect(rows(screen)).toEqual([
      "One Piece · tome 1 À l'aube d'une grande aventure Eiichirō Oda Salon",
    ]);
  });

  it.skip("S1 A row titled as its series says the subtitle, a title and a series' name that differ by case and accents", async () => {
    // Given
    const catalogue = theCatalogueHolds(
      edition({
        kind: "MANGA",
        title: "Detective conan",
        subtitle: "Le lycéen détective",
        contributions: [{ name: "Gōshō Aoyama", role: "WRITER" }],
        series: { name: "Détective Conan", volumeNumber: 1 },
      }),
    );

    // When
    const screen = open("/catalogue", { catalogueApi: catalogue });

    // Then
    await screen.findByText("Gōshō Aoyama");
    expect(rows(screen)).toEqual([
      "Détective Conan · tome 1 Le lycéen détective Gōshō Aoyama Salon",
    ]);
  });

  it.skip("S1 A row titled as its series says the subtitle, a row of the series' page", async () => {
    // Given
    const series = theSeriesHolds("One Piece", onePiece1);

    // When
    const screen = open(`/catalogue/series/${onePiece.id}`, {
      seriesApi: series,
    });

    // Then
    await screen.findByText("Salon");
    expect(rows(screen)).toEqual([
      "Tome 1 À l'aube d'une grande aventure Eiichirō Oda Salon",
    ]);
  });

  it.skip("S2 A row titled as its series with no subtitle keeps its title", async () => {
    // Given
    const catalogue = theCatalogueHolds({ ...onePiece1, subtitle: null });

    // When
    const screen = open("/catalogue", { catalogueApi: catalogue });

    // Then
    await screen.findByText("Eiichirō Oda");
    expect(rows(screen)).toEqual([
      "One Piece · tome 1 One Piece Eiichirō Oda Salon",
    ]);
  });

  it.skip("S3 A row with a title of its own keeps it, an edition of a series under another title", async () => {
    // Given
    const catalogue = theCatalogueHolds(
      edition({
        kind: "BD",
        title: "Astérix le Gaulois",
        subtitle: "Une aventure d'Astérix",
        contributions: [{ name: "René Goscinny", role: "WRITER" }],
        series: { name: "Astérix", volumeNumber: 1 },
      }),
    );

    // When
    const screen = open("/catalogue", { catalogueApi: catalogue });

    // Then
    await screen.findByText("René Goscinny");
    expect(rows(screen)).toEqual([
      "Astérix · album 1 Astérix le Gaulois René Goscinny Salon",
    ]);
  });

  it.skip("S3 A row with a title of its own keeps it, a title that holds the series' name and more", async () => {
    // Given
    const catalogue = theCatalogueHolds({
      ...onePiece1,
      title: "One Piece, tome 1",
    });

    // When
    const screen = open("/catalogue", { catalogueApi: catalogue });

    // Then
    await screen.findByText("Eiichirō Oda");
    expect(rows(screen)).toEqual([
      "One Piece · tome 1 One Piece, tome 1 Eiichirō Oda Salon",
    ]);
  });

  it.skip("S3 A row with a title of its own keeps it, an edition with no series", async () => {
    // Given
    const catalogue = theCatalogueHolds(
      edition({
        kind: "BOOK",
        title: "Le Petit Prince",
        subtitle: "Avec les aquarelles de l'auteur",
        contributions: [{ name: "Antoine de Saint-Exupéry", role: "WRITER" }],
        series: null,
      }),
    );

    // When
    const screen = open("/catalogue", { catalogueApi: catalogue });

    // Then
    await screen.findByText("Antoine de Saint-Exupéry");
    expect(rows(screen)).toEqual([
      "Le Petit Prince Antoine de Saint-Exupéry Salon",
    ]);
  });

  const onePiece = { id: "5a6b7c8d-9e0f-4a1b-8c2d-3e4f5a6b7c8d" };

  const onePiece1: Edition = edition({
    kind: "MANGA",
    title: "One Piece",
    subtitle: "À l'aube d'une grande aventure",
    contributions: [{ name: "Eiichirō Oda", role: "WRITER" }],
    series: { name: "One Piece", volumeNumber: 1 },
  });

  function edition(
    fields: Pick<
      Edition,
      "kind" | "title" | "subtitle" | "contributions" | "series"
    >,
  ): Edition {
    return {
      id: crypto.randomUUID(),
      isbn13: null,
      collection: null,
      publisher: null,
      publicationYear: null,
      language: null,
      pageCount: null,
      summary: null,
      coverUrl: null,
      copies: [
        { id: crypto.randomUUID(), bookshelf: { ...salon, role: "OWNER" } },
      ],
      ...fields,
    };
  }

  function theCatalogueHolds(...editions: Edition[]): CatalogueApi {
    return new FakeCatalogueApi([{ editions, next: null }]);
  }

  function theSeriesHolds(name: string, ...editions: Edition[]): SeriesApi {
    const series = {
      ...onePiece,
      name,
      editionCount: editions.length,
      coverUrl: null,
      kind: "MANGA" as const,
      editions,
    };
    return new FakeSeriesApi([series], { outcome: "found", series });
  }

  function open(
    path: string,
    libris: { catalogueApi?: CatalogueApi; seriesApi?: SeriesApi },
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
        isbnApi: new FakeIsbnApi({
          outcome: "problem",
          type: "/problems/not-found",
        }),
        bookshelfApi: new FakeBookshelfApi(
          new Error("no add in this scenario"),
        ),
        barcodeScanner: new FakeBarcodeScanner(false),
        appUpdate: new FakeAppUpdate(),
        catalogueApi: new FakeCatalogueApi([]),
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
        ...libris,
      },
      "sha-abc1234",
    );
    app.mount(host);
    return within(host);
  }

  function rows(screen: Screen) {
    return screen
      .queryAllByRole("listitem")
      .map((row) => row.textContent?.replace(/\s+/g, " ").trim() ?? "");
  }
});
