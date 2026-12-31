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
import { createLibrisApp } from "../createLibrisApp";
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
import { later } from "../fixture/later";
import { lea } from "../fixture/Readers";
import { CameraBarcodeScanner } from "../infra/camera/CameraBarcodeScanner";

type Screen = BoundFunctions<typeof queries>;

const cameraRefusedSentence =
  "Caméra refusée. Autorisez-la dans les réglages du navigateur.";
const searchFailedSentence =
  "Erreur lors de la recherche, veuillez réessayer plus tard.";

describe("Lookup page", () => {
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
    vi.restoreAllMocks();
    Reflect.deleteProperty(navigator, "mediaDevices");
  });

  it("S1 The go key starts the search", async () => {
    // Given
    const isbn = aSourceKnowsOnePiece1();
    const screen = open({ isbn });
    await type(screen, "978-2-7234-8852-5");

    // When
    await pressTheGoKey(screen);

    // Then
    await screen.findByText("Romance dawn");
    expect(isbn.asked).toEqual(["9782723488525"]);
  });

  it("S2 Libris does not answer the lookup", async () => {
    // Given
    const screen = open({
      isbn: new FakeIsbnApi(new TypeError("Failed to fetch")),
    });

    // When
    await ask(screen, "9782723488525");

    // Then
    await screen.findByText(searchFailedSentence);
    expect(field(screen).value).toBe("9782723488525");
  });

  it("S3 A refused camera says why on a tap, nothing under the field", async () => {
    // Given
    cameraRefused();
    const screen = open({
      isbn: aSourceKnowsOnePiece1(),
      scanner: new CameraBarcodeScanner(),
    });
    await flushPromises();

    // When
    await fireEvent.click(await scanSquare(screen));

    // Then
    await screen.findByText(cameraRefusedSentence);
    expect(await scanSquare(screen)).toBeDefined();
    expect(cameraOpen(screen)).toBe(false);
  });

  it("S3 A refused camera says why on a tap, a form under the field", async () => {
    // Given
    cameraRefused();
    const screen = open({
      isbn: noSourceKnows(),
      scanner: new CameraBarcodeScanner(),
    });
    await flushPromises();
    await ask(screen, "9782000000006");
    await fill(
      await screen.findByLabelText<HTMLInputElement>("Titre"),
      "Murena",
    );

    // When
    await fireEvent.click(await scanSquare(screen));

    // Then
    await screen.findByText(cameraRefusedSentence);
    expect(screen.getByLabelText<HTMLInputElement>("Titre").value).toBe(
      "Murena",
    );
    expect(cameraOpen(screen)).toBe(false);
  });

  it("S3 A refused camera says why on a tap, the camera allowed since", async () => {
    // Given
    cameraRefused();
    const screen = open({
      isbn: aSourceKnowsOnePiece1(),
      scanner: new CameraBarcodeScanner(),
    });
    await flushPromises();
    await fireEvent.click(await scanSquare(screen));
    await screen.findByText(cameraRefusedSentence);
    cameraAllowed();

    // When
    await fireEvent.click(await scanSquare(screen));

    // Then
    await screen.findByRole("button", { name: "Fermer la caméra" });
    expect(screen.queryByText(cameraRefusedSentence)).toBeNull();
  });

  it("S4 Nothing starts while a lookup or an add runs, the magnifier during an add", async () => {
    // Given
    const isbn = aSourceKnowsOnePiece1();
    const screen = await addingOnePiece1({ isbn });
    await type(screen, "9782723489898");

    // When
    await fireEvent.click(screen.getByRole("button", { name: "Chercher" }));
    await flushPromises();

    // Then
    expect(isbn.asked).toEqual(["9782723488525"]);
    expect(stillAddingOnePiece1(screen)).toBe(true);
  });

  it("S4 Nothing starts while a lookup or an add runs, the go key during an add", async () => {
    // Given
    const isbn = aSourceKnowsOnePiece1();
    const screen = await addingOnePiece1({ isbn });
    await type(screen, "9782723489898");

    // When
    await pressTheGoKey(screen);
    await flushPromises();

    // Then
    expect(isbn.asked).toEqual(["9782723488525"]);
    expect(stillAddingOnePiece1(screen)).toBe(true);
  });

  it("S4 Nothing starts while a lookup or an add runs, the scan square during an add", async () => {
    // Given
    const scanner = aCameraClosedOnArrival();
    const screen = await addingOnePiece1({
      isbn: aSourceKnowsOnePiece1(),
      scanner,
    });

    // When
    await fireEvent.click(await scanSquare(screen));
    await flushPromises();

    // Then
    expect(scanner.readsInto).toHaveLength(1);
    expect(cameraOpen(screen)).toBe(false);
    expect(stillAddingOnePiece1(screen)).toBe(true);
  });

  it("S4 Nothing starts while a lookup or an add runs, the go key during a lookup", async () => {
    // Given
    const isbn = new FakeIsbnApi(later<IsbnAnswer>().answer);
    const screen = open({ isbn });
    await ask(screen, "9782723488525");
    await type(screen, "9782723489898");

    // When
    await pressTheGoKey(screen);
    await flushPromises();

    // Then
    expect(isbn.asked).toEqual(["9782723488525"]);
  });

  it("S4 Nothing starts while a lookup or an add runs, the scan square during a lookup", async () => {
    // Given
    const scanner = aCameraClosedOnArrival();
    const isbn = new FakeIsbnApi(later<IsbnAnswer>().answer);
    const screen = open({ isbn, scanner });
    await flushPromises();
    await ask(screen, "9782723488525");

    // When
    await fireEvent.click(await scanSquare(screen));
    await flushPromises();

    // Then
    expect(scanner.readsInto).toHaveLength(1);
    expect(cameraOpen(screen)).toBe(false);
    expect(isbn.asked).toEqual(["9782723488525"]);
  });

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

  function noSourceKnows(): FakeIsbnApi {
    return new FakeIsbnApi({ outcome: "problem", type: "/problems/not-found" });
  }

  function aCameraClosedOnArrival(): FakeBarcodeScanner {
    return new FakeBarcodeScanner(true, null);
  }

  function barcodeDetector() {
    vi.stubGlobal(
      "BarcodeDetector",
      class {
        static getSupportedFormats() {
          return Promise.resolve(["ean_13"]);
        }
        detect() {
          return Promise.resolve([]);
        }
      },
    );
  }

  function cameraRefused() {
    barcodeDetector();
    Object.defineProperty(navigator, "mediaDevices", {
      configurable: true,
      value: {
        getUserMedia: () =>
          Promise.reject(
            new DOMException("Permission denied", "NotAllowedError"),
          ),
      },
    });
  }

  function cameraAllowed() {
    barcodeDetector();
    const stream = { getTracks: () => [{ stop: () => {} }] };
    Object.defineProperty(navigator, "mediaDevices", {
      configurable: true,
      value: { getUserMedia: () => Promise.resolve(stream) },
    });
    vi.spyOn(HTMLMediaElement.prototype, "play").mockResolvedValue();
  }

  async function addingOnePiece1(world: {
    isbn: FakeIsbnApi;
    scanner?: BarcodeScanner;
  }) {
    const screen = open({
      ...world,
      add: new FakeBookshelfApi(later<AddAnswer>().answer),
    });
    await flushPromises();
    await ask(screen, "9782723488525");
    const add = await screen.findByRole("button", {
      name: "Ajouter à Bibliothèque de Léa",
    });
    add.focus();
    await fireEvent.click(add);
    await screen.findByRole("button", { name: "Ajout en cours…" });
    return screen;
  }

  function stillAddingOnePiece1(screen: Screen) {
    return (
      screen.queryByRole("button", { name: "Ajout en cours…" }) !== null &&
      screen.queryByText("Romance dawn") !== null
    );
  }

  function open(world: {
    isbn: FakeIsbnApi;
    add?: BookshelfApi;
    scanner?: BarcodeScanner;
  }) {
    window.history.replaceState(null, "", "/isbn");
    app = createLibrisApp(
      {
        meApi: new FakeMeApi(lea),
        isbnApi: world.isbn,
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
      },
      "sha-abc1234",
    );
    app.mount(host);
    return within(host);
  }

  function field(screen: Screen) {
    return screen.getByRole<HTMLInputElement>("textbox", { name: "ISBN" });
  }

  async function type(screen: Screen, text: string) {
    await fireEvent.input(field(screen), { target: { value: text } });
  }

  async function ask(screen: Screen, text: string) {
    await type(screen, text);
    await fireEvent.click(screen.getByRole("button", { name: "Chercher" }));
  }

  async function pressTheGoKey(screen: Screen) {
    const input = field(screen);
    const submits = await fireEvent.keyDown(input, { key: "Enter" });
    if (submits && input.form !== null) await fireEvent.submit(input.form);
    await fireEvent.keyUp(input, { key: "Enter" });
  }

  async function fill(target: HTMLInputElement, text: string) {
    target.focus();
    await fireEvent.input(target, { target: { value: text } });
  }

  function scanSquare(screen: Screen) {
    return screen.findByRole("button", { name: "Scanner le code-barres" });
  }

  function cameraOpen(screen: Screen) {
    return screen.queryByRole("button", { name: "Fermer la caméra" }) !== null;
  }
});
