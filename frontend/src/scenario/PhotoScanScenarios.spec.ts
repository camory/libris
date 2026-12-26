import {
  fireEvent,
  queries,
  within,
  type BoundFunctions,
} from "@testing-library/dom";
import { flushPromises } from "@vue/test-utils";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { App } from "vue";
import type { BarcodeScanner } from "../application/BarcodeScanner";
import type { AddAnswer, BookshelfApi } from "../application/BookshelfApi";
import type { IsbnAnswer } from "../application/IsbnApi";
import type {
  PhotoScanAnswer,
  PhotoScanApi,
  ScannedEdition,
} from "../application/PhotoScanApi";
import { createLibrisApp } from "../createLibrisApp";
import type { CurrentReader } from "../domain/CurrentReader";
import { onePiece1 } from "../fixture/EditionPreviews";
import { romanceDawn } from "../fixture/Editions";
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
import { FakePhoneCamera } from "../fixture/FakePhoneCamera";
import { FakePhotoScanApi } from "../fixture/FakePhotoScanApi";
import { FakeReadersApi } from "../fixture/FakeReadersApi";
import { FakeReadingsApi } from "../fixture/FakeReadingsApi";
import { FakeSearchApi } from "../fixture/FakeSearchApi";
import { FakeSeriesApi } from "../fixture/FakeSeriesApi";
import { FakeTagsApi } from "../fixture/FakeTagsApi";
import { later } from "../fixture/later";
import { lea } from "../fixture/Readers";

type Screen = BoundFunctions<typeof queries>;

const canReadPhotos: CurrentReader = { ...lea, photoScanEnabled: true };

const heldSentence = "Cet ouvrage existe déjà dans Libris.";
const scanFailedSentence =
  "Erreur lors de la lecture, veuillez réessayer plus tard.";
const photosRefusedSentence = "Photos refusées. Reprenez-les et réessayez.";
const nothingReadSentence = "Rien n'a pu être lu sur ces photos.";

const nothingRead: ScannedEdition = {
  isbn13: null,
  kind: null,
  title: null,
  subtitle: null,
  contributions: [],
  series: null,
  collection: null,
  publisher: null,
  publicationYear: null,
  language: null,
  summary: null,
};

const murena14: ScannedEdition = {
  isbn13: "9782505145516",
  kind: "BD",
  title: "À l'ombre de Mithra",
  subtitle: null,
  contributions: [
    { name: "Jean Dufaux", role: "WRITER" },
    { name: "Jérémy", role: "ARTIST" },
  ],
  series: { name: "Murena", volumeNumber: 14 },
  collection: null,
  publisher: null,
  publicationYear: 2026,
  language: "fr",
  summary: null,
};

const leCadeauDeCesar: ScannedEdition = {
  isbn13: null,
  kind: "BD",
  title: "Le Cadeau de César",
  subtitle: null,
  contributions: [
    { name: "René Goscinny", role: "WRITER" },
    { name: "Albert Uderzo", role: "ARTIST" },
  ],
  series: { name: "Astérix", volumeNumber: 21 },
  collection: null,
  publisher: "Dargaud",
  publicationYear: 1974,
  language: "fr",
  summary: null,
};

