import {
  fireEvent,
  queries,
  waitFor,
  within,
  type BoundFunctions,
} from "@testing-library/dom";
import { flushPromises } from "@vue/test-utils";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { App } from "vue";
import type { AddAnswer } from "../application/BookshelfApi";
import { createLibrisApp } from "../createLibrisApp";
import type { Copy } from "../domain/Copy";
import type { CurrentReader } from "../domain/CurrentReader";
import type { Edition } from "../domain/Edition";
import type { Reader } from "../domain/Reader";
import type { ScannedEdition } from "../domain/ScannedEdition";
import type { EditionWishes, ReaderWish } from "../domain/Wish";
import { onePiece1 } from "../fixture/EditionPreviews";
import {
  asterixLeGaulois,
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
import { FakePhoneCamera } from "../fixture/FakePhoneCamera";
import { FakePhotoScanApi } from "../fixture/FakePhotoScanApi";
import { FakeReadersApi } from "../fixture/FakeReadersApi";
import { FakeReadingsApi } from "../fixture/FakeReadingsApi";
import { FakeSearchApi } from "../fixture/FakeSearchApi";
import { FakeSeriesApi } from "../fixture/FakeSeriesApi";
import { FakeTagsApi } from "../fixture/FakeTagsApi";
import { FakeWishesApi } from "../fixture/FakeWishesApi";
import { later } from "../fixture/later";
import { chloe, lea } from "../fixture/Readers";

type Screen = BoundFunctions<typeof queries>;

const camille: Reader = {
  id: "0199c0de-1000-7000-8000-000000000003",
  displayName: "Camille",
};

const david: Reader = {
  id: "0199c0de-1000-7000-8000-000000000004",
  displayName: "David",
};

const [leasCopy] = romanceDawn.copies;

const romanceDawnWithNoCopy: Edition = {
  ...romanceDawn,
  isbn13: "9782723488525",
  copies: [],
};

const romanceDawnWithACopy: Edition = {
  ...romanceDawnWithNoCopy,
  copies: [leasCopy],
};

const asterixWithNoCopy: Edition = { ...asterixLeGaulois, copies: [] };

const lePetitPrinceWithNoCopy: Edition = { ...lePetitPrince, copies: [] };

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

const leCadeauDeCesarWithNoCopy: Edition = {
  ...asterixWithNoCopy,
  id: "7b2e3d4c-5a6b-4f70-8c81-2d3e4f5a6b7c",
  title: "Le Cadeau de César",
  series: { name: "Astérix", volumeNumber: 21 },
};

const today = new Date(2026, 11, 30, 12);

const add = "Ajouter à Bibliothèque de Léa";
const wish = "Ajouter à mes souhaits";
const takeBack = "Retirer de mes souhaits";
const question = "Vous avez déjà cet ouvrage. L'ajouter à vos souhaits ?";
const noCopy = "Dans aucune de vos bibliothèques";
const saveFailed =
  "Erreur lors de l'enregistrement, veuillez réessayer plus tard.";
const loadFailed = "Erreur lors du chargement, veuillez réessayer plus tard.";

describe("Wish list", () => {
  const host = document.createElement("div");
  let app: App;

  beforeEach(() => {
    document.body.append(host);
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(today);
  });

  afterEach(() => {
    app.unmount();
    host.remove();
    window.history.replaceState(null, "", "/");
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it("S1 A reader wishes an ouvrage Libris holds, from the lookup's card", async () => {
    // Given
    const wishes = new FakeWishesApi(lea).theWishStores(romanceDawnWithNoCopy);
    const screen = await theCardOf({ id: romanceDawnWithNoCopy.id }, wishes);

    // When
    await fireEvent.click(screen.getByRole("button", { name: wish }));

    // Then
    await wished(screen);
    expect(wishLine(screen)).toBe("Dans mes souhaits");
    screen.getByText(noCopy);
    expect(wishes.asked).toMatchObject([{ wishEdition: onePiece1 }]);
  });

  it("S1 A reader wishes an ouvrage Libris holds, from the ouvrage's page reached through another reader's wish", async () => {
    // Given
    const wishes = new FakeWishesApi(lea).anotherReaderHasWished(
      romanceDawnWithNoCopy,
      [by(camille, daysAgo(3))],
    );
    const screen = await thePageOf(romanceDawnWithNoCopy, wishes);

    // When
    await fireEvent.click(screen.getByRole("button", { name: wish }));

    // Then
    await wished(screen);
    expect(wishLine(screen)).toBe("Souhaité par Camille et moi");
    screen.getByText(noCopy);
    expect(wishes.asked).toEqual([{ wish: romanceDawnWithNoCopy.id }]);
  });

  it("S2 A reader wishes an ouvrage Libris does not hold, from the card of an ISBN", async () => {
    // Given
    const wishes = new FakeWishesApi(lea).theWishStores(romanceDawnWithNoCopy);
    const screen = await theCardOf({ id: null }, wishes);

    // When
    await fireEvent.click(screen.getByRole("button", { name: wish }));

    // Then
    await wished(screen);
    screen.getByRole("heading", { name: "Romance dawn" });
    screen.getByText(noCopy);
    expect(wishLine(screen)).toBe("Dans mes souhaits");
    expect(wishes.asked).toMatchObject([{ wishEdition: onePiece1 }]);
  });

  it("S2 A reader wishes an ouvrage Libris does not hold, from the form, the fields as corrected", async () => {
    // Given
    const wishes = new FakeWishesApi(lea).theWishStores({
      ...romanceDawnWithNoCopy,
      title: "Romance Dawn",
    });
    const screen = await theCardOf({ id: null }, wishes);
    await fireEvent.click(screen.getByRole("button", { name: "Modifier" }));
    await fill(screen, "Titre", "Romance Dawn");

    // When
    await fireEvent.click(screen.getByRole("button", { name: wish }));

    // Then
    await wished(screen);
    screen.getByRole("heading", { name: "Romance Dawn" });
    screen.getByText(noCopy);
    expect(screen.queryByLabelText("Titre")).toBeNull();
    expect(wishes.asked).toMatchObject([
      { wishEdition: { ...onePiece1, title: "Romance Dawn" } },
    ]);
  });

  it("S2 A reader wishes an ouvrage Libris does not hold, from a form with no ISBN", async () => {
    // Given
    const wishes = new FakeWishesApi(lea).theWishStores(
      leCadeauDeCesarWithNoCopy,
    );
    const screen = await theFormOfPhotosWithNoIsbn(wishes);

    // When
    await fireEvent.click(screen.getByRole("button", { name: wish }));

    // Then
    await wished(screen);
    screen.getByRole("heading", { name: "Le Cadeau de César" });
    screen.getByText(noCopy);
    expect(screen.queryByLabelText("Titre")).toBeNull();
    expect(wishes.asked).toMatchObject([
      { wishEdition: { isbn13: null, title: "Le Cadeau de César" } },
    ]);
  });

  it("S4 The reader takes their wish back, from the lookup's card", async () => {
    // Given
    const wishes = new FakeWishesApi(lea).readerHasWished(
      romanceDawnWithNoCopy,
      daysAgo(1),
    );
    const screen = await theCardOf(
      {
        id: romanceDawnWithNoCopy.id,
        wishes: {
          mine: { wishedAt: daysAgo(1) },
          others: [by(camille, daysAgo(3))],
        },
      },
      wishes,
    );

    // When
    await fireEvent.click(screen.getByRole("button", { name: takeBack }));

    // Then
    await notWished(screen);
    expect(wishLine(screen)).toBe("Souhaité par Camille");
    expect(screen.queryByText(question)).toBeNull();
    screen.getByRole("heading", { name: "Romance dawn" });
    expect(wishes.asked).toEqual([{ takeBack: romanceDawnWithNoCopy.id }]);
  });

  it("S4 The reader takes their wish back, from the ouvrage's page", async () => {
    // Given
    const wishes = new FakeWishesApi(lea).readerHasWished(
      romanceDawnWithNoCopy,
      daysAgo(1),
    );
    const screen = await thePageOf(romanceDawnWithNoCopy, wishes);

    // When
    await fireEvent.click(screen.getByRole("button", { name: takeBack }));

    // Then
    await notWished(screen);
    expect(wishLine(screen)).toBeNull();
    expect(screen.queryByText(question)).toBeNull();
    screen.getByRole("heading", { level: 1, name: "Romance dawn" });
    expect(wishes.asked).toEqual([{ takeBack: romanceDawnWithNoCopy.id }]);
  });

  it("S5 Wishing an ouvrage of the catalogue asks first, the check", async () => {
    // Given
    const wishes = new FakeWishesApi(lea).theWishStores(romanceDawnWithACopy);
    const screen = await theCardOf(
      { id: romanceDawnWithACopy.id, copies: [leasCopy] },
      wishes,
    );

    // When
    await fireEvent.click(screen.getByRole("button", { name: wish }));

    // Then
    await screen.findByText(question);
    expect(screen.queryByRole("button", { name: add })).toBeNull();
    expect(wishes.asked).toEqual([]);

    // When
    await fireEvent.click(screen.getByRole("button", { name: wish }));

    // Then
    await wished(screen);
    screen.getByRole("button", { name: add });
    expect(screen.queryByText(question)).toBeNull();
    expect(wishes.asked).toMatchObject([{ wishEdition: onePiece1 }]);
  });

  it("S5 Wishing an ouvrage of the catalogue asks first, the cross", async () => {
    // Given
    const wishes = new FakeWishesApi(lea).theWishStores(romanceDawnWithACopy);
    const screen = await theCardOf(
      { id: romanceDawnWithACopy.id, copies: [leasCopy] },
      wishes,
    );
    await fireEvent.click(screen.getByRole("button", { name: wish }));
    await screen.findByText(question);

    // When
    await fireEvent.click(screen.getByRole("button", { name: "Annuler" }));

    // Then
    await notWished(screen);
    screen.getByRole("button", { name: add });
    expect(screen.queryByText(question)).toBeNull();
    expect(wishLine(screen)).toBeNull();
    expect(wishes.asked).toEqual([]);
  });

  it.skip("S6 A wish ends when its reader adds a copy", async () => {
    // Given
    const wishes = new FakeWishesApi(lea);
    const isbn = theLookupAnswers({
      id: romanceDawnWithNoCopy.id,
      wishes: {
        mine: { wishedAt: daysAgo(1) },
        others: [by(camille, daysAgo(3))],
      },
    });
    const screen = open({
      isbn,
      wishes,
      add: theAddAnswers({ mine: null, others: [by(camille, daysAgo(3))] }),
    });
    await ask(screen, "9782723488525");
    await screen.findByRole("button", { name: takeBack });

    // When
    await fireEvent.click(screen.getByRole("button", { name: add }));

    // Then
    await screen.findByText("Dans Bibliothèque de Léa");
    await notWished(screen);
    expect(wishLine(screen)).toBe("Souhaité par Camille");
    expect(wishes.asked).toEqual([]);
    expect(isbn.asked).toEqual(["9782723488525"]);
  });

  it.skip("S7 A wish becomes a copy from the ouvrage's page", async () => {
    // Given
    const others = [by(camille, daysAgo(3))];
    const wishes = new FakeWishesApi(lea)
      .readerHasWished(asterixWithNoCopy, daysAgo(1))
      .anotherReaderHasWished(asterixWithNoCopy, others);
    const adds = theAddAnswers({ mine: null, others }, asterixWithNoCopy.id);
    const screen = await thePageOf(asterixWithNoCopy, wishes, adds);

    // When
    await fireEvent.click(screen.getByRole("button", { name: add }));

    // Then
    await screen.findByText("Dans Bibliothèque de Léa");
    expect(wishLine(screen)).toBe("Souhaité par Camille");
    expect(screen.queryByRole("button", { name: add })).toBeNull();
    expect(screen.queryByRole("button", { name: wish })).toBeNull();
    expect(screen.queryByRole("button", { name: takeBack })).toBeNull();
    expect(adds.askedHeld).toEqual([
      {
        bookshelfId: lea.defaultBookshelf.id,
        editionId: asterixWithNoCopy.id,
      },
    ]);
    expect(adds.asked).toEqual([]);
  });

  it.each([
    { case: "nobody", mine: false, others: [], line: null },
    {
      case: "the reader alone",
      mine: true,
      others: [],
      line: "Dans mes souhaits",
    },
    {
      case: "Camille",
      mine: false,
      others: [camille],
      line: "Souhaité par Camille",
    },
    {
      case: "Camille and David",
      mine: false,
      others: [david, camille],
      line: "Souhaité par Camille et David",
    },
    {
      case: "Camille and the reader",
      mine: true,
      others: [camille],
      line: "Souhaité par Camille et moi",
    },
    {
      case: "Camille, David and the reader",
      mine: true,
      others: [david, camille],
      line: "Souhaité par Camille, David et moi",
    },
  ])(
    "S8 The card names who wishes the ouvrage, $case",
    async ({ mine, others, line }) => {
      // Given
      const isbn = theLookupAnswers({
        id: romanceDawnWithNoCopy.id,
        wishes: {
          mine: mine ? { wishedAt: daysAgo(1) } : null,
          others: others.map((reader) => by(reader, daysAgo(2))),
        },
      });
      const screen = open({ isbn, wishes: new FakeWishesApi(lea) });

      // When
      await ask(screen, "9782723488525");

      // Then
      await screen.findByText(noCopy);
      expect(wishLine(screen)).toBe(line);
    },
  );

  it.skip("S10 The ouvrage's page opens through a wish, the page", async () => {
    // Given
    const wishes = new FakeWishesApi(lea).anotherReaderHasWished(
      romanceDawnWithNoCopy,
      [by(camille, daysAgo(3))],
    );

    // When
    const screen = await thePageOf(romanceDawnWithNoCopy, wishes);

    // Then
    screen.getByText(noCopy);
    expect(wishLine(screen)).toBe("Souhaité par Camille");
    screen.getByRole("button", { name: "Modifier" });
    screen.getByRole("button", { name: add });
    screen.getByRole("button", { name: wish });
    expect(
      screen.queryByRole("group", { name: "État de lecture" }),
    ).toBeNull();
    expect(screen.queryByRole("list", { name: "Tags" })).toBeNull();
  });

  it.skip("S10 The ouvrage's page opens through a wish, its form", async () => {
    // Given
    const wishes = new FakeWishesApi(lea).anotherReaderHasWished(
      romanceDawnWithNoCopy,
      [by(camille, daysAgo(3))],
    );
    const screen = await thePageOf(romanceDawnWithNoCopy, wishes);

    // When
    await fireEvent.click(screen.getByRole("button", { name: "Modifier" }));

    // Then
    await screen.findByLabelText("Titre");
    screen.getByRole("button", { name: "Enregistrer" });
    expect(screen.queryByRole("button", { name: add })).toBeNull();
    expect(screen.queryByRole("button", { name: wish })).toBeNull();

    // When
    await fireEvent.click(
      screen.getByRole("button", { name: "Annuler les modifications" }),
    );

    // Then
    await screen.findByRole("button", { name: add });
    screen.getByRole("button", { name: wish });
    expect(screen.queryByRole("button", { name: "Enregistrer" })).toBeNull();
  });

  it("S11 The wishes of everyone newest first", async () => {
    // Given
    const wishes = theFamilyWishes();

    // When
    const screen = open({ path: "/wishes", wishes });

    // Then
    await screen.findByRole("heading", { level: 1, name: "Souhaits" });
    await waitFor(() =>
      expect(rows(screen).map(said)).toEqual([
        expect.stringContaining("Romance dawn"),
        expect.stringContaining("Le Petit Prince"),
        expect.stringContaining("Astérix le Gaulois"),
      ]),
    );
    const [first, second, third] = rows(screen).map(said);
    expect(first).toContain("Camille et moi · aujourd'hui");
    expect(second).toContain("Camille · hier");
    expect(third).toContain("David · il y a 2 jours");
  });

  it("S12 The reader chooses whose wishes show, Camille", async () => {
    // Given
    const screen = await theWishesOf("/wishes", theFamilyWishes());

    // When
    await fireEvent.click(readersLine(screen));

    // Then
    expect(choices(screen)).toEqual([
      "Tous les lecteurs",
      "Moi",
      "Camille",
      "David",
    ]);
    expect(chosen(screen)).toEqual(["Tous les lecteurs"]);

    // When
    await fireEvent.click(choice(screen, "Camille"));

    // Then
    await waitFor(() => expect(rows(screen)).toHaveLength(2));
    expect(readersLine(screen).textContent).toContain("Camille");
    expect(screen.queryByRole("radiogroup", { name: "Lecteur" })).toBeNull();
    const [first, second] = rows(screen).map(said);
    expect(first).toContain("Le Petit Prince");
    expect(first).toContain("Camille · hier");
    expect(second).toContain("Romance dawn");
    expect(second).toContain("Camille et moi · il y a 3 jours");
    expect(window.location.search).toBe(`?reader=${camille.id}`);
  });

  it("S12 The reader chooses whose wishes show, Moi", async () => {
    // Given
    const screen = await theWishesOf("/wishes", theFamilyWishes());
    await fireEvent.click(readersLine(screen));

    // When
    await fireEvent.click(choice(screen, "Moi"));

    // Then
    await waitFor(() => expect(rows(screen)).toHaveLength(1));
    expect(readersLine(screen).textContent).toContain("Moi");
    const [only] = rows(screen).map(said);
    expect(only).toContain("Romance dawn");
    expect(only).toContain("Camille et moi · aujourd'hui");
    expect(window.location.search).toBe(`?reader=${lea.id}`);
  });

  it("S12 The reader chooses whose wishes show, back to Tous les lecteurs", async () => {
    // Given
    const screen = await theWishesOf(
      `/wishes?reader=${camille.id}`,
      theFamilyWishes(),
    );
    expect(rows(screen)).toHaveLength(2);
    await fireEvent.click(readersLine(screen));

    // When
    await fireEvent.click(choice(screen, "Tous les lecteurs"));

    // Then
    await waitFor(() => expect(rows(screen)).toHaveLength(3));
    expect(readersLine(screen).textContent).toContain("Tous les lecteurs");
    expect(window.location.search).toBe("");
  });

  it("S12 The reader chooses whose wishes show, the tab tapped again", async () => {
    // Given
    const screen = await theWishesOf(
      `/wishes?reader=${camille.id}`,
      theFamilyWishes(),
    );
    expect(readersLine(screen).textContent).toContain("Camille");

    // When
    await fireEvent.click(screen.getByRole("link", { name: "Souhaits" }));

    // Then
    await waitFor(() => expect(rows(screen)).toHaveLength(3));
    expect(readersLine(screen).textContent).toContain("Tous les lecteurs");
    expect(window.location.search).toBe("");
  });

  it("S13 A row says the ouvrage is in the catalogue", async () => {
    // Given
    const wishes = new FakeWishesApi(lea)
      .sharingReadersAre([camille])
      .anotherReaderHasWished(romanceDawnWithACopy, [by(camille, today)])
      .anotherReaderHasWished(lePetitPrinceWithNoCopy, [
        by(camille, daysAgo(1)),
      ]);

    // When
    const screen = await theWishesOf("/wishes", wishes);

    // Then
    const [first, second] = rows(screen).map(said);
    expect(first).toContain("Romance dawn");
    expect(first).toContain("Dans Bibliothèque de Léa");
    expect(second).toContain("Le Petit Prince");
    expect(second).not.toContain("Dans ");
  });

  it.skip.each([
    {
      case: "no copy of the reader's",
      edition: romanceDawnWithNoCopy,
      mine: false,
      shown: [add, wish],
    },
    {
      case: "a copy and the reader's wish",
      edition: romanceDawnWithACopy,
      mine: true,
      shown: [takeBack],
    },
    {
      case: "a copy and no wish of the reader's",
      edition: romanceDawnWithACopy,
      mine: false,
      shown: [],
    },
  ])(
    "S14 A row opens the ouvrage's page, $case",
    async ({ edition, mine, shown }) => {
      // Given
      const wishes = new FakeWishesApi(lea)
        .sharingReadersAre([camille])
        .anotherReaderHasWished(edition, [by(camille, daysAgo(3))]);
      if (mine) wishes.readerHasWished(edition, daysAgo(1));
      const screen = await theWishesOf("/wishes", wishes, edition);

      // When
      await fireEvent.click(screen.getByRole("link", { name: /Romance dawn/ }));

      // Then
      await screen.findByRole("heading", { level: 1, name: "Romance dawn" });
      expect(window.location.pathname).toBe(`/wishes/editions/${edition.id}`);
      expect(
        screen
          .getByRole("link", { name: "Souhaits" })
          .getAttribute("aria-current"),
      ).toBe("page");
      await waitFor(() => expect(lineOfButtons(screen)).toEqual(shown));
    },
  );

  it.each([
    {
      case: "everyone",
      address: "/wishes",
      sentence:
        "Les souhaits des lecteurs de vos bibliothèques apparaîtront ici.",
    },
    {
      case: "Moi",
      address: `/wishes?reader=${lea.id}`,
      sentence: "Vos souhaits apparaîtront ici.",
    },
    {
      case: "Camille",
      address: `/wishes?reader=${camille.id}`,
      sentence: "Les souhaits de Camille apparaîtront ici.",
    },
  ])("S15 No wish to show, $case", async ({ address, sentence }) => {
    // Given
    const wishes = new FakeWishesApi(lea).sharingReadersAre([camille]);

    // When
    const screen = open({ path: address, wishes });

    // Then
    await screen.findByText(sentence);
    readersLine(screen);
    expect(rows(screen)).toEqual([]);
  });

  it("S16 Libris does not answer, the wishes' page", async () => {
    // Given
    const wishes = theFamilyWishes().doesNotAnswer();

    // When
    const screen = open({ path: "/wishes", wishes });

    // Then
    await screen.findByText(loadFailed);
    screen.getByRole("heading", { level: 1, name: "Souhaits" });
    expect(screen.queryByRole("button", { name: "Lecteur" })).toBeNull();
    expect(rows(screen)).toEqual([]);
  });

  it.skip("S16 Libris does not answer, a wish", async () => {
    // Given
    const wishes = new FakeWishesApi(lea).doesNotAnswer();
    const screen = await theCardOf({ id: romanceDawnWithNoCopy.id }, wishes);

    // When
    await fireEvent.click(screen.getByRole("button", { name: wish }));

    // Then
    await screen.findByText(saveFailed);
    await notWished(screen);
    screen.getByRole("button", { name: add });
    expect(wishLine(screen)).toBeNull();
  });

  it.skip("S16 Libris does not answer, a wish taken back", async () => {
    // Given
    const wishes = new FakeWishesApi(lea).doesNotAnswer();
    const screen = await theCardOf(
      {
        id: romanceDawnWithNoCopy.id,
        wishes: { mine: { wishedAt: daysAgo(1) }, others: [] },
      },
      wishes,
    );

    // When
    await fireEvent.click(screen.getByRole("button", { name: takeBack }));

    // Then
    await screen.findByText(saveFailed);
    await wished(screen);
    expect(wishLine(screen)).toBe("Dans mes souhaits");
  });

  it.skip("S17 Nothing starts while a wish is sent, a wish on its way", async () => {
    // Given
    const wishes = new FakeWishesApi(lea)
      .theWishStores(romanceDawnWithNoCopy)
      .answersAfter(later<void>().answer);
    const isbn = theLookupAnswers({ id: romanceDawnWithNoCopy.id });
    const adds = theAddAnswers({ mine: null, others: [] });
    const screen = open({ isbn, wishes, add: adds });
    await ask(screen, "9782723488525");
    const square = await screen.findByRole("button", { name: wish });
    await fireEvent.click(square);
    await flushPromises();

    // When
    await fireEvent.click(square);
    await fireEvent.click(screen.getByRole("button", { name: add }));
    await ask(screen, "9782723489898");
    await flushPromises();

    // Then
    expect(wishes.asked).toHaveLength(1);
    expect(adds.asked).toEqual([]);
    expect(isbn.asked).toEqual(["9782723488525"]);
    screen.getByRole("heading", { name: "Romance dawn" });
  });

  it.skip("S17 Nothing starts while a wish is sent, an add on its way", async () => {
    // Given
    const wishes = new FakeWishesApi(lea).theWishStores(romanceDawnWithNoCopy);
    const screen = open({
      isbn: theLookupAnswers({ id: romanceDawnWithNoCopy.id }),
      wishes,
      add: new FakeBookshelfApi(later<AddAnswer>().answer),
    });
    await ask(screen, "9782723488525");
    await fireEvent.click(await screen.findByRole("button", { name: add }));
    await screen.findByRole("button", { name: "Ajout en cours…" });

    // When
    await fireEvent.click(screen.getByRole("button", { name: wish }));
    await flushPromises();

    // Then
    expect(wishes.asked).toEqual([]);
    expect(screen.queryByText(question)).toBeNull();
    screen.getByRole("button", { name: "Ajout en cours…" });
  });

  it("S19 The add names the default bookshelf", async () => {
    // Given
    const screen = open({
      me: chloe,
      isbn: theLookupAnswers({ id: null }),
      wishes: new FakeWishesApi(chloe),
    });

    // When
    await ask(screen, "9782723488525");

    // Then
    const button = await screen.findByRole("button", {
      name: "Ajouter à Bibliothèque de Chloé",
    });
    expect(button.textContent.trim()).toBe("Bibliothèque de Chloé");
  });

  it.skip("S20 A wish from the lookup and what follows it are one ouvrage, the add", async () => {
    // Given
    const wishes = new FakeWishesApi(lea).theWishStores(
      leCadeauDeCesarWithNoCopy,
    );
    const adds = theAddAnswers(
      { mine: null, others: [] },
      leCadeauDeCesarWithNoCopy.id,
    );
    const screen = await theFormOfPhotosWithNoIsbn(wishes, adds);
    await fireEvent.click(screen.getByRole("button", { name: wish }));
    await wished(screen);

    // When
    await fireEvent.click(screen.getByRole("button", { name: add }));

    // Then
    await screen.findByText("Dans Bibliothèque de Léa");
    await notWished(screen);
    expect(adds.askedHeld).toEqual([
      {
        bookshelfId: lea.defaultBookshelf.id,
        editionId: leCadeauDeCesarWithNoCopy.id,
      },
    ]);
    expect(adds.asked).toEqual([]);
  });

  it.skip("S20 A wish from the lookup and what follows it are one ouvrage, the wish taken back then made again", async () => {
    // Given
    const wishes = new FakeWishesApi(lea).theWishStores(
      leCadeauDeCesarWithNoCopy,
    );
    const screen = await theFormOfPhotosWithNoIsbn(wishes);
    await fireEvent.click(screen.getByRole("button", { name: wish }));
    await wished(screen);
    await fireEvent.click(screen.getByRole("button", { name: takeBack }));
    await notWished(screen);

    // When
    await fireEvent.click(screen.getByRole("button", { name: wish }));

    // Then
    await wished(screen);
    expect(wishLine(screen)).toBe("Dans mes souhaits");
    expect(wishes.asked).toMatchObject([
      { wishEdition: { isbn13: null, title: "Le Cadeau de César" } },
      { takeBack: leCadeauDeCesarWithNoCopy.id },
      { wish: leCadeauDeCesarWithNoCopy.id },
    ]);
  });

  it.skip("S20 A wish from the lookup and what follows it are one ouvrage, the wish after an add", async () => {
    // Given
    const wishes = new FakeWishesApi(lea);
    const adds = theAddAnswers(
      { mine: null, others: [] },
      leCadeauDeCesarWithNoCopy.id,
    );
    const screen = await theFormOfPhotosWithNoIsbn(wishes, adds);
    await fireEvent.click(screen.getByRole("button", { name: add }));
    await screen.findByText("Dans Bibliothèque de Léa");
    await fireEvent.click(screen.getByRole("button", { name: wish }));
    await screen.findByText(question);

    // When
    await fireEvent.click(screen.getByRole("button", { name: wish }));

    // Then
    await wished(screen);
    expect(wishes.asked).toEqual([{ wish: leCadeauDeCesarWithNoCopy.id }]);
  });

  it.skip("S20 A wish from the lookup and what follows it are one ouvrage, the add after an add", async () => {
    // Given
    const adds = theAddAnswers(
      { mine: null, others: [] },
      leCadeauDeCesarWithNoCopy.id,
    );
    const screen = await theFormOfPhotosWithNoIsbn(
      new FakeWishesApi(lea),
      adds,
    );
    await fireEvent.click(screen.getByRole("button", { name: add }));
    await screen.findByText("Dans Bibliothèque de Léa");

    // When
    await fireEvent.click(screen.getByRole("button", { name: add }));

    // Then
    await waitFor(() =>
      expect(adds.askedHeld).toEqual([
        {
          bookshelfId: lea.defaultBookshelf.id,
          editionId: leCadeauDeCesarWithNoCopy.id,
        },
      ]),
    );
    expect(adds.asked).toHaveLength(1);
  });

  it.skip("S20 A wish from the lookup and what follows it are one ouvrage, the pencil", async () => {
    // Given
    const wishes = new FakeWishesApi(lea).theWishStores(romanceDawnWithNoCopy);
    const screen = await theCardOf({ id: null }, wishes);
    screen.getByRole("button", { name: "Modifier" });

    // When
    await fireEvent.click(screen.getByRole("button", { name: wish }));

    // Then
    await wished(screen);
    expect(screen.queryByRole("button", { name: "Modifier" })).toBeNull();
  });

  function theFamilyWishes() {
    return new FakeWishesApi(lea)
      .sharingReadersAre([camille, david])
      .readerHasWished(romanceDawnWithNoCopy, today)
      .anotherReaderHasWished(romanceDawnWithNoCopy, [by(camille, daysAgo(3))])
      .anotherReaderHasWished(lePetitPrinceWithNoCopy, [
        by(camille, daysAgo(1)),
      ])
      .anotherReaderHasWished(asterixWithNoCopy, [by(david, daysAgo(2))]);
  }

  function theLookupAnswers(given: {
    id: string | null;
    copies?: Copy[];
    wishes?: EditionWishes;
  }) {
    return new FakeIsbnApi({
      outcome: "found",
      id: given.id,
      edition: onePiece1,
      copies: given.copies ?? [],
      covers: [],
      readings: { mine: null, others: [] },
      tags: [],
      wishes: given.wishes ?? { mine: null, others: [] },
    });
  }

  function theAddAnswers(
    wishes: EditionWishes,
    editionId = romanceDawnWithNoCopy.id,
  ) {
    return new FakeBookshelfApi({
      outcome: "added",
      copy: leasCopy,
      editionId,
      readings: { mine: null, others: [] },
      tags: [],
      wishes,
    });
  }

  async function theCardOf(
    given: Parameters<typeof theLookupAnswers>[0],
    wishes: FakeWishesApi,
  ) {
    const screen = open({ isbn: theLookupAnswers(given), wishes });
    await ask(screen, "9782723488525");
    await screen.findByRole("heading", { name: "Romance dawn" });
    return screen;
  }

  async function thePageOf(
    edition: Edition,
    wishes: FakeWishesApi,
    adds?: FakeBookshelfApi,
  ) {
    const screen = open({
      path: `/wishes/editions/${edition.id}`,
      catalogue: theCatalogueFinds(edition, wishes),
      wishes,
      add: adds,
    });
    await screen.findByRole("heading", { level: 1, name: edition.title });
    return screen;
  }

  async function theWishesOf(
    path: string,
    wishes: FakeWishesApi,
    found?: Edition,
  ) {
    const screen = open({
      path,
      wishes,
      catalogue: found && theCatalogueFinds(found, wishes),
    });
    await screen.findByRole("heading", { level: 1, name: "Souhaits" });
    await waitFor(() => expect(rows(screen)).not.toEqual([]));
    return screen;
  }

  async function theFormOfPhotosWithNoIsbn(
    wishes: FakeWishesApi,
    add?: FakeBookshelfApi,
  ) {
    const screen = open({
      me: { ...lea, photoScanEnabled: true },
      wishes,
      add,
      photoScan: new FakePhotoScanApi({
        outcome: "scanned",
        scan: leCadeauDeCesar,
        covers: [],
      }),
    });
    await fireEvent.click(
      await screen.findByRole("button", { name: "Photographier l'ouvrage" }),
    );
    await fireEvent.click(
      await screen.findByRole("button", { name: "Ajouter une photo" }),
    );
    await screen.findByRole("button", { name: "Retirer la photo" });
    await fireEvent.click(
      screen.getByRole("button", { name: "Lire les photos" }),
    );
    await screen.findByLabelText("Titre");
    return screen;
  }

  function theCatalogueFinds(edition: Edition, wishes: FakeWishesApi) {
    return new FakeCatalogueApi(
      [],
      { outcome: "found", edition },
      undefined,
      undefined,
      wishes,
    );
  }

  function open(world: {
    path?: string;
    me?: CurrentReader;
    isbn?: FakeIsbnApi;
    add?: FakeBookshelfApi;
    catalogue?: FakeCatalogueApi;
    wishes: FakeWishesApi;
    photoScan?: FakePhotoScanApi;
  }): Screen {
    vi.stubGlobal(
      "IntersectionObserver",
      class {
        observe() {}
        unobserve() {}
        disconnect() {}
      },
    );
    window.history.replaceState(null, "", world.path ?? "/isbn");
    app = createLibrisApp(
      {
        meApi: new FakeMeApi(world.me ?? lea),
        isbnApi:
          world.isbn ??
          new FakeIsbnApi(new Error("no lookup in this scenario")),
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
        phoneCamera: new FakePhoneCamera(),
        photoScanApi:
          world.photoScan ??
          new FakePhotoScanApi(new Error("no photo scan in this scenario")),
        wishesApi: world.wishes,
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

  async function fill(screen: Screen, label: string, text: string) {
    const target = await screen.findByLabelText<HTMLInputElement>(label);
    target.focus();
    await fireEvent.input(target, { target: { value: text } });
  }

  function wished(screen: Screen) {
    return screen.findByRole("button", { name: takeBack, pressed: true });
  }

  function notWished(screen: Screen) {
    return screen.findByRole("button", { name: wish, pressed: false });
  }

  function wishLine(screen: Screen) {
    const line = screen.queryByText(/^(Dans mes souhaits|Souhaité par .+)$/);
    return line === null ? null : line.textContent.trim();
  }

  function lineOfButtons(screen: Screen) {
    return [add, wish, takeBack].filter(
      (name) => screen.queryByRole("button", { name }) !== null,
    );
  }

  function rows(screen: Screen) {
    return screen
      .queryAllByRole("link")
      .filter((link) =>
        link.getAttribute("href")?.startsWith("/wishes/editions/"),
      );
  }

  function said(row: HTMLElement) {
    return row.textContent.replace(/\s+/g, " ").trim();
  }

  function readersLine(screen: Screen) {
    return screen.getByRole("button", { name: "Lecteur" });
  }

  function choices(screen: Screen) {
    return within(screen.getByRole("radiogroup", { name: "Lecteur" }))
      .getAllByRole("radio")
      .map((each) => each.textContent.trim());
  }

  function chosen(screen: Screen) {
    return within(screen.getByRole("radiogroup", { name: "Lecteur" }))
      .getAllByRole("radio", { checked: true })
      .map((each) => each.textContent.trim());
  }

  function choice(screen: Screen, name: string) {
    return within(
      screen.getByRole("radiogroup", { name: "Lecteur" }),
    ).getByRole("radio", { name });
  }

  function by(reader: Reader, wishedAt: Date): ReaderWish {
    return { reader, wishedAt };
  }

  function daysAgo(days: number) {
    return new Date(2026, 11, 30 - days, 9);
  }
});
