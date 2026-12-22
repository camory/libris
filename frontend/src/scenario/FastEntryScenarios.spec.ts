import {
  fireEvent,
  queries,
  within,
  type BoundFunctions,
} from "@testing-library/dom";
import { afterEach, describe, expect, inject, it, vi } from "vitest";
import type { App } from "vue";
import type { BarcodeScanner } from "../application/BarcodeScanner";
import type { IsbnApi } from "../application/IsbnApi";
import { bootstrap } from "../bootstrap";
import { createLibrisApp } from "../createLibrisApp";
import type { EditionPreview } from "../domain/EditionPreview";
import { onePiece1 } from "../fixture/EditionPreviews";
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
import { CameraBarcodeScanner } from "../infra/camera/CameraBarcodeScanner";

type Screen = BoundFunctions<typeof queries>;

describe("Fast entry", () => {
  const host = document.createElement("div");
  let app: App;

  afterEach(() => {
    app.unmount();
    window.history.replaceState(null, "", "/");
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
    Reflect.deleteProperty(navigator, "mediaDevices");
  });

  it("the application runs over the mock", async () => {
    // When
    const screen = openOverTheMock("/");

    // Then
    expect(await screen.findByText(/^Bonjour /)).toBeDefined();
    expect(screen.getByText("sha-abc1234")).toBeDefined();
  });

  it("S1 Typed ISBN, found, with hyphens", async () => {
    // Given
    const screen = open("/isbn", { isbn: theHouseHolds(onePiece1) });

    // When
    await ask(screen, "978-2-7234-8852-5");

    // Then
    await showsTheOnePieceCard(screen);
  });

  it("S1 Typed ISBN, found, the old ten", async () => {
    // Given
    const screen = open("/isbn", { isbn: theHouseHolds(onePiece1) });

    // When
    await ask(screen, "2723488527");

    // Then
    await showsTheOnePieceCard(screen);
  });

  it("S1 Typed ISBN, found, the camera open", async () => {
    // Given
    const screen = open("/isbn", {
      isbn: theHouseHolds(onePiece1),
      scanner: new FakeBarcodeScanner(true, new Promise(() => {})),
    });
    await screen.findByRole("button", { name: "Fermer la caméra" });

    // When
    await ask(screen, "9782723488525");

    // Then
    await showsTheOnePieceCard(screen);
    expect(
      screen.getByRole("button", { name: "Scanner le code-barres" }),
    ).toBeDefined();
  });

  it("S2 Scanned barcode", async () => {
    // Given
    cameraAllowed();
    cameraSees("9782723488525");

    // When
    const screen = open("/isbn", {
      isbn: theHouseHolds(onePiece1),
      scanner: new CameraBarcodeScanner(),
    });

    // Then
    await showsTheOnePieceCard(screen);
  });

  it("S3 Not an ISBN, wrong length", async () => {
    // Given
    const screen = open("/isbn", { isbn: theHouseHolds(onePiece1) });

    // When
    await ask(screen, "978272348852");

    // Then
    await screen.findByText("ISBN invalide");
    expect(field(screen).value).toBe("978272348852");
    expect(card()).not.toContain("Romance dawn");
  });

  it("S3 Not an ISBN, wrong check digit", async () => {
    // Given
    const screen = open("/isbn", { isbn: theHouseHolds(onePiece1) });

    // When
    await ask(screen, "9782723488526");

    // Then
    await screen.findByText("ISBN invalide");
    expect(field(screen).value).toBe("9782723488526");
    expect(card()).not.toContain("Romance dawn");
  });

  it("S7 Every source down", async () => {
    // Given
    const screen = open("/isbn", { isbn: theSourcesAreDown() });

    // When
    await ask(screen, "9791000000008");

    // Then
    await screen.findByText(
      "Erreur lors de la recherche, veuillez réessayer plus tard.",
    );
  });

  function cameraAllowed() {
    const stream = { getTracks: () => [{ stop: () => {} }] };
    Object.defineProperty(navigator, "mediaDevices", {
      configurable: true,
      value: { getUserMedia: () => Promise.resolve(stream) },
    });
    vi.spyOn(HTMLMediaElement.prototype, "play").mockResolvedValue();
  }

  function cameraSees(ean13: string) {
    vi.stubGlobal(
      "BarcodeDetector",
      class {
        static getSupportedFormats() {
          return Promise.resolve(["ean_13"]);
        }
        detect() {
          return Promise.resolve([{ rawValue: ean13, format: "ean_13" }]);
        }
      },
    );
  }

  function theHouseHolds(edition: EditionPreview): IsbnApi {
    return new FakeIsbnApi({
      outcome: "found",
      id: "8b3f4e5d-6c7a-4b8c-9d0e-1f2a3b4c5d6e",
      edition,
      copies: [],
      covers: [
        {
          source: "Open Library",
          url: "https://covers.openlibrary.org/b/isbn/9782723488525-L.jpg",
        },
      ],
      readings: { mine: null, household: [] },
      tags: [],
    });
  }

  function theSourcesAreDown(): IsbnApi {
    return new FakeIsbnApi({
      outcome: "problem",
      type: "/problems/sources-unavailable",
    });
  }

  function open(
    path: string,
    world: { isbn: IsbnApi; scanner?: BarcodeScanner },
  ) {
    window.history.replaceState(null, "", path);
    app = createLibrisApp(
      {
        meApi: new FakeMeApi(lea),
        isbnApi: world.isbn,
        bookshelfApi: new FakeBookshelfApi(
          new Error("no add in this scenario"),
        ),
        barcodeScanner: world.scanner ?? new FakeBarcodeScanner(false),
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
      },
      "sha-abc1234",
    );
    app.mount(host);
    return within(host);
  }

  function openOverTheMock(path: string) {
    window.history.replaceState(null, "", path);
    app = bootstrap(inject("mockBaseUrl"), "sha-abc1234");
    app.mount(host);
    return within(host);
  }

  function card() {
    return host.textContent ?? "";
  }

  async function ask(screen: Screen, text: string) {
    await fireEvent.input(field(screen), { target: { value: text } });
    await fireEvent.click(screen.getByRole("button", { name: "Chercher" }));
  }

  function field(screen: Screen) {
    return screen.getByRole<HTMLInputElement>("textbox", { name: "ISBN" });
  }

  async function showsTheOnePieceCard(screen: Screen) {
    await screen.findByText("Romance dawn");
    expect(card()).toContain("à l'aube d'une grande aventure");
    expect(card()).toContain("Eiichirō Oda");
    expect(card()).toMatch(/One piece\D{0,12}1\b/);
    expect(card()).toContain("Shonen manga");
    expect(card()).toContain("Glénat");
    expect(card()).toContain("2013");
    expect(card()).toContain("français");
    expect(card()).toContain("203");
    expect(card()).toContain("9782723488525");
    const covers = screen
      .getAllByRole("img")
      .map((image) => image.getAttribute("src"));
    expect(covers).toContain(
      "https://covers.openlibrary.org/b/isbn/9782723488525-L.jpg",
    );
  }
});
