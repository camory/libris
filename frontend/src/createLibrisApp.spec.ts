import { within } from "@testing-library/dom";
import { flushPromises } from "@vue/test-utils";
import { describe, expect, it } from "vitest";
import { createLibrisApp } from "./createLibrisApp";
import { FakeAppUpdate } from "./fixture/FakeAppUpdate";
import { FakeAuthorsApi } from "./fixture/FakeAuthorsApi";
import { FakeBookshelfApi } from "./fixture/FakeBookshelfApi";
import { FakeBarcodeScanner } from "./fixture/FakeBarcodeScanner";
import { FakeBeepSetting } from "./fixture/FakeBeepSetting";
import { FakeBeeper } from "./fixture/FakeBeeper";
import { FakeBookshelvesApi } from "./fixture/FakeBookshelvesApi";
import { FakeCatalogueApi } from "./fixture/FakeCatalogueApi";
import { FakeCopiesApi } from "./fixture/FakeCopiesApi";
import { FakeEditionsApi } from "./fixture/FakeEditionsApi";
import { FakeIsbnApi } from "./fixture/FakeIsbnApi";
import { FakeMeApi } from "./fixture/FakeMeApi";
import { FakeReadersApi } from "./fixture/FakeReadersApi";
import { FakeReadingsApi } from "./fixture/FakeReadingsApi";
import { FakeSearchApi } from "./fixture/FakeSearchApi";
import { FakeSeriesApi } from "./fixture/FakeSeriesApi";
import { FakeTagsApi } from "./fixture/FakeTagsApi";
import { chloe } from "./fixture/Readers";

const librisApp = () =>
  createLibrisApp(
    {
      meApi: new FakeMeApi(chloe),
      isbnApi: new FakeIsbnApi({
        outcome: "problem",
        type: "/problems/not-found",
      }),
      bookshelfApi: new FakeBookshelfApi({
        outcome: "problem",
        type: "/problems/not-found",
      }),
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
    },
    "sha-abc1234",
  );

describe("createLibrisApp", () => {
  it("renders the home view over the ports it is given", async () => {
    // Given
    const host = document.createElement("div");
    const app = librisApp();

    // When
    app.mount(host);
    await flushPromises();

    // Then
    expect(host.textContent).toContain("Libris");
    expect(host.textContent).toContain("Bonjour Chloé");
    expect(host.textContent).toContain("sha-abc1234");

    app.unmount();
  });

  it("shows the tab bar under the screen", async () => {
    // Given
    const host = document.createElement("div");
    const app = librisApp();

    // When
    app.mount(host);
    await flushPromises();

    // Then
    const screen = within(host);
    const revision = screen.getByText("sha-abc1234");
    const home = screen.getByRole("link", { name: "Accueil" });
    screen.getByRole("link", { name: "Ajouter" });
    expect(revision.compareDocumentPosition(home)).toBe(
      Node.DOCUMENT_POSITION_FOLLOWING,
    );

    app.unmount();
  });
});
