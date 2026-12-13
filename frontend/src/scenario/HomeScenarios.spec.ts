import {
  fireEvent,
  queries,
  waitFor,
  within,
  type BoundFunctions,
} from "@testing-library/dom";
import { afterEach, describe, expect, it } from "vitest";
import type { App } from "vue";
import { createLibrisApp } from "../createLibrisApp";
import type { Book } from "../domain/Book";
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

type Screen = BoundFunctions<typeof queries>;

const auxPrisesAvecBaggy: Book = {
  ...romanceDawn,
  id: "8c3f4e5d-6b7c-4a81-9d92-3e4f5a6b7c8d",
  title: "Aux prises avec Baggy",
  series: { name: "One piece", volumeNumber: 2 },
};

const laSerpeDOr: Book = {
  ...asterixLeGaulois,
  id: "7b2e3d4c-5a6b-4f70-8c81-2d3e4f5a6b7c",
  title: "La serpe d'or",
  series: { name: "Astérix", volumeNumber: 2 },
};

const volDeNuit: Book = {
  ...lePetitPrince,
  id: "9d4a5f6e-7c8d-4b92-8ea3-4f5a6b7c8d9e",
  title: "Vol de nuit",
};

const colorWalk: Book = {
  ...romanceDawn,
  id: "ae5b6a7f-8d9e-4ca3-9fb4-5a6b7c8d9eaf",
  title: "Color walk",
  series: { name: "One piece", volumeNumber: null },
};

const ouvrages = [
  asterixLeGaulois,
  laSerpeDOr,
  asterixEtSesAmis,
  lePetitPrince,
  volDeNuit,
  romanceDawn,
  auxPrisesAvecBaggy,
  colorWalk,
];

const unavailable = "Erreur lors du chargement, veuillez réessayer plus tard.";

