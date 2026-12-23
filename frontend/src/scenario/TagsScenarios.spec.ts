import {
  fireEvent,
  queries,
  waitFor,
  within,
  type BoundFunctions,
} from "@testing-library/dom";
import { flushPromises } from "@vue/test-utils";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { App } from "vue";
import type { BookshelfApi } from "../application/BookshelfApi";
import type { IsbnAnswer } from "../application/IsbnApi";
import { createLibrisApp } from "../createLibrisApp";
import type { Edition } from "../domain/Edition";
import { onePiece1 } from "../fixture/EditionPreviews";
import {
  asterixLeGaulois,
  bibliothequeDeLea,
  lePetitPrince,
  romanceDawn,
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
import { lea } from "../fixture/Readers";

type Screen = BoundFunctions<typeof queries>;

const knownNames = [
  "sport",
  "politique",
  "manga",
  "Pôle Nord",
  "policier",
  "à prêter",
  "Épopée",
  "pop",
  "Apocalypse",
];

const tenNames = [
  "aventure",
  "bd",
  "classique",
  "drôle",
  "enfance",
  "franco-belge",
  "gaulois",
  "histoire",
  "humour",
  "romains",
];

const editions = [asterixLeGaulois, lePetitPrince, romanceDawn];

describe("Tags", () => {
  const host = document.createElement("div");
  let app: App;

  afterEach(() => {
    app.unmount();
    window.history.replaceState(null, "", "/");
    vi.unstubAllGlobals();
  });

  it("S1 A reader puts a tag on an ouvrage, a name typed", async () => {
    // Given
    const tags = new FakeTagsApi();
    const screen = await theEditionOpen(asterixLeGaulois, tags);

    // When
    await fireEvent.click(plus(screen));
    await fireEvent.input(field(screen), { target: { value: " à prêter " } });
    await fireEvent.click(
      screen.getByRole("button", { name: "Ajouter le tag" }),
    );

    // Then
    await waitFor(() => expect(shownTags(screen)).toEqual(["à prêter"]));
    expect(removableTags(screen)).toEqual(["à prêter"]);
    expect(tags.asked).toEqual([
      { editionId: asterixLeGaulois.id, names: ["à prêter"] },
    ]);
    expect(
      screen.queryByRole("textbox", { name: "Ajouter un tag" }),
    ).toBeNull();
    plus(screen);
    app.unmount();
    const page = await theEditionOpen(asterixLeGaulois, tags);
    await waitFor(() => expect(removableTags(page)).toEqual(["à prêter"]));
  });

  it("S1 A reader puts a tag on an ouvrage, a suggested name tapped", async () => {
    // Given
    const tags = new FakeTagsApi().seesTheNames(...knownNames);
    const screen = await theEditionOpen(asterixLeGaulois, tags);
    await fireEvent.click(plus(screen));
    await fireEvent.input(field(screen), { target: { value: "prê" } });
    await waitFor(() => expect(suggestions(screen)).toEqual(["à prêter"]));

    // When
    await fireEvent.click(screen.getByRole("button", { name: "à prêter" }));

    // Then
    await waitFor(() => expect(removableTags(screen)).toEqual(["à prêter"]));
    expect(tags.asked).toEqual([
      { editionId: asterixLeGaulois.id, names: ["à prêter"] },
    ]);
    expect(
      screen.queryByRole("textbox", { name: "Ajouter un tag" }),
    ).toBeNull();
    plus(screen);
  });

  it("S2 A reader removes their tag", async () => {
    // Given
    const tags = new FakeTagsApi().readerHasPut(
      ["manga", "à prêter"],
      asterixLeGaulois,
    );
    const screen = await theEditionOpen(asterixLeGaulois, tags);
    await waitFor(() =>
      expect(removableTags(screen)).toEqual(["à prêter", "manga"]),
    );

    // When
    await fireEvent.click(
      screen.getByRole("button", { name: "Retirer le tag à prêter" }),
    );

    // Then
    await waitFor(() => expect(shownTags(screen)).toEqual(["manga"]));
    expect(removableTags(screen)).toEqual(["manga"]);
    expect(tags.asked).toEqual([
      { editionId: asterixLeGaulois.id, names: ["manga"] },
    ]);
    app.unmount();
    const page = await theEditionOpen(asterixLeGaulois, tags);
    await waitFor(() => expect(shownTags(page)).toEqual(["manga"]));
  });

  it("S3 The household's tags", async () => {
    // Given
    const tags = new FakeTagsApi()
      .readerHasPut(["manga"], asterixLeGaulois)
      .anotherReaderHasPut(["pirates", "manga", "À prêter"], asterixLeGaulois);

    // When
    const screen = await theEditionOpen(asterixLeGaulois, tags);

    // Then
    await waitFor(() =>
      expect(shownTags(screen)).toEqual(["À prêter", "manga", "pirates"]),
    );
    expect(removableTags(screen)).toEqual(["manga"]);
  });

  it("S3 The household's tags, with none", async () => {
    // Given
    const tags = new FakeTagsApi();

    // When
    const screen = await theEditionOpen(asterixLeGaulois, tags);

    // Then
    plus(screen);
    expect(shownTags(screen)).toEqual([]);
    expect(removableTags(screen)).toEqual([]);
  });

  it("S6 The names suggested", async () => {
    // Given
    const tags = new FakeTagsApi()
      .seesTheNames(...knownNames)
      .readerHasPut(["policier"], asterixLeGaulois);
    const screen = await theEditionOpen(asterixLeGaulois, tags);
    await fireEvent.click(plus(screen));

    // When
    await fireEvent.input(field(screen), { target: { value: "POL" } });

    // Then
    await waitFor(() =>
      expect(suggestions(screen)).toEqual(["Pôle Nord", "politique"]),
    );
  });

  it("S6 The names suggested, more than five", async () => {
    // Given
    const tags = new FakeTagsApi().seesTheNames(...knownNames);
    const screen = await theEditionOpen(asterixLeGaulois, tags);
    await fireEvent.click(plus(screen));

    // When
    await fireEvent.input(field(screen), { target: { value: "po" } });

    // Then
    await waitFor(() =>
      expect(suggestions(screen)).toEqual([
        "Apocalypse",
        "Épopée",
        "Pôle Nord",
        "policier",
        "politique",
      ]),
    );
  });

  it("S6 The names suggested, the names failing", async () => {
    // Given
    const tags = new FakeTagsApi().doesNotAnswerTheNames();
    const screen = await theEditionOpen(asterixLeGaulois, tags);
    await fireEvent.click(plus(screen));

    // When
    await fireEvent.input(field(screen), { target: { value: "po" } });
    await flushPromises();

    // Then
    expect(suggestions(screen)).toEqual([]);
    expect(screen.queryByText(/^Erreur/)).toBeNull();
    await fireEvent.click(
      screen.getByRole("button", { name: "Ajouter le tag" }),
    );
    await waitFor(() => expect(removableTags(screen)).toEqual(["po"]));
  });

  it("S13 Ten tags on an ouvrage", async () => {
    // Given
    const tags = new FakeTagsApi()
      .readerHasPut(tenNames, asterixLeGaulois)
      .anotherReaderHasPut(["manga", "pirates"], asterixLeGaulois);

    // When
    const screen = await theEditionOpen(asterixLeGaulois, tags);

    // Then
    await waitFor(() => expect(removableTags(screen)).toEqual(tenNames));
    expect(screen.queryByRole("button", { name: "Ajouter un tag" })).toBeNull();
    await fireEvent.click(
      screen.getByRole("button", { name: "Retirer le tag romains" }),
    );
    await waitFor(() => expect(shownTags(screen)).toHaveLength(11));
    plus(screen);
  });

  it("S14 Libris unavailable, a put", async () => {
    // Given
    const tags = new FakeTagsApi().readerHasPut(["manga"], asterixLeGaulois);
    const screen = await theEditionOpen(asterixLeGaulois, tags);
    await waitFor(() => expect(shownTags(screen)).toEqual(["manga"]));
    tags.doesNotAnswer();

    // When
    await fireEvent.click(plus(screen));
    await fireEvent.input(field(screen), { target: { value: "à prêter" } });
    await fireEvent.click(
      screen.getByRole("button", { name: "Ajouter le tag" }),
    );

    // Then
    await screen.findByText(
      "Erreur lors de l'enregistrement, veuillez réessayer plus tard.",
    );
    expect(shownTags(screen)).toEqual(["manga"]);
    expect(field(screen).value).toBe("à prêter");
  });

  it("S14 Libris unavailable, a removal", async () => {
    // Given
    const tags = new FakeTagsApi().readerHasPut(["manga"], asterixLeGaulois);
    const screen = await theEditionOpen(asterixLeGaulois, tags);
    await waitFor(() => expect(shownTags(screen)).toEqual(["manga"]));
    tags.doesNotAnswer();

    // When
    await fireEvent.click(
      screen.getByRole("button", { name: "Retirer le tag manga" }),
    );

    // Then
    await screen.findByText(
      "Erreur lors de l'enregistrement, veuillez réessayer plus tard.",
    );
    expect(shownTags(screen)).toEqual(["manga"]);
    expect(removableTags(screen)).toEqual(["manga"]);
  });

  it("S12 Tags from the card of an ISBN, an ouvrage already there", async () => {
    // Given
    const tags = new FakeTagsApi()
      .readerHasPut(["manga"], romanceDawn)
      .anotherReaderHasPut(["pirates"], romanceDawn);
    const screen = open("/isbn", {
      catalogue: [romanceDawn],
      tags,
      lookup: {
        outcome: "found",
        id: romanceDawn.id,
        edition: onePiece1,
        copies: romanceDawn.copies,
        covers: [],
        tags: [
          { name: "manga", mine: true },
          { name: "pirates", mine: false },
        ],
        readings: { mine: null, others: [] },
      },
    });

    // When
    await ask(screen, "9782723488525");

    // Then
    await screen.findByText("Romance dawn");
    await waitFor(() =>
      expect(shownTags(screen)).toEqual(["manga", "pirates"]),
    );
    expect(removableTags(screen)).toEqual(["manga"]);
    plus(screen);
  });

  it("S12 Tags from the card of an ISBN, a tag put after an add", async () => {
    // Given
    const tags = new FakeTagsApi();
    const [copy] = romanceDawn.copies;
    const screen = open("/isbn", {
      catalogue: [romanceDawn],
      tags,
      lookup: [
        {
          outcome: "found",
          id: null,
          edition: onePiece1,
          copies: [],
          covers: [],
          tags: [],
          readings: { mine: null, others: [] },
        },
        {
          outcome: "found",
          id: romanceDawn.id,
          edition: onePiece1,
          copies: [copy],
          covers: [],
          tags: [],
          readings: { mine: null, others: [] },
        },
      ],
      add: new FakeBookshelfApi({
        outcome: "added",
        copy,
        editionId: romanceDawn.id,
        readings: { mine: null, others: [] },
        tags: [],
      }),
    });
    await ask(screen, "9782723488525");
    await fireEvent.click(
      await screen.findByRole("button", { name: "Ajouter à ma bibliothèque" }),
    );
    await screen.findByText("Dans Bibliothèque de Léa");

    // When
    await fireEvent.click(
      await screen.findByRole("button", { name: "Ajouter un tag" }),
    );
    await fireEvent.input(field(screen), { target: { value: "à prêter" } });
    await fireEvent.click(
      screen.getByRole("button", { name: "Ajouter le tag" }),
    );

    // Then
    await waitFor(() => expect(removableTags(screen)).toEqual(["à prêter"]));
    expect(tags.asked).toEqual([
      { editionId: romanceDawn.id, names: ["à prêter"] },
    ]);
    app.unmount();
    const page = await theEditionOpen(romanceDawn, tags);
    await waitFor(() => expect(removableTags(page)).toEqual(["à prêter"]));
  });

  it("S12 Tags from the card of an ISBN, the card with no copy", async () => {
    // Given
    const tags = new FakeTagsApi()
      .readerHasPut(["manga"], romanceDawn)
      .anotherReaderHasPut(["pirates"], romanceDawn);
    const screen = open("/isbn", {
      catalogue: [],
      tags,
      lookup: {
        outcome: "found",
        id: romanceDawn.id,
        edition: onePiece1,
        copies: [],
        covers: [],
        tags: [],
        readings: { mine: null, others: [] },
      },
    });

    // When
    await ask(screen, "9782723488525");

    // Then
    await screen.findByText("Romance dawn");
    await screen.findByText("Dans aucune de vos bibliothèques");
    expect(screen.queryByText("Tags")).toBeNull();
    expect(screen.queryByRole("button", { name: "Ajouter un tag" })).toBeNull();
    expect(shownTags(screen)).toEqual([]);
  });

  it("S10 The catalogue narrowed to a tag, a tag tapped", async () => {
    // Given
    const tags = new FakeTagsApi()
      .readerHasPut(["manga", "à prêter"], romanceDawn)
      .anotherReaderHasPut(["à prêter"], asterixLeGaulois);
    const screen = open(`/catalogue/ouvrages/${romanceDawn.id}`, {
      catalogue: editions,
      tags,
    });
    await waitFor(() =>
      expect(shownTags(screen)).toEqual(["à prêter", "manga"]),
    );

    // When
    await fireEvent.click(screen.getByRole("link", { name: "à prêter" }));

    // Then
    await screen.findByText("Tag\u00a0: à prêter", {
      normalizer: (text) => text,
    });
    await waitFor(() =>
      expect(shownEditions(screen)).toEqual([
        "Astérix le Gaulois",
        "Romance dawn",
      ]),
    );
    expect(window.location.pathname).toBe("/catalogue");
    expect(new URLSearchParams(window.location.search).get("tag")).toBe(
      "à prêter",
    );
    screen.getByText("Parcourir le catalogue");
    expect(screen.queryByRole("searchbox")).toBeNull();
    expect(
      screen.queryByRole("navigation", { name: "Vue du catalogue" }),
    ).toBeNull();
  });

  it("S10 The catalogue narrowed to a tag, the cross", async () => {
    // Given
    const tags = new FakeTagsApi().readerHasPut(["manga"], romanceDawn);
    const screen = open("/catalogue?tag=manga", { catalogue: editions, tags });
    await screen.findByText("Tag\u00a0: manga", { normalizer: (text) => text });
    await waitFor(() =>
      expect(shownEditions(screen)).toEqual(["Romance dawn"]),
    );

    // When
    await fireEvent.click(
      screen.getByRole("button", { name: "Tous les ouvrages" }),
    );

    // Then
    await waitFor(() =>
      expect(shownEditions(screen)).toEqual(editions.map(({ title }) => title)),
    );
    expect(
      screen.queryByText("Tag\u00a0: manga", { normalizer: (text) => text }),
    ).toBeNull();
    expect(window.location.pathname).toBe("/catalogue");
    expect(window.location.search).toBe("");
    screen.getByRole("searchbox");
  });

  it("S10 The catalogue narrowed to a tag, none carrying it", async () => {
    // Given
    const tags = new FakeTagsApi().readerHasPut(["pirates"], romanceDawn);

    // When
    const screen = open("/catalogue?tag=manga", { catalogue: editions, tags });

    // Then
    await screen.findByText("Aucun ouvrage ne correspond à « manga ».");
    screen.getByText("Tag\u00a0: manga", { normalizer: (text) => text });
    expect(shownEditions(screen)).toEqual([]);
  });

  it.each([
    { reads: "empty", tag: "%20" },
    { reads: "over 30 characters", tag: "a".repeat(31) },
  ])(
    "S10 The catalogue narrowed to a tag, a `?tag=` that is not a name, $reads",
    async ({ tag }) => {
      // Given
      const tags = new FakeTagsApi().readerHasPut(["manga"], romanceDawn);

      // When
      const screen = open(`/catalogue?tag=${tag}`, {
        catalogue: editions,
        tags,
      });

      // Then
      await waitFor(() =>
        expect(shownEditions(screen)).toEqual(
          editions.map(({ title }) => title),
        ),
      );
      expect(
        screen.queryByText(/^Tag\u00a0: /, { normalizer: (text) => text }),
      ).toBeNull();
      screen.getByRole("searchbox");
    },
  );

  async function theEditionOpen(edition: Edition, tags: FakeTagsApi) {
    const screen = open(`/catalogue/ouvrages/${edition.id}`, {
      catalogue: [edition],
      tags,
    });
    await screen.findByRole("heading", { level: 1, name: edition.title });
    await screen.findByText("Tags");
    return screen;
  }

  function open(
    path: string,
    world: {
      catalogue: Edition[];
      tags: FakeTagsApi;
      lookup?: IsbnAnswer | IsbnAnswer[];
      add?: BookshelfApi;
    },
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
    const readings = new FakeReadingsApi();
    app = createLibrisApp(
      {
        meApi: new FakeMeApi(lea),
        isbnApi: new FakeIsbnApi(
          world.lookup ?? { outcome: "problem", type: "/problems/not-found" },
        ),
        bookshelfApi:
          world.add ??
          new FakeBookshelfApi(new Error("no add in this scenario")),
        barcodeScanner: new FakeBarcodeScanner(false),
        appUpdate: new FakeAppUpdate(),
        catalogueApi: new FakeCatalogueApi(
          [{ editions: world.catalogue, next: null }],
          world.catalogue.map((edition) => ({ outcome: "found", edition })),
          readings,
          world.tags,
        ),
        bookshelvesApi: new FakeBookshelvesApi({
          readerBookshelves: [{ ...bibliothequeDeLea, role: "OWNER" }],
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
        tagsApi: world.tags,
      },
      "sha-abc1234",
    );
    app.mount(host);
    return within(host);
  }

  async function ask(screen: Screen, isbn: string) {
    await fireEvent.input(screen.getByRole("textbox", { name: "ISBN" }), {
      target: { value: isbn },
    });
    await fireEvent.click(screen.getByRole("button", { name: "Chercher" }));
  }

  function plus(screen: Screen) {
    return screen.getByRole("button", { name: "Ajouter un tag" });
  }

  function field(screen: Screen) {
    return screen.getByRole<HTMLInputElement>("textbox", {
      name: "Ajouter un tag",
    });
  }

  function suggestions(screen: Screen) {
    return screen
      .queryAllByRole("button")
      .map((button) => button.textContent.trim())
      .filter((name) => knownNames.includes(name));
  }

  function shownEditions(screen: Screen) {
    return screen
      .queryAllByRole("listitem")
      .map(
        (row) =>
          editions.find(({ title }) => within(row).queryByText(title) !== null)
            ?.title,
      )
      .filter((title) => title !== undefined);
  }

  function shownTags(screen: Screen) {
    const list = screen.queryByRole("list", { name: "Tags" });
    if (list === null) return [];
    return within(list)
      .getAllByRole("link")
      .map((tag) => tag.textContent.trim());
  }

  function removableTags(screen: Screen) {
    return screen
      .queryAllByRole("button", { name: /^Retirer le tag / })
      .map((cross) =>
        cross.getAttribute("aria-label")?.replace("Retirer le tag ", ""),
      );
  }
});