describe("Photo scan", () => {
  const host = document.createElement("div");
  let app: App;

  beforeEach(() => {
    document.body.append(host);
  });

  afterEach(() => {
    app.unmount();
    host.remove();
    window.history.replaceState(null, "", "/");
  });

  it.skip("S1 The photo square shows when Libris can read photos, a Libris given a key", async () => {
    // Given
    const screen = open({ me: canReadPhotos });

    // Then
    await screen.findByRole("button", { name: "Photographier l'ouvrage" });
  });

  it.skip("S1 The photo square shows when Libris can read photos, a Libris given none", async () => {
    // Given
    const screen = open({
      me: { ...lea, photoScanEnabled: false },
      scanner: new FakeBarcodeScanner(true),
    });

    // Then
    await screen.findByRole("button", { name: "Scanner le code-barres" });
    expect(
      screen.queryByRole("button", { name: "Photographier l'ouvrage" }),
    ).toBeNull();
  });

  it.skip("S2 The photo square opens its block, the camera open", async () => {
    // Given
    const screen = open({ me: canReadPhotos, scanner: aCameraThatStaysOpen() });
    await screen.findByRole("button", { name: "Fermer la caméra" });

    // When
    await fireEvent.click(await photoSquare(screen));

    // Then
    await screen.findByRole("button", { name: "Fermer les photos" });
    expect(blockOpen(screen)).toBe(true);
    expect(cameraOpen(screen)).toBe(false);
  });

  it.skip("S2 The photo square opens its block, a card under the field", async () => {
    // Given
    const screen = open({ me: canReadPhotos, isbn: aSourceKnowsOnePiece1() });
    await ask(screen, "9782723488525");
    await screen.findByText("Romance dawn");

    // When
    await fireEvent.click(await photoSquare(screen));

    // Then
    await screen.findByRole("button", { name: "Lire les photos" });
    expect(screen.queryByText("Romance dawn")).toBeNull();
    await fireEvent.click(
      screen.getByRole("button", { name: "Fermer les photos" }),
    );
    await screen.findByText("Romance dawn");
    expect(blockOpen(screen)).toBe(false);
  });

  it.skip("S2 The photo square opens its block, the block open and the scan square tapped", async () => {
    // Given
    const screen = open({ me: canReadPhotos, scanner: aCameraThatStaysOpen() });
    await fireEvent.click(await photoSquare(screen));
    await screen.findByRole("button", { name: "Lire les photos" });

    // When
    await fireEvent.click(
      screen.getByRole("button", { name: "Scanner le code-barres" }),
    );

    // Then
    await screen.findByRole("button", { name: "Fermer la caméra" });
    expect(blockOpen(screen)).toBe(false);
  });

  it.skip("S2 The photo square opens its block, a search closes the block and looks up", async () => {
    // Given
    const isbn = aSourceKnowsOnePiece1();
    const screen = open({ me: canReadPhotos, isbn });
    await fireEvent.click(await photoSquare(screen));
    await screen.findByRole("button", { name: "Lire les photos" });

    // When
    await ask(screen, "9782723488525");

    // Then
    await screen.findByText("Romance dawn");
    expect(blockOpen(screen)).toBe(false);
    expect(isbn.asked).toEqual(["9782723488525"]);
  });

  it.skip("S2 The photo square opens its block, a barcode read closes the block and looks up", async () => {
    // Given
    const isbn = aSourceKnowsOnePiece1();
    const read = later<string | null>();
    const screen = open({
      me: canReadPhotos,
      isbn,
      scanner: new FakeBarcodeScanner(true, read.answer),
    });
    await fireEvent.click(await photoSquare(screen));
    await screen.findByRole("button", { name: "Lire les photos" });
    await fireEvent.click(
      screen.getByRole("button", { name: "Scanner le code-barres" }),
    );

    // When
    read.arrives("9782723488525");

    // Then
    await screen.findByText("Romance dawn");
    expect(blockOpen(screen)).toBe(false);
    expect(isbn.asked).toEqual(["9782723488525"]);
  });

  it.skip("S3 One to four photos", async () => {
    // Given
    const screen = await theBlockOpen({ me: canReadPhotos });

    // When
    await addAPhoto(screen);

    // Then
    expect(tiles(screen)).toBe(1);
    expect(readButton(screen).disabled).toBe(false);
  });

  it.skip("S3 One to four photos, no photo", async () => {
    // When
    const screen = await theBlockOpen({ me: canReadPhotos });

    // Then
    expect(tiles(screen)).toBe(0);
    expect(readButton(screen).disabled).toBe(true);
  });

  it.skip("S3 One to four photos, a fourth photo", async () => {
    // Given
    const screen = await theBlockOpen({ me: canReadPhotos });
    await addPhotos(screen, 3);

    // When
    await addAPhoto(screen);

    // Then
    expect(tiles(screen)).toBe(4);
    expect(
      screen.queryByRole("button", { name: "Ajouter une photo" }),
    ).toBeNull();
  });

  it.skip("S3 One to four photos, a photo removed by its cross", async () => {
    // Given
    const screen = await theBlockOpen({ me: canReadPhotos });
    await addPhotos(screen, 2);

    // When
    await fireEvent.click(
      screen.getAllByRole("button", { name: "Retirer la photo" })[0],
    );

    // Then
    expect(tiles(screen)).toBe(1);
  });

  it.skip("S3 One to four photos, the block closed by its square then opened again", async () => {
    // Given
    const screen = await theBlockOpen({ me: canReadPhotos });
    await addPhotos(screen, 2);
    await fireEvent.click(
      screen.getByRole("button", { name: "Fermer les photos" }),
    );

    // When
    await fireEvent.click(await photoSquare(screen));

    // Then
    await screen.findByRole("button", { name: "Lire les photos" });
    expect(tiles(screen)).toBe(2);
  });

  it.skip("S3 One to four photos, the block closed by the scan square then opened again", async () => {
    // Given
    const screen = await theBlockOpen({
      me: canReadPhotos,
      scanner: aCameraThatStaysOpen(),
    });
    await addPhotos(screen, 2);
    await fireEvent.click(
      screen.getByRole("button", { name: "Scanner le code-barres" }),
    );
    await screen.findByRole("button", { name: "Fermer la caméra" });

    // When
    await fireEvent.click(await photoSquare(screen));

    // Then
    await screen.findByRole("button", { name: "Lire les photos" });
    expect(tiles(screen)).toBe(2);
  });

  it.skip("S3 One to four photos, the block closed by a search then opened again", async () => {
    // Given
    const screen = await theBlockOpen({
      me: canReadPhotos,
      isbn: aSourceKnowsOnePiece1(),
    });
    await addPhotos(screen, 2);
    await ask(screen, "9782723488525");
    await screen.findByText("Romance dawn");

    // When
    await fireEvent.click(await photoSquare(screen));

    // Then
    await screen.findByRole("button", { name: "Lire les photos" });
    expect(tiles(screen)).toBe(2);
  });

  it.skip("S3 One to four photos, the block closed by a barcode read then opened again", async () => {
    // Given
    const read = later<string | null>();
    const screen = await theBlockOpen({
      me: canReadPhotos,
      isbn: aSourceKnowsOnePiece1(),
      scanner: new FakeBarcodeScanner(true, read.answer),
    });
    await addPhotos(screen, 2);
    await fireEvent.click(
      screen.getByRole("button", { name: "Scanner le code-barres" }),
    );
    read.arrives("9782723488525");
    await screen.findByText("Romance dawn");

    // When
    await fireEvent.click(await photoSquare(screen));

    // Then
    await screen.findByRole("button", { name: "Lire les photos" });
    expect(tiles(screen)).toBe(2);
  });

  it.skip("S3 One to four photos, an add", async () => {
    // Given
    const [copy] = romanceDawn.copies;
    const screen = await theBlockOpen({
      me: canReadPhotos,
      isbn: aSourceKnowsOnePiece1(),
      add: new FakeBookshelfApi({
        outcome: "added",
        copy,
        editionId: romanceDawn.id,
        readings: { mine: null, others: [] },
        tags: [],
      }),
    });
    await addPhotos(screen, 2);
    await ask(screen, "9782723488525");
    await fireEvent.click(
      await screen.findByRole("button", { name: "Ajouter à ma bibliothèque" }),
    );
    await screen.findByText(copy.bookshelf.name);

    // When
    await fireEvent.click(await photoSquare(screen));

    // Then
    await screen.findByRole("button", { name: "Lire les photos" });
    expect(tiles(screen)).toBe(0);
  });

  it.skip.each([
    ["the magnifier", "Chercher"],
    ["the scan square", "Scanner le code-barres"],
    ["the photo square", "Fermer les photos"],
    ["a tile", "Ajouter une photo"],
    ["its cross", "Retirer la photo"],
  ])("S4 Nothing else starts while a photo scan runs, %s", async (_, name) => {
    // Given
    const isbn = aSourceKnowsOnePiece1();
    const camera = new FakePhoneCamera();
    const screen = await theBlockOpen({
      me: canReadPhotos,
      isbn,
      camera,
      scanner: new FakeBarcodeScanner(true, null),
      photoScan: new FakePhotoScanApi(later<PhotoScanAnswer>().answer),
    });
    await addPhotos(screen, 2);
    await type(screen, "9782723488525");
    await fireEvent.click(readButton(screen));
    await screen.findByRole("button", { name: "Lecture en cours…" });

    // When
    await fireEvent.click(screen.getAllByRole("button", { name })[0]);
    await flushPromises();

    // Then
    expect(isbn.asked).toEqual([]);
    expect(cameraOpen(screen)).toBe(false);
    expect(tiles(screen)).toBe(2);
    expect(camera.taken).toBe(2);
    expect(
      screen.queryByRole("button", { name: "Lecture en cours…" }),
    ).not.toBeNull();
  });

  it.skip("S4 Nothing else starts while a photo scan runs, the photo square during a lookup", async () => {
    // Given
    const screen = open({
      me: canReadPhotos,
      isbn: new FakeIsbnApi(later<IsbnAnswer>().answer),
    });
    const square = await photoSquare(screen);
    await ask(screen, "9782723488525");

    // When
    await fireEvent.click(square);
    await flushPromises();

    // Then
    expect(blockOpen(screen)).toBe(false);
  });

  it.skip("S4 Nothing else starts while a photo scan runs, the photo square during an add", async () => {
    // Given
    const screen = open({
      me: canReadPhotos,
      isbn: aSourceKnowsOnePiece1(),
      add: new FakeBookshelfApi(later<AddAnswer>().answer),
    });
    const square = await photoSquare(screen);
    await ask(screen, "9782723488525");
    await fireEvent.click(
      await screen.findByRole("button", { name: "Ajouter à ma bibliothèque" }),
    );
    await screen.findByRole("button", { name: "Ajout en cours…" });

    // When
    await fireEvent.click(square);
    await flushPromises();

    // Then
    expect(blockOpen(screen)).toBe(false);
    expect(
      screen.queryByRole("button", { name: "Ajout en cours…" }),
    ).not.toBeNull();
  });

  it.skip("S5 Photos of an ISBN Libris holds give its card, a copy on the reader's bookshelves", async () => {
    // Given
    const isbn = aSourceKnowsOnePiece1();
    const screen = await theBlockOpen({
      me: canReadPhotos,
      isbn,
      photoScan: new FakePhotoScanApi({
        outcome: "held",
        id: romanceDawn.id,
        edition: onePiece1,
        copies: romanceDawn.copies,
        covers: [],
        readings: { mine: { state: "TO_READ", rating: 3 }, others: [] },
        tags: [{ name: "pirates", mine: false }],
      }),
    });
    await addAPhoto(screen);

    // When
    await fireEvent.click(readButton(screen));

    // Then
    await screen.findByText("Romance dawn");
    screen.getByText(heldSentence);
    expect(field(screen).value).toBe("9782723488525");
    screen.getByText("Dans Bibliothèque de Léa");
    expect(chosenStates(screen)).toEqual(["À lire"]);
    expect(shownTags(screen)).toEqual(["pirates"]);
    expect(screen.queryByLabelText("Titre")).toBeNull();
    expect(isbn.asked).toEqual([]);
  });

  it.skip("S5 Photos of an ISBN Libris holds give its card, no copy on the reader's bookshelves", async () => {
    // Given
    const isbn = aSourceKnowsOnePiece1();
    const screen = await theBlockOpen({
      me: canReadPhotos,
      isbn,
      photoScan: new FakePhotoScanApi({
        outcome: "held",
        id: romanceDawn.id,
        edition: onePiece1,
        copies: [],
        covers: [],
        readings: { mine: null, others: [] },
        tags: [],
      }),
    });
    await addAPhoto(screen);

    // When
    await fireEvent.click(readButton(screen));

    // Then
    await screen.findByText("Romance dawn");
    screen.getByText(heldSentence);
    expect(field(screen).value).toBe("9782723488525");
    expect(screen.queryByText("Dans Bibliothèque de Léa")).toBeNull();
    expect(shownTags(screen)).toEqual([]);
    expect(screen.queryByLabelText("Titre")).toBeNull();
    expect(isbn.asked).toEqual([]);
  });

  it.skip("S6 Photos of an ISBN Libris does not hold give the form filled, a cover on offer", async () => {
    // Given
    const isbn = aSourceKnowsOnePiece1();
    const add = new FakeBookshelfApi(later<AddAnswer>().answer);
    const screen = await theBlockOpen({
      me: canReadPhotos,
      isbn,
      add,
      photoScan: new FakePhotoScanApi({
        outcome: "scanned",
        scan: murena14,
        covers: [
          { source: "inventaire.io", url: "https://inventaire.io/img/a.jpg" },
        ],
      }),
    });
    await addAPhoto(screen);

    // When
    await fireEvent.click(readButton(screen));

    // Then
    expect(await formField(screen, "Titre")).toBe("À l'ombre de Mithra");
    expect(await formField(screen, "Éditeur")).toBe("");
    expect(field(screen).value).toBe("9782505145516");
    screen.getByText("9782505145516");
    expect(
      screen
        .getByRole("img", { name: "Couverture de À l'ombre de Mithra" })
        .getAttribute("src"),
    ).toBe("https://inventaire.io/img/a.jpg");
    await fireEvent.click(
      screen.getByRole("button", { name: "Ajouter à ma bibliothèque" }),
    );
    expect(add.asked.map((call) => call.coverSource)).toEqual([
      "inventaire.io",
    ]);
    expect(isbn.asked).toEqual([]);
  });

  it.skip("S6 Photos of an ISBN Libris does not hold give the form filled, no cover on offer", async () => {
    // Given
    const isbn = aSourceKnowsOnePiece1();
    const add = new FakeBookshelfApi(later<AddAnswer>().answer);
    const screen = await theBlockOpen({
      me: canReadPhotos,
      isbn,
      add,
      photoScan: new FakePhotoScanApi({
        outcome: "scanned",
        scan: murena14,
        covers: [],
      }),
    });
    await addAPhoto(screen);

    // When
    await fireEvent.click(readButton(screen));

    // Then
    expect(await formField(screen, "Titre")).toBe("À l'ombre de Mithra");
    expect(await formField(screen, "Éditeur")).toBe("");
    expect(field(screen).value).toBe("9782505145516");
    screen.getByText("9782505145516");
    expect(
      screen.queryByRole("img", { name: "Couverture de À l'ombre de Mithra" }),
    ).toBeNull();
    await fireEvent.click(
      screen.getByRole("button", { name: "Ajouter à ma bibliothèque" }),
    );
    expect(add.asked.map((call) => call.coverSource)).toEqual([null]);
    expect(isbn.asked).toEqual([]);
  });

  it.skip("S7 Photos with no ISBN give the form filled, nothing under the field", async () => {
    // Given
    const isbn = aSourceKnowsOnePiece1();
    const screen = await theBlockOpen({
      me: canReadPhotos,
      isbn,
      photoScan: new FakePhotoScanApi({
        outcome: "scanned",
        scan: leCadeauDeCesar,
        covers: [],
      }),
    });
    await addAPhoto(screen);

    // When
    await fireEvent.click(readButton(screen));

    // Then
    expect(await formField(screen, "Titre")).toBe("Le Cadeau de César");
    expect(field(screen).value).toBe("");
    expect(screen.queryByText("ISBN")).toBeNull();
    expect(isbn.asked).toEqual([]);
  });

  it.skip("S7 Photos with no ISBN give the form filled, a form with an ISBN under the field", async () => {
    // Given
    const isbn = new FakeIsbnApi({
      outcome: "problem",
      type: "/problems/not-found",
    });
    const screen = open({
      me: canReadPhotos,
      isbn,
      photoScan: new FakePhotoScanApi({
        outcome: "scanned",
        scan: leCadeauDeCesar,
        covers: [],
      }),
    });
    await ask(screen, "9782000000006");
    await screen.findByLabelText("Titre");
    await fireEvent.click(await photoSquare(screen));
    await addAPhoto(screen);

    // When
    await fireEvent.click(readButton(screen));

    // Then
    expect(await formField(screen, "Titre")).toBe("Le Cadeau de César");
    expect(field(screen).value).toBe("9782000000006");
    screen.getByText("9782000000006");
    expect(isbn.asked).toEqual(["9782000000006"]);
  });

  it.skip("S8 A photo scan replaces what the form held", async () => {
    // Given
    const screen = open({
      me: canReadPhotos,
      isbn: new FakeIsbnApi({
        outcome: "problem",
        type: "/problems/not-found",
      }),
      photoScan: new FakePhotoScanApi({
        outcome: "scanned",
        scan: murena14,
        covers: [],
      }),
    });
    await ask(screen, "9782000000006");
    await fill(
      await screen.findByLabelText<HTMLInputElement>("Titre"),
      "Murena",
    );
    await fill(screen.getByLabelText<HTMLInputElement>("Éditeur"), "Glénat");
    await fireEvent.click(await photoSquare(screen));
    await addAPhoto(screen);

    // When
    await fireEvent.click(readButton(screen));

    // Then
    await vi.waitFor(async () =>
      expect(await formField(screen, "Titre")).toBe("À l'ombre de Mithra"),
    );
    expect(await formField(screen, "Éditeur")).toBe("");
    await fireEvent.click(await photoSquare(screen));
    await screen.findByRole("button", { name: "Lire les photos" });
    expect(tiles(screen)).toBe(0);
  });

  it.skip.each<[string, PhotoScanAnswer | Error, string]>([
    [
      "Libris does not answer",
      new TypeError("Failed to fetch"),
      scanFailedSentence,
    ],
    [
      "the photo scan unavailable",
      { outcome: "problem", type: "/problems/photo-scan-unavailable" },
      scanFailedSentence,
    ],
    [
      "the photos refused",
      { outcome: "problem", type: "/problems/validation" },
      photosRefusedSentence,
    ],
    [
      "nothing read",
      { outcome: "scanned", scan: nothingRead, covers: [] },
      nothingReadSentence,
    ],
  ])("S9 A photo scan that fails says why, %s", async (_, answer, sentence) => {
    // Given
    const screen = open({
      me: canReadPhotos,
      isbn: aSourceKnowsOnePiece1(),
      photoScan: new FakePhotoScanApi(answer),
    });
    await ask(screen, "9782723488525");
    await screen.findByText("Romance dawn");
    await fireEvent.click(await photoSquare(screen));
    await addAPhoto(screen);

    // When
    await fireEvent.click(readButton(screen));

    // Then
    await screen.findByText(sentence);
    expect(tiles(screen)).toBe(1);
    await fireEvent.click(
      screen.getByRole("button", { name: "Fermer les photos" }),
    );
    await screen.findByText("Romance dawn");
  });

  it.skip("S15 An edition without ISBN is added", async () => {
    // Given
    const isbn = aSourceKnowsOnePiece1();
    const [copy] = romanceDawn.copies;
    const add = new FakeBookshelfApi({
      outcome: "added",
      copy,
      editionId: romanceDawn.id,
      readings: { mine: null, others: [] },
      tags: [],
    });
    const screen = await theBlockOpen({
      me: canReadPhotos,
      isbn,
      add,
      photoScan: new FakePhotoScanApi({
        outcome: "scanned",
        scan: leCadeauDeCesar,
        covers: [],
      }),
    });
    await addAPhoto(screen);
    await fireEvent.click(readButton(screen));
    await screen.findByLabelText("Titre");

    // When
    await fireEvent.click(
      screen.getByRole("button", { name: "Ajouter à ma bibliothèque" }),
    );

    // Then
    await screen.findByText("Dans Bibliothèque de Léa");
    screen.getByText("Le Cadeau de César");
    expect(add.asked.map((call) => call.edition.isbn13)).toEqual([null]);
    expect(field(screen).value).toBe("");
    expect(screen.queryByLabelText("Titre")).toBeNull();
    expect(isbn.asked).toEqual([]);
  });

  async function theBlockOpen(world: Parameters<typeof open>[0]) {
    const screen = open(world);
    await fireEvent.click(await photoSquare(screen));
    await screen.findByRole("button", { name: "Lire les photos" });
    return screen;
  }

  async function addAPhoto(screen: Screen) {
    const before = tiles(screen);
    await fireEvent.click(
      screen.getByRole("button", { name: "Ajouter une photo" }),
    );
    await vi.waitFor(() => expect(tiles(screen)).toBe(before + 1));
  }

  async function addPhotos(screen: Screen, count: number) {
    for (let taken = 0; taken < count; taken += 1) await addAPhoto(screen);
  }

  function tiles(screen: Screen) {
    return screen.queryAllByRole("button", { name: "Retirer la photo" }).length;
  }

  function readButton(screen: Screen) {
    return screen.getByRole<HTMLButtonElement>("button", {
      name: "Lire les photos",
    });
  }

  function aSourceKnowsOnePiece1(): FakeIsbnApi {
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

  function aCameraThatStaysOpen(): FakeBarcodeScanner {
    return new FakeBarcodeScanner(true, new Promise(() => {}));
  }

  function photoSquare(screen: Screen) {
    return screen.findByRole("button", { name: "Photographier l'ouvrage" });
  }

  function blockOpen(screen: Screen) {
    return screen.queryByRole("button", { name: "Lire les photos" }) !== null;
  }

  function cameraOpen(screen: Screen) {
    return screen.queryByRole("button", { name: "Fermer la caméra" }) !== null;
  }

  function field(screen: Screen) {
    return screen.getByRole<HTMLInputElement>("textbox", { name: "ISBN" });
  }

  async function formField(screen: Screen, label: string) {
    return (await screen.findByLabelText<HTMLInputElement>(label)).value;
  }

  async function fill(target: HTMLInputElement, text: string) {
    target.focus();
    await fireEvent.input(target, { target: { value: text } });
  }

  function chosenStates(screen: Screen) {
    return within(screen.getByRole("group", { name: "État de lecture" }))
      .queryAllByRole("button", { pressed: true })
      .map((chip) => chip.textContent.trim());
  }

  function shownTags(screen: Screen) {
    const list = screen.queryByRole("list", { name: "Tags" });
    if (list === null) return [];
    return within(list)
      .getAllByRole("link")
      .map((tag) => tag.textContent.trim());
  }

  async function type(screen: Screen, text: string) {
    await fireEvent.input(field(screen), { target: { value: text } });
  }

  async function ask(screen: Screen, text: string) {
    await type(screen, text);
    await fireEvent.click(screen.getByRole("button", { name: "Chercher" }));
  }

  function open(world: {
    me: CurrentReader;
    isbn?: FakeIsbnApi;
    add?: BookshelfApi;
    scanner?: BarcodeScanner;
    camera?: FakePhoneCamera;
    photoScan?: PhotoScanApi;
  }): Screen {
    window.history.replaceState(null, "", "/isbn");
    app = createLibrisApp(
      {
        meApi: new FakeMeApi(world.me),
        isbnApi:
          world.isbn ??
          new FakeIsbnApi(new Error("no lookup in this scenario")),
        bookshelfApi:
          world.add ??
          new FakeBookshelfApi(new Error("no add in this scenario")),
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
        phoneCamera: world.camera ?? new FakePhoneCamera(),
        photoScanApi:
          world.photoScan ??
          new FakePhotoScanApi(new Error("no photo scan in this scenario")),
      },
      "sha-abc1234",
    );
    app.mount(host);
    return within(host);
  }
});