describe("Home", () => {
  const host = document.createElement("div");
  let app: App;

  afterEach(() => {
    app.unmount();
    window.history.replaceState(null, "", "/");
  });

  it.skip("S1 The latest ouvrages of the house", async () => {
    // Given
    const latest = [lePetitPrince, romanceDawn, asterixLeGaulois];

    // When
    const screen = open({ latest });

    // Then
    await waitFor(() =>
      expect(strip(screen, "Derniers ajouts")).toEqual([
        "Le Petit Prince",
        "One piece 1",
        "Astérix le Gaulois",
      ]),
    );
  });

  it.skip("S7 The strips of the home page", async () => {
    // Given
    const readings = new FakeReadingsApi(ouvrages)
      .readerHasSet({ state: "TO_READ", rating: null }, asterixLeGaulois)
      .readerHasSet({ state: "TO_READ", rating: null }, laSerpeDOr)
      .readerHasSet({ state: "TO_READ", rating: null }, asterixEtSesAmis)
      .readerHasSet({ state: "TO_READ", rating: null }, lePetitPrince)
      .readerHasSet({ state: "TO_READ", rating: null }, volDeNuit)
      .readerHasSet({ state: "READING", rating: null }, romanceDawn)
      .readerHasSet({ state: "READING", rating: null }, auxPrisesAvecBaggy);

    // When
    const screen = open({ readings, latest: [volDeNuit, romanceDawn] });

    // Then
    await waitFor(() =>
      expect(strip(screen, "À lire")).toEqual([
        "Vol de nuit",
        "Le Petit Prince",
        "Astérix et ses amis",
        "La serpe d'or",
        "Astérix le Gaulois",
      ]),
    );
    expect(strip(screen, "En cours")).toEqual(["One piece 2", "One piece 1"]);
    await waitFor(() =>
      expect(strip(screen, "Derniers ajouts")).toEqual([
        "Vol de nuit",
        "One piece 1",
      ]),
    );
    expect(
      inOrder(
        screen.getByText("En cours"),
        screen.getByText("À lire"),
        screen.getByText("Derniers ajouts"),
        await screen.findByText("Mes bibliothèques"),
      ),
    ).toBe(true);
    expect(screen.queryByRole("button", { name: "Voir tout" })).toBeNull();
  });

  it.skip("S8 Under a cover, a manga of a series", async () => {
    // Given
    const readings = new FakeReadingsApi(ouvrages).readerHasSet(
      { state: "READING", rating: null },
      romanceDawn,
    );

    // When
    const screen = open({ readings, latest: [auxPrisesAvecBaggy] });

    // Then
    await waitFor(() =>
      expect(strip(screen, "Derniers ajouts")).toEqual(["One piece 2"]),
    );
    await waitFor(() =>
      expect(strip(screen, "En cours")).toEqual(["One piece 1"]),
    );
  });

  it.skip("S8 Under a cover, a BD of a series", async () => {
    // Given
    const readings = new FakeReadingsApi(ouvrages).readerHasSet(
      { state: "TO_READ", rating: null },
      laSerpeDOr,
    );

    // When
    const screen = open({ readings, latest: [asterixLeGaulois] });

    // Then
    await waitFor(() =>
      expect(strip(screen, "Derniers ajouts")).toEqual(["Astérix le Gaulois"]),
    );
    await waitFor(() =>
      expect(strip(screen, "À lire")).toEqual(["La serpe d'or"]),
    );
  });

  it.skip("S8 Under a cover, an ouvrage with no series", async () => {
    // Given
    const readings = new FakeReadingsApi(ouvrages).readerHasSet(
      { state: "READING", rating: null },
      volDeNuit,
    );

    // When
    const screen = open({ readings, latest: [lePetitPrince] });

    // Then
    await waitFor(() =>
      expect(strip(screen, "Derniers ajouts")).toEqual(["Le Petit Prince"]),
    );
    await waitFor(() =>
      expect(strip(screen, "En cours")).toEqual(["Vol de nuit"]),
    );
  });

  it("S8 Under a cover, a manga of a series with no volume number", async () => {
    // When
    const screen = open({ latest: [colorWalk] });

    // Then
    await waitFor(() =>
      expect(strip(screen, "Derniers ajouts")).toEqual(["Color walk"]),
    );
  });

  it("S8 Under a cover, an item opening the ouvrage's page", async () => {
    // Given
    const screen = open({ latest: [lePetitPrince, romanceDawn] });
    const latest = await screen.findByRole("list", { name: "Derniers ajouts" });

    // When
    await fireEvent.click(
      within(latest).getByRole("link", { name: "One piece 1" }),
    );

    // Then
    await screen.findByRole("heading", { level: 1, name: "Romance dawn" });
    expect(window.location.pathname).toBe(
      `/catalogue/ouvrages/${romanceDawn.id}`,
    );
  });

  it("S9 No latest ouvrage", async () => {
    // When
    const screen = open({ latest: [] });

    // Then
    await screen.findByText("Bibliothèque de Léa");
    expect(strip(screen, "Derniers ajouts")).toBeNull();
    expect(screen.queryByText("Derniers ajouts")).toBeNull();
    expect(screen.queryByText(unavailable)).toBeNull();
  });

  it.skip("S10 The latest ouvrages unavailable", async () => {
    // Given
    const readings = new FakeReadingsApi(ouvrages)
      .readerHasSet({ state: "TO_READ", rating: null }, lePetitPrince)
      .readerHasSet({ state: "READING", rating: null }, romanceDawn);

    // When
    const screen = open({ readings, latest: "unavailable" });

    // Then
    const message = await screen.findByText(unavailable);
    await waitFor(() =>
      expect(strip(screen, "En cours")).toEqual(["One piece 1"]),
    );
    expect(strip(screen, "À lire")).toEqual(["Le Petit Prince"]);
    expect(strip(screen, "Derniers ajouts")).toBeNull();
    expect(screen.queryByText("Derniers ajouts")).toBeNull();
    expect(
      inOrder(
        screen.getByText("À lire"),
        message,
        await screen.findByText("Mes bibliothèques"),
      ),
    ).toBe(true);
  });

  it.skip("S10 The latest ouvrages unavailable, the readings failing", async () => {
    // Given
    const readings = new FakeReadingsApi(ouvrages)
      .readerHasSet({ state: "READING", rating: null }, romanceDawn)
      .doesNotAnswer();

    // When
    const screen = open({ readings, latest: [lePetitPrince] });

    // Then
    const message = await screen.findByText(unavailable);
    await waitFor(() =>
      expect(strip(screen, "Derniers ajouts")).toEqual(["Le Petit Prince"]),
    );
    expect(strip(screen, "En cours")).toBeNull();
    expect(strip(screen, "À lire")).toBeNull();
    expect(
      inOrder(
        message,
        screen.getByText("Derniers ajouts"),
        await screen.findByText("Mes bibliothèques"),
      ),
    ).toBe(true);
  });

  it.skip("S10 The latest ouvrages unavailable, the readings failing too", async () => {
    // Given
    const readings = new FakeReadingsApi(ouvrages)
      .readerHasSet({ state: "READING", rating: null }, romanceDawn)
      .doesNotAnswer();

    // When
    const screen = open({ readings, latest: "unavailable" });

    // Then
    const message = await screen.findByText(unavailable);
    const bookshelves = await screen.findByText("Mes bibliothèques");
    expect(screen.getAllByText(unavailable)).toHaveLength(1);
    expect(strip(screen, "En cours")).toBeNull();
    expect(strip(screen, "À lire")).toBeNull();
    expect(strip(screen, "Derniers ajouts")).toBeNull();
    expect(screen.queryByText("Derniers ajouts")).toBeNull();
    expect(inOrder(message, bookshelves)).toBe(true);
  });

  function open(world: {
    readings?: FakeReadingsApi;
    latest: Book[] | "unavailable";
  }) {
    const readings = world.readings ?? new FakeReadingsApi(ouvrages);
    const catalogue = new FakeCatalogueApi(
      [{ books: ouvrages, next: null }],
      ouvrages.map((book) => ({ outcome: "found", book })),
      readings,
    );
    if (world.latest === "unavailable") catalogue.latestDoNotAnswer();
    else catalogue.latestAre(world.latest);
    window.history.replaceState(null, "", "/");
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
        catalogueApi: catalogue,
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
        readingsApi: readings,
        tagsApi: new FakeTagsApi(),
      },
      "sha-abc1234",
    );
    app.mount(host);
    return within(host);
  }

  function strip(screen: Screen, label: string) {
    const list = screen.queryByRole("list", { name: label });
    if (list === null) return null;
    return within(list)
      .getAllByRole("link")
      .map((item) => item.textContent.replace(/\s+/g, " ").trim());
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
});
