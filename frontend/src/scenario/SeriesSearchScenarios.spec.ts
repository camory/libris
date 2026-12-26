import {
  fireEvent,
  queries,
  waitFor,
  within,
  type BoundFunctions,
} from "@testing-library/dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { App } from "vue";
import type { SeriesApi } from "../application/SeriesApi";
import { createLibrisApp } from "../createLibrisApp";
import type { Series } from "../domain/Series";
import { asterixLeGaulois } from "../fixture/Editions";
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

const asterix: Series = {
  id: "4d5e6f7a-8b9c-4d0e-9f1a-3b4c5d6e7f80",
  name: "Astérix",
  editionCount: 6,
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

const onePunchMan: Series = {
  id: "7a8b9c0d-1e2f-4a3b-8c4d-6e7f8091a2b3",
  name: "One-Punch Man",
  editionCount: 2,
  coverUrl: null,
  kind: "MANGA",
};

describe("Series search", () => {
  const host = document.createElement("div");
  let app: App;

  beforeEach(() => {
    document.body.append(host);
  });

  afterEach(() => {
    vi.useRealTimers();
    app.unmount();
    host.remove();
    window.history.replaceState(null, "", "/");
    vi.unstubAllGlobals();
  });

  it.skip("S1 Words find the series whose name holds them", async () => {
    // Given
    const libris = librisAnswers([onePunchMan, asterix, onePiece]);
    const screen = await theSeriesListed(libris);

    // When
    await type(screen, "one");

    // Then
    expect(rows(screen)).toEqual([
      "One piece 3 tomes",
      "One-Punch Man 2 tomes",
    ]);
  });

  it.skip("S2 The list narrows at each keystroke", async () => {
    // Given
    const libris = librisAnswers([asterix, onePiece, onePunchMan]);
    const screen = await theSeriesListed(libris);

    // When
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
    await type(screen, "o");
    await settled();

    // Then
    expect(rows(screen)).toEqual([
      "One piece 3 tomes",
      "One-Punch Man 2 tomes",
    ]);
    expect(libris.ownedAsked).toBe(1);
  });

  it.skip("S2 The list narrows at each keystroke, the cross", async () => {
    // Given
    const libris = librisAnswers([asterix, onePiece, onePunchMan]);
    const screen = await theSeriesListed(libris);
    await type(screen, "one");

    // When
    await fireEvent.click(
      screen.getByRole("button", { name: "Effacer la recherche" }),
    );

    // Then
    expect(rows(screen)).toEqual(theWholeList);
    expect(box(screen).value).toBe("");
    expect(document.activeElement).toBe(box(screen));
  });

  it.skip("S2 The list narrows at each keystroke, the search key", async () => {
    // Given
    const libris = librisAnswers([asterix, onePiece, onePunchMan]);
    const screen = await theSeriesListed(libris);
    box(screen).focus();
    await type(screen, "one");

    // When
    await pressTheSearchKey(screen);

    // Then
    expect(rows(screen)).toEqual([
      "One piece 3 tomes",
      "One-Punch Man 2 tomes",
    ]);
    expect(document.activeElement).not.toBe(box(screen));
  });

  it.skip("S3 No series matches", async () => {
    // Given
    const libris = librisAnswers([asterix, onePiece, onePunchMan]);
    const screen = await theSeriesListed(libris);

    // When
    await type(screen, " gaston ");

    // Then
    await screen.findByText("Aucune série ne correspond à « gaston ».");
    expect(rows(screen)).toEqual([]);
  });

  it.skip("S4 The words survive a visit to a series page", async () => {
    // Given
    const libris = librisAnswers([asterix, onePiece, onePunchMan]);
    const screen = await theSeriesListed(libris);
    await type(screen, "one");
    await waitFor(() => expect(address()).toBe("/catalogue/series?q=one"));

    // When
    await fireEvent.click(screen.getByRole("link", { name: /One piece/ }));
    await screen.findByRole("heading", { name: "One piece" });
    window.history.back();

    // Then
    await waitFor(() =>
      expect(rows(screen)).toEqual([
        "One piece 3 tomes",
        "One-Punch Man 2 tomes",
      ]),
    );
    expect(box(screen).value).toBe("one");
  });

  it.skip("S4 The words survive a visit to a series page, two characters typed", async () => {
    // Given
    const libris = librisAnswers([asterix, onePiece, onePunchMan]);
    const screen = await theSeriesListed(libris);
    const entries = window.history.length;

    // When
    await type(screen, "o");
    await waitFor(() => expect(address()).toBe("/catalogue/series?q=o"));
    await type(screen, "on");

    // Then
    await waitFor(() => expect(address()).toBe("/catalogue/series?q=on"));
    expect(window.history.length).toBe(entries);
  });

  it.skip("S4 The words survive a visit to a series page, an address with words", async () => {
    // Given
    const libris = librisAnswers([asterix, onePiece, onePunchMan]);

    // When
    const screen = open("/catalogue/series?q=one", libris);

    // Then
    await waitFor(() =>
      expect(rows(screen)).toEqual([
        "One piece 3 tomes",
        "One-Punch Man 2 tomes",
      ]),
    );
    expect(box(screen).value).toBe("one");
  });

  it.skip("S5 Each side of the switch opens empty, words on the series", async () => {
    // Given
    const libris = librisAnswers([asterix, onePiece, onePunchMan]);
    const screen = await theSeriesListed(libris);
    await type(screen, "one");

    // When
    await fireEvent.click(
      viewSwitch(screen).getByRole("link", { name: "Ouvrages" }),
    );
    await screen.findByText("Astérix le Gaulois");
    await fireEvent.click(
      viewSwitch(screen).getByRole("link", { name: "Séries" }),
    );

    // Then
    await waitFor(() => expect(rows(screen)).toEqual(theWholeList));
    expect(box(screen).value).toBe("");
  });

  it.skip("S5 Each side of the switch opens empty, words on the ouvrages", async () => {
    // Given
    const libris = librisAnswers([asterix, onePiece, onePunchMan]);
    const screen = open("/catalogue", libris);
    await screen.findByText("Astérix le Gaulois");
    await fireEvent.input(
      screen.getByRole("searchbox", { name: "Rechercher dans le catalogue" }),
      { target: { value: "goscinny" } },
    );
    await waitFor(() => expect(address()).toBe("/catalogue?q=goscinny"));

    // When
    await fireEvent.click(
      viewSwitch(screen).getByRole("link", { name: "Séries" }),
    );

    // Then
    await waitFor(() => expect(rows(screen)).toEqual(theWholeList));
    expect(box(screen).value).toBe("");
  });

  it.skip("S6 The box shows unless the reader has no series, over the loading rows", async () => {
    // Given
    const answer = later();

    // When
    const screen = open("/catalogue/series", new FakeSeriesApi(answer.series));
    await settled();

    // Then
    expect(box(screen).value).toBe("");
    expect(screen.queryByText("Astérix")).toBeNull();

    // When
    answer.arrives([asterix, onePiece, onePunchMan]);

    // Then
    await waitFor(() => expect(rows(screen)).toEqual(theWholeList));
    expect(box(screen).value).toBe("");
  });

  it("S6 The box shows unless the reader has no series, no series", async () => {
    // Given
    const libris = librisAnswers([]);

    // When
    const screen = open("/catalogue/series", libris);

    // Then
    await screen.findByText(
      "Les séries de vos bibliothèques apparaîtront ici.",
    );
    expect(screen.queryByRole("searchbox")).toBeNull();
  });

  it.skip("S6 The box shows unless the reader has no series, Libris does not answer", async () => {
    // Given
    const libris = new FakeSeriesApi(new TypeError("Failed to fetch"));

    // When
    const screen = open("/catalogue/series", libris);

    // Then
    await screen.findByText(
      "Erreur lors du chargement, veuillez réessayer plus tard.",
    );
    expect(box(screen).value).toBe("");
  });

  const theWholeList = [
    "Astérix 6 albums",
    "One piece 3 tomes",
    "One-Punch Man 2 tomes",
  ];

  function librisAnswers(series: Series[]): FakeSeriesApi {
    return new FakeSeriesApi(series, {
      outcome: "found",
      series: { ...onePiece, editions: [] },
    });
  }

  async function theSeriesListed(libris: SeriesApi) {
    const screen = open("/catalogue/series", libris);
    await waitFor(() => expect(rows(screen)).toEqual(theWholeList));
    return screen;
  }

  function later() {
    let arrives: (series: Series[]) => void = () => {};
    const series = new Promise<Series[]>((resolve) => {
      arrives = resolve;
    });
    return { series, arrives };
  }

  function settled() {
    return new Promise<void>((resolve) => {
      const channel = new MessageChannel();
      channel.port1.onmessage = () => {
        channel.port1.close();
        resolve();
      };
      channel.port2.postMessage(null);
    });
  }

  function open(path: string, series: SeriesApi) {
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
        catalogueApi: new FakeCatalogueApi([
          { editions: [asterixLeGaulois], next: null },
        ]),
        bookshelvesApi: new FakeBookshelvesApi({ readerBookshelves: [] }),
        readersApi: new FakeReadersApi([]),
        seriesApi: series,
        copiesApi: new FakeCopiesApi(new Error("no removal in this scenario")),
        beeper: new FakeBeeper(),
        beepSetting: new FakeBeepSetting(),
        authorsApi: new FakeAuthorsApi([]),
        editionsApi: new FakeEditionsApi(new Error("no save in this scenario")),
        searchApi: new FakeSearchApi({
          goscinny: [{ editions: [asterixLeGaulois], next: null, near: false }],
        }),
        readingsApi: new FakeReadingsApi(),
        tagsApi: new FakeTagsApi(),
      },
      "sha-abc1234",
    );
    app.mount(host);
    return within(host);
  }

  function box(screen: Screen) {
    return screen.getByRole<HTMLInputElement>("searchbox", {
      name: "Rechercher dans les séries",
    });
  }

  async function type(screen: Screen, text: string) {
    await fireEvent.input(box(screen), { target: { value: text } });
  }

  async function pressTheSearchKey(screen: Screen) {
    const input = box(screen);
    const submits = await fireEvent.keyDown(input, { key: "Enter" });
    if (submits && input.form !== null) await fireEvent.submit(input.form);
    await fireEvent.keyUp(input, { key: "Enter" });
  }

  function viewSwitch(screen: Screen) {
    return within(screen.getByRole("navigation", { name: "Vue du catalogue" }));
  }

  function address() {
    return window.location.pathname + window.location.search;
  }

  function rows(screen: Screen) {
    return screen.queryAllByRole("listitem").map(words);
  }

  function words(row: HTMLElement) {
    const texts = document.createTreeWalker(row, NodeFilter.SHOW_TEXT);
    const words: string[] = [];
    while (texts.nextNode()) {
      const text = texts.currentNode.textContent?.trim();
      if (text) words.push(text);
    }
    return words.join(" ");
  }
});
