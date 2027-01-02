import {
  fireEvent,
  queries,
  within,
  type BoundFunctions,
} from "@testing-library/dom";
import { Camera, Gift, ScanBarcode, Search, X } from "@lucide/vue";
import { flushPromises, mount } from "@vue/test-utils";
import { afterEach, describe, expect, it } from "vitest";
import {
  authorsApiKey,
  type AuthorsApi,
} from "../../../application/AuthorsApi";
import { barcodeScannerKey } from "../../../application/BarcodeScanner";
import { beeperKey } from "../../../application/Beeper";
import { beepSettingKey } from "../../../application/BeepSetting";
import {
  bookshelfApiKey,
  type AddAnswer,
} from "../../../application/BookshelfApi";
import {
  copiesApiKey,
  type CopiesApi,
  type RemoveAnswer,
} from "../../../application/CopiesApi";
import {
  isbnApiKey,
  type IsbnAnswer,
  type IsbnApi,
} from "../../../application/IsbnApi";
import {
  phoneCameraKey,
  type PhoneCamera,
} from "../../../application/PhoneCamera";
import { meApiKey, type MeApi } from "../../../application/MeApi";
import {
  photoScanApiKey,
  type PhotoScanAnswer,
  type PhotoScanApi,
} from "../../../application/PhotoScanApi";
import {
  readingsApiKey,
  type ReadingsApi,
} from "../../../application/ReadingsApi";
import { seriesApiKey, type SeriesApi } from "../../../application/SeriesApi";
import { tagsApiKey, type TagsApi } from "../../../application/TagsApi";
import { wishesApiKey, type WishesApi } from "../../../application/WishesApi";
import { onePiece1, onePiece2 } from "../../../fixture/EditionPreviews";
import { romanceDawn } from "../../../fixture/Editions";
import { FakeAuthorsApi } from "../../../fixture/FakeAuthorsApi";
import { FakeBarcodeScanner } from "../../../fixture/FakeBarcodeScanner";
import { FakeBeepSetting } from "../../../fixture/FakeBeepSetting";
import { FakeBeeper } from "../../../fixture/FakeBeeper";
import { FakeBookshelfApi } from "../../../fixture/FakeBookshelfApi";
import { FakeCopiesApi } from "../../../fixture/FakeCopiesApi";
import { FakeIsbnApi } from "../../../fixture/FakeIsbnApi";
import { FakeMeApi } from "../../../fixture/FakeMeApi";
import { FakePhoneCamera } from "../../../fixture/FakePhoneCamera";
import { FakePhotoScanApi } from "../../../fixture/FakePhotoScanApi";
import { FakeReadingsApi } from "../../../fixture/FakeReadingsApi";
import { FakeSeriesApi } from "../../../fixture/FakeSeriesApi";
import { FakeTagsApi } from "../../../fixture/FakeTagsApi";
import { FakeWishesApi } from "../../../fixture/FakeWishesApi";
import { later } from "../../../fixture/later";
import { putTheTag } from "../../../fixture/putTheTag";
import { typeInTheTagField } from "../../../fixture/typeInTheTagField";
import { lea } from "../../../fixture/Readers";
import type { CurrentReader } from "../../../domain/CurrentReader";
import type { Edition } from "../../../domain/Edition";
import type { Reader } from "../../../domain/Reader";
import type { SeriesNameKinds } from "../../../domain/Series";
import type { EditionWishes } from "../../../domain/Wish";
import BusySpinner from "../../components/BusySpinner.vue";
import EditionPreviewCardSkeleton from "../../components/EditionPreviewCardSkeleton.vue";
import { createLibrisI18n } from "../../i18n";
import { createLibrisRouter } from "../../router";
import IsbnView from "./IsbnView.vue";

type Screen = BoundFunctions<typeof queries>;

const found: IsbnAnswer = {
  outcome: "found",
  id: null,
  edition: onePiece1,
  copies: [],
  covers: [],
  readings: { mine: null, others: [] },
  tags: [],
};

const covered: IsbnAnswer = {
  ...found,
  covers: [
    { source: "inventaire.io", url: "https://inventaire.io/img/1" },
    {
      source: "Open Library",
      url: "https://covers.openlibrary.org/b/id/1-L.jpg",
    },
  ],
};

const summarised: IsbnAnswer = {
  ...covered,
  edition: {
    ...onePiece1,
    summary: "Luffy prend la mer pour devenir le roi des pirates.",
  },
};

const held: IsbnAnswer = {
  ...found,
  id: "8b3f4e5d-6c7a-4b8c-9d0e-1f2a3b4c5d6e",
};

const onLeasBookshelf: IsbnAnswer = {
  outcome: "found",
  id: null,
  edition: onePiece1,
  copies: [
    {
      id: "6f1d2c3b-4a59-4e6f-8b70-1c2d3e4f5a61",
      bookshelf: { ...lea.defaultBookshelf, role: "OWNER" },
    },
  ],
  covers: [],
  readings: { mine: null, others: [] },
  tags: [],
};

const unknownIsbn: IsbnAnswer = {
  outcome: "problem",
  type: "/problems/not-found",
};

const sourcesDown: IsbnAnswer = {
  outcome: "problem",
  type: "/problems/sources-unavailable",
};

const added: AddAnswer = {
  outcome: "added",
  copy: {
    id: "5e0c1b2a-3948-4d5e-8a6f-0b1c2d3e4f50",
    bookshelf: { ...lea.defaultBookshelf, role: "OWNER" },
  },
  editionId: held.id!,
  readings: { mine: null, others: [] },
  tags: [],
};

const leasBookshelf = { ...lea.defaultBookshelf, role: "OWNER" as const };

const heldTwiceOnLeas: IsbnAnswer = {
  ...held,
  copies: [
    { id: "2a3b4c5d-6e7f-4a8b-9c0d-1e2f3a4b5c6d", bookshelf: leasBookshelf },
    { id: "3b4c5d6e-7f8a-4b9c-8d1e-2f3a4b5c6d7e", bookshelf: leasBookshelf },
  ],
};

const heldOnChambre: IsbnAnswer = {
  ...held,
  copies: [
    {
      id: "4c5d6e7f-8a9b-4c0d-9e2f-3a4b5c6d7e8f",
      bookshelf: {
        id: "1c2d3e4f-5a6b-4c7d-8e9f-0a1b2c3d4e5f",
        name: "Chambre",
        role: "OWNER",
      },
    },
  ],
};

const heldEdition: Edition = {
  ...romanceDawn,
  id: "8b3f4e5d-6c7a-4b8c-9d0e-1f2a3b4c5d6e",
};

const tom: Reader = {
  id: "0199c0de-1000-7000-8000-000000000007",
  displayName: "Tom",
};

const tomsWishAndMine: EditionWishes = {
  mine: { wishedAt: new Date("2026-12-28T18:04:11Z") },
  others: [{ reader: tom, wishedAt: new Date("2026-12-30T09:30:00Z") }],
};

const neverRead = new Promise<string | null>(() => {});

const scannedWithAnIsbn: PhotoScanAnswer = {
  outcome: "scanned",
  scan: {
    isbn13: "9782505145516",
    kind: "BD",
    title: "À l'ombre de Mithra",
    subtitle: null,
    contributions: [{ name: "Jean Dufaux", role: "WRITER" }],
    series: { name: "Murena", volumeNumber: 14 },
    collection: null,
    publisher: null,
    publicationYear: null,
    language: null,
    summary: null,
  },
  covers: [],
};

const scannedWithoutAnIsbn: PhotoScanAnswer = {
  outcome: "scanned",
  scan: {
    isbn13: null,
    kind: "BD",
    title: "Le Cadeau de César",
    subtitle: null,
    contributions: [{ name: "René Goscinny", role: "WRITER" }],
    series: { name: "Astérix", volumeNumber: 21 },
    collection: null,
    publisher: null,
    publicationYear: null,
    language: null,
    summary: null,
  },
  covers: [],
};

const heldWithACopy: PhotoScanAnswer = {
  outcome: "held",
  id: held.id!,
  edition: onePiece2,
  copies: onLeasBookshelf.copies,
  covers: [],
  readings: { mine: null, others: [] },
  tags: [],
};

const heldWithNoCopy: PhotoScanAnswer = {
  outcome: "held",
  id: held.id!,
  edition: onePiece1,
  copies: [],
  covers: [],
  readings: { mine: null, others: [] },
  tags: [],
};

const wishQuestion = "Vous avez déjà cet ouvrage. L'ajouter à vos souhaits ?";

const wishFailedSentence =
  "Erreur lors de l'enregistrement, veuillez réessayer plus tard.";

describe("IsbnView", () => {
  afterEach(() => {
    Reflect.deleteProperty(HTMLElement.prototype, "scrollHeight");
    Reflect.deleteProperty(HTMLElement.prototype, "clientHeight");
  });

  it("renders the title and the hint", () => {
    const screen = open(new FakeIsbnApi(unknownIsbn));

    expect(screen.getByText("Ajouter un ouvrage")).toBeDefined();
    expect(screen.getByText("Saisissez l'ISBN de l'ouvrage.")).toBeDefined();
  });

  it("refuses a text the rule refuses and asks nothing", async () => {
    // Given
    const api = new FakeIsbnApi(unknownIsbn);
    const screen = open(api);

    // When
    await ask(screen, "978272348852");

    // Then
    expect(screen.getByText("ISBN invalide")).toBeDefined();
    expect(field(screen).value).toBe("978272348852");
    expect(api.asked).toEqual([]);
  });

  it("shows the card of an ISBN Libris lacks, with its pencil", async () => {
    // Given
    const api = new FakeIsbnApi(found);
    const screen = open(api);

    // When
    await ask(screen, "978-2-7234-8852-5");

    // Then
    expect(api.asked).toEqual(["9782723488525"]);
    expect(screen.getByRole("heading", { name: "Romance dawn" })).toBeDefined();
    expect(screen.queryByRole("textbox", { name: "Titre" })).toBeNull();
    expect(screen.getByRole("button", { name: "Modifier" })).toBeDefined();
    expect(
      screen.getByRole("button", { name: "Ajouter à Bibliothèque de Léa" }),
    ).toBeDefined();
  });

  it("keeps the add under the card as long as the reader is not known", async () => {
    // Given
    const screen = within(
      mountView(
        new FakeIsbnApi(found),
        undefined,
        undefined,
        undefined,
        undefined,
        undefined,
        undefined,
        { meApi: { currentReader: () => later<CurrentReader>().answer } },
      ).element as HTMLElement,
    );

    // When
    await ask(screen, "9782723488525");

    // Then
    expect(
      screen.getByRole("button", { name: "Ajouter à ma bibliothèque" }),
    ).toBeDefined();
  });

  it("opens the form of the answer from the pencil, the pencil become the cross", async () => {
    // Given
    const screen = open(new FakeIsbnApi(found));
    await ask(screen, "9782723488525");

    // When
    await press(screen, "Modifier");

    // Then
    expect(
      screen.getByRole<HTMLInputElement>("textbox", { name: "Titre" }).value,
    ).toBe("Romance dawn");
    expect(screen.queryByRole("heading", { name: "Romance dawn" })).toBeNull();
    expect(
      screen.getByRole("button", { name: "Annuler les modifications" }),
    ).toBeDefined();
    expect(screen.queryByRole("button", { name: "Modifier" })).toBeNull();
  });

  it("suggests the series Libris answers in the form", async () => {
    // Given
    const screen = open(
      new FakeIsbnApi(found),
      undefined,
      undefined,
      new FakeSeriesApi([], undefined, ["One piece"]),
    );
    await ask(screen, "9782723488525");
    await press(screen, "Modifier");

    // When
    await typeInSeries(screen, "one pi");

    // Then
    expect(screen.getByRole("button", { name: "One piece" })).toBeDefined();
  });

  it("asks the names again for the next lookup's form", async () => {
    // Given
    const screen = open(
      new FakeIsbnApi(found),
      undefined,
      undefined,
      new SeriesNamesInTurn([["One piece"], ["One piece", "Pierrot"]]),
    );
    await ask(screen, "9782723488525");
    await press(screen, "Modifier");

    // When
    await ask(screen, "9782723488525");
    await press(screen, "Modifier");
    await typeInSeries(screen, "pie");

    // Then
    expect(screen.getByRole("button", { name: "Pierrot" })).toBeDefined();
  });

  it("suggests in the form the authors Libris answers", async () => {
    // Given
    const screen = open(
      new FakeIsbnApi(found),
      undefined,
      undefined,
      undefined,
      undefined,
      new FakeAuthorsApi(["René Goscinny"]),
    );
    await ask(screen, "9782723488525");
    await press(screen, "Modifier");

    // When
    await typeInFirstName(screen, "rené gos");

    // Then
    expect(screen.getByRole("button", { name: "René Goscinny" })).toBeDefined();
  });

  it("asks the authors' names again for the next lookup's form", async () => {
    // Given
    const screen = open(
      new FakeIsbnApi(found),
      undefined,
      undefined,
      undefined,
      undefined,
      new AuthorNamesInTurn([["René Goscinny"], ["René Goscinny", "Hergé"]]),
    );
    await ask(screen, "9782723488525");
    await press(screen, "Modifier");

    // When
    await ask(screen, "9782723488525");
    await press(screen, "Modifier");
    await typeInFirstName(screen, "her");

    // Then
    expect(screen.getByRole("button", { name: "Hergé" })).toBeDefined();
  });

  it("shows the card as answered again from the cross", async () => {
    // Given
    const screen = open(new FakeIsbnApi(found));
    await ask(screen, "9782723488525");
    await press(screen, "Modifier");
    await fireEvent.input(screen.getByRole("textbox", { name: "Titre" }), {
      target: { value: "Romance Dawn" },
    });

    // When
    await press(screen, "Annuler les modifications");

    // Then
    expect(screen.getByRole("heading", { name: "Romance dawn" })).toBeDefined();
    expect(screen.queryByRole("textbox", { name: "Titre" })).toBeNull();
    expect(screen.getByRole("button", { name: "Modifier" })).toBeDefined();
  });

  it("brings back on the cross the authors removed in the form", async () => {
    // Given
    const author = onePiece1.contributions[0].name;
    const screen = open(new FakeIsbnApi(found));
    await ask(screen, "9782723488525");
    await press(screen, "Modifier");
    await press(screen, `Retirer ${author}`);
    await press(screen, "Annuler les modifications");

    // When
    await press(screen, "Modifier");

    // Then
    expect(
      screen
        .getAllByRole<HTMLInputElement>("textbox", { name: "Nom de l'auteur" })
        .map((box) => box.value),
    ).toEqual([author]);
  });

  it("keeps in the form the cover shown on the card", async () => {
    // Given
    const screen = open(new FakeIsbnApi(covered));
    await ask(screen, "9782723488525");
    await press(screen, "Couverture Open Library");

    // When
    await press(screen, "Modifier");

    // Then
    expect(
      screen
        .getByRole("img", { name: "Couverture de Romance dawn" })
        .getAttribute("src"),
    ).toBe("https://covers.openlibrary.org/b/id/1-L.jpg");
  });

  it("opens the form of a held ISBN with the stored cover alone", async () => {
    // Given
    const screen = open(
      new FakeIsbnApi({
        ...held,
        covers: [
          { source: "inventaire.io", url: "https://inventaire.io/img/1" },
        ],
      }),
    );
    await ask(screen, "9782723488525");

    // When
    await press(screen, "Modifier");

    // Then
    expect(screen.getByRole("textbox", { name: "Titre" })).toBeDefined();
    expect(
      screen
        .getByRole("img", { name: "Couverture de Romance dawn" })
        .getAttribute("src"),
    ).toBe("https://inventaire.io/img/1");
    expect(screen.queryAllByRole("button", { name: /^Couverture / })).toEqual(
      [],
    );
  });

  it("keeps on the card the cover shown in the form", async () => {
    // Given
    const screen = open(new FakeIsbnApi(covered));
    await ask(screen, "9782723488525");
    await press(screen, "Modifier");
    await press(screen, "Couverture Open Library");

    // When
    await press(screen, "Annuler les modifications");

    // Then
    expect(
      screen
        .getByRole("img", { name: "Couverture de Romance dawn" })
        .getAttribute("src"),
    ).toBe("https://covers.openlibrary.org/b/id/1-L.jpg");
  });

  it("shows the card of the next answer, not the form", async () => {
    // Given
    const screen = open(new FakeIsbnApi(found));
    await ask(screen, "9782723488525");
    await press(screen, "Modifier");

    // When
    await ask(screen, "9782723488525");

    // Then
    expect(screen.getByRole("heading", { name: "Romance dawn" })).toBeDefined();
    expect(screen.queryByRole("textbox", { name: "Titre" })).toBeNull();
  });

  it("shows the first cover of the next answer", async () => {
    // Given
    const screen = open(new FakeIsbnApi(covered));
    await ask(screen, "9782723488525");
    await press(screen, "Couverture Open Library");

    // When
    await ask(screen, "9782723488525");

    // Then
    expect(
      screen
        .getByRole("img", { name: "Couverture de Romance dawn" })
        .getAttribute("src"),
    ).toBe("https://inventaire.io/img/1");
  });

  it("shows the card of an ISBN Libris holds", async () => {
    // Given
    const screen = open(new FakeIsbnApi(held));

    // When
    await ask(screen, "9782723488525");

    // Then
    expect(screen.getByRole("heading", { name: "Romance dawn" })).toBeDefined();
    expect(screen.queryByRole("textbox", { name: "Titre" })).toBeNull();
  });

  it("offers the pencil on the card of an ISBN Libris holds with none of the reader's copies", async () => {
    // Given
    const screen = open(new FakeIsbnApi(held));

    // When
    await ask(screen, "9782723488525");

    // Then
    expect(screen.getAllByRole("button", { name: "Modifier" })).toHaveLength(1);
  });

  it("offers no pencil on the card of an ISBN the reader has a copy of", async () => {
    // Given
    const screen = open(new FakeIsbnApi(heldOnChambre));

    // When
    await ask(screen, "9782723488525");

    // Then
    expect(screen.getByText("Dans Chambre")).toBeDefined();
    expect(screen.queryByRole("button", { name: "Modifier" })).toBeNull();
  });

  it("says in which bookshelf the reader already has a copy", async () => {
    // Given
    const shelved: IsbnAnswer = {
      outcome: "found",
      id: null,
      edition: onePiece1,
      copies: [
        {
          id: "6f1d2c3b-4a59-4e6f-8b70-1c2d3e4f5a61",
          bookshelf: {
            id: "0b1e2d3c-4f5a-4b6c-8d7e-9f0a1b2c3d4e",
            name: "Bibliothèque de Léa",
            role: "OWNER",
          },
        },
      ],
      covers: [],
      readings: { mine: null, others: [] },
      tags: [],
    };
    const screen = open(new FakeIsbnApi(shelved));

    // When
    await ask(screen, "9782723488525");

    // Then
    expect(screen.getByText("Dans Bibliothèque de Léa")).toBeDefined();
  });

  it("says when no bookshelf of the reader holds a copy", async () => {
    // Given
    const screen = open(new FakeIsbnApi(found));

    // When
    await ask(screen, "9782723488525");

    // Then
    expect(screen.getByText("Dans aucune de vos bibliothèques")).toBeDefined();
  });

  it("says on the card who wishes the edition", async () => {
    // Given
    const screen = open(new FakeIsbnApi({ ...held, wishes: tomsWishAndMine }));

    // When
    await ask(screen, "9782723488525");

    // Then
    expect(screen.getByText("Souhaité par Tom et moi")).toBeDefined();
  });

  it("asks for the ISBN-13 an old ten converts to", async () => {
    // Given
    const api = new FakeIsbnApi(held);
    const screen = open(api);

    // When
    await ask(screen, "2723488527");

    // Then
    expect(api.asked).toEqual(["9782723488525"]);
    expect(screen.getByText("Romance dawn")).toBeDefined();
  });

  it("opens the empty form of the ISBN-13 the rule computes when no source knows it", async () => {
    // Given
    const screen = open(new FakeIsbnApi(unknownIsbn));

    // When
    await ask(screen, "978-2-00-000000-6");

    // Then
    expect(screen.getByRole("textbox", { name: "Titre" })).toBeDefined();
    expect(screen.getByText("9782000000006")).toBeDefined();
  });

  it("replaces the form and its edits by the next answer", async () => {
    // Given
    const screen = open(new FakeIsbnApi(unknownIsbn));
    await ask(screen, "9782000000006");
    await fireEvent.input(screen.getByRole("textbox", { name: "Titre" }), {
      target: { value: "Romance" },
    });

    // When
    await ask(screen, "9782723488525");

    // Then
    expect(
      screen.getByRole<HTMLInputElement>("textbox", { name: "Titre" }).value,
    ).toBe("");
    expect(screen.getByText("9782723488525")).toBeDefined();
    expect(screen.queryByText("9782000000006")).toBeNull();
  });

  it("asks to try again later when no source answered", async () => {
    // Given
    const screen = open(new FakeIsbnApi(sourcesDown));

    // When
    await ask(screen, "9791000000008");

    // Then
    expect(
      screen.getByText(
        "Erreur lors de la recherche, veuillez réessayer plus tard.",
      ),
    ).toBeDefined();
  });

  it("falls back to the same sentence for a problem it does not know", async () => {
    // Given
    const teapot: IsbnAnswer = { outcome: "problem", type: "/problems/teapot" };
    const screen = open(new FakeIsbnApi(teapot));

    // When
    await ask(screen, "9782723488525");

    // Then
    expect(
      screen.getByText(
        "Erreur lors de la recherche, veuillez réessayer plus tard.",
      ),
    ).toBeDefined();
  });

  it("falls back to the same sentence for a problem named like an object member", async () => {
    // Given
    const member: IsbnAnswer = { outcome: "problem", type: "constructor" };
    const screen = open(new FakeIsbnApi(member));

    // When
    await ask(screen, "9782723488525");

    // Then
    expect(
      screen.getByText(
        "Erreur lors de la recherche, veuillez réessayer plus tard.",
      ),
    ).toBeDefined();
  });

  it("says the search failed when Libris does not answer the lookup", async () => {
    // Given
    const screen = open(new FakeIsbnApi(new TypeError("Failed to fetch")));

    // When
    await ask(screen, "9782723488525");

    // Then
    expect(
      screen.getByText(
        "Erreur lors de la recherche, veuillez réessayer plus tard.",
      ),
    ).toBeDefined();
  });

  it("keeps the text typed when Libris does not answer the lookup", async () => {
    // Given
    const screen = open(new FakeIsbnApi(new TypeError("Failed to fetch")));

    // When
    await ask(screen, "978-2-7234-8852-5");

    // Then
    expect(field(screen).value).toBe("978-2-7234-8852-5");
  });

  it("replaces the sentence by the next answer", async () => {
    // Given
    const screen = open(
      new FakeIsbnApi([new TypeError("Failed to fetch"), found]),
    );
    await ask(screen, "9782723488525");

    // When
    await ask(screen, "9782723488525");

    // Then
    expect(screen.getByRole("heading", { name: "Romance dawn" })).toBeDefined();
    expect(
      screen.queryByText(
        "Erreur lors de la recherche, veuillez réessayer plus tard.",
      ),
    ).toBeNull();
  });

  it("replaces the answer it showed by the next one", async () => {
    // Given
    const screen = open(new FakeIsbnApi(held));
    await ask(screen, "978-2-7234-8852-5");

    // When
    await ask(screen, "978272348852");

    // Then
    expect(screen.getByText("ISBN invalide")).toBeDefined();
    expect(screen.queryByText("Romance dawn")).toBeNull();
  });

  it("draws the stand-in for an unknown ISBN after an answer with covers", async () => {
    // Given
    const answers: IsbnAnswer[] = [
      {
        ...found,
        covers: [
          { source: "inventaire.io", url: "https://inventaire.io/img/1" },
        ],
      },
      unknownIsbn,
    ];
    const inTurn: IsbnApi = {
      lookUp: () => Promise.resolve(answers.shift()!),
    };
    const screen = open(inTurn);
    await ask(screen, "9782723488525");

    // When
    await ask(screen, "9782000000006");

    // Then
    expect(screen.queryByRole("img")).toBeNull();
  });

  it("is busy while the lookup runs, over a field that stays editable", async () => {
    // Given
    const screen = open(new FakeIsbnApi(new Promise<IsbnAnswer>(() => {})));

    // When
    await ask(screen, "9782723488525");

    // Then
    const button = screen.getByRole<HTMLButtonElement>("button", {
      name: "Recherche en cours…",
    });
    expect(button.disabled).toBe(true);
    expect(field(screen).disabled).toBe(false);
  });

  it("comes back to itself once the answer lands", async () => {
    // Given
    const screen = open(new FakeIsbnApi(sourcesDown));

    // When
    await ask(screen, "9791000000008");

    // Then
    expect(
      screen.getByRole<HTMLButtonElement>("button", { name: "Chercher" })
        .disabled,
    ).toBe(false);
  });

  it("comes back to itself when Libris does not answer the lookup", async () => {
    // Given
    const view = mountView(new FakeIsbnApi(new TypeError("Failed to fetch")));
    const screen = within(view.element as HTMLElement);

    // When
    await ask(screen, "9782723488525");

    // Then
    expect(
      screen.getByRole<HTMLButtonElement>("button", { name: "Chercher" })
        .disabled,
    ).toBe(false);
    expect(view.findAllComponents(EditionPreviewCardSkeleton)).toHaveLength(0);
  });

  it("shows no word on the button Chercher", () => {
    // When
    const screen = open(new FakeIsbnApi(unknownIsbn));

    // Then
    expect(
      screen.getByRole("button", { name: "Chercher" }).textContent?.trim(),
    ).toBe("");
  });

  it("draws a magnifier on the button Chercher", () => {
    // When
    const view = mountView(new FakeIsbnApi(unknownIsbn));

    // Then
    const button = within(view.element as HTMLElement).getByRole("button", {
      name: "Chercher",
    });
    const magnifiers = view.findAllComponents(Search);
    expect(magnifiers).toHaveLength(1);
    expect(button.contains(magnifiers[0]!.element)).toBe(true);
  });

  it("shows a spinner in place of the magnifier while the lookup runs", async () => {
    // Given
    const view = mountView(new FakeIsbnApi(new Promise<IsbnAnswer>(() => {})));
    const screen = within(view.element as HTMLElement);

    // When
    await ask(screen, "9782723488525");

    // Then
    const button = screen.getByRole("button", {
      name: "Recherche en cours…",
    });
    expect(button.contains(view.findComponent(BusySpinner).element)).toBe(true);
    expect(view.findAllComponents(Search)).toHaveLength(0);
  });

  it("looks up the ISBN typed on the go key", async () => {
    // Given
    const api = new FakeIsbnApi(found);
    const screen = open(api);
    await fireEvent.input(field(screen), {
      target: { value: "978-2-7234-8852-5" },
    });

    // When
    await pressTheGoKey(screen);

    // Then
    expect(api.asked).toEqual(["9782723488525"]);
    expect(screen.getByRole("heading", { name: "Romance dawn" })).toBeDefined();
  });

  it("asks nothing on the go key while the lookup runs", async () => {
    // Given
    const api = new FakeIsbnApi(new Promise<IsbnAnswer>(() => {}));
    const screen = open(api);
    await ask(screen, "9782723488525");
    await fireEvent.input(field(screen), {
      target: { value: "9782723489898" },
    });

    // When
    await pressTheGoKey(screen);

    // Then
    expect(api.asked).toEqual(["9782723488525"]);
  });

  it("refuses on the go key a text the rule refuses and asks nothing", async () => {
    // Given
    const api = new FakeIsbnApi(unknownIsbn);
    const screen = open(api);
    await fireEvent.input(field(screen), { target: { value: "978272348852" } });

    // When
    await pressTheGoKey(screen);

    // Then
    expect(screen.getByText("ISBN invalide")).toBeDefined();
    expect(field(screen).value).toBe("978272348852");
    expect(api.asked).toEqual([]);
  });

  it("offers the field alone where the browser detects no barcode", async () => {
    // Given
    const scanner = new FakeBarcodeScanner(false);

    // When
    const screen = open(new FakeIsbnApi(unknownIsbn), scanner);
    await flushPromises();

    // Then
    expect(
      screen.queryByRole("button", { name: "Scanner le code-barres" }),
    ).toBeNull();
    expect(
      screen.queryByRole("button", { name: "Fermer la caméra" }),
    ).toBeNull();
    expect(scanner.readsInto).toEqual([]);
  });

  it("opens the camera by itself where the browser detects barcodes", async () => {
    // Given
    const scanner = new FakeBarcodeScanner(true, neverRead);

    // When
    const screen = open(new FakeIsbnApi(unknownIsbn), scanner);
    await flushPromises();

    // Then
    expect(
      screen.getByRole("button", { name: "Fermer la caméra" }),
    ).toBeDefined();
    expect(scanner.readsInto).toHaveLength(1);
  });

  it("keeps the barcode on the square while the camera is open", async () => {
    // Given
    const view = mountView(
      new FakeIsbnApi(unknownIsbn),
      new FakeBarcodeScanner(true, neverRead),
    );

    // When
    await flushPromises();

    // Then
    const button = within(view.element as HTMLElement).getByRole("button", {
      name: "Fermer la caméra",
    });
    expect(button.contains(view.findComponent(ScanBarcode).element)).toBe(true);
    expect(view.findAllComponents(X)).toHaveLength(0);
  });

  it("draws the barcode on the square while the camera is closed", async () => {
    // Given
    const view = mountView(
      new FakeIsbnApi(unknownIsbn),
      new FakeBarcodeScanner(true, null),
    );

    // When
    await flushPromises();

    // Then
    const button = within(view.element as HTMLElement).getByRole("button", {
      name: "Scanner le code-barres",
    });
    expect(button.contains(view.findComponent(ScanBarcode).element)).toBe(true);
  });

  it("offers the photo square when Libris can read photos", async () => {
    // When
    const view = mountView(
      new FakeIsbnApi(unknownIsbn),
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
      { reader: { ...lea, photoScanEnabled: true } },
    );

    // Then
    await within(view.element as HTMLElement).findByRole("button", {
      name: "Photographier l'ouvrage",
    });
  });

  it("draws the camera on the photo square", async () => {
    // Given
    const view = mountView(
      new FakeIsbnApi(unknownIsbn),
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
      { reader: { ...lea, photoScanEnabled: true } },
    );

    // When
    await flushPromises();

    // Then
    const button = within(view.element as HTMLElement).getByRole("button", {
      name: "Photographier l'ouvrage",
    });
    expect(button.contains(view.findComponent(Camera).element)).toBe(true);
  });

  it("offers no photo square when Libris cannot read photos", async () => {
    // Given
    const screen = open(
      new FakeIsbnApi(unknownIsbn),
      new FakeBarcodeScanner(true, neverRead),
    );

    // When
    await screen.findByRole("button", { name: "Fermer la caméra" });

    // Then
    expect(
      screen.queryByRole("button", { name: "Photographier l'ouvrage" }),
    ).toBeNull();
  });

  it("opens the photo block on a tap of the photo square", async () => {
    // Given
    const screen = openReadingPhotos(new FakeIsbnApi(unknownIsbn));

    // When
    await tapPhotoSquare(screen);

    // Then
    expect(
      screen.getByRole("button", { name: "Lire les photos" }),
    ).toBeDefined();
  });

  it("takes a photo on a tap of the tile that adds one", async () => {
    // Given
    const phoneCamera = new FakePhoneCamera();
    const screen = within(
      mountReadingPhotos(new FakeIsbnApi(unknownIsbn), undefined, phoneCamera)
        .element as HTMLElement,
    );
    await tapPhotoSquare(screen);

    // When
    await press(screen, "Ajouter une photo");

    // Then
    expect(
      screen.getAllByRole("button", { name: "Retirer la photo" }),
    ).toHaveLength(1);
    expect(phoneCamera.taken).toBe(1);
  });

  it("removes a photo on a tap of its cross", async () => {
    // Given
    const screen = openReadingPhotos(new FakeIsbnApi(unknownIsbn));
    await tapPhotoSquare(screen);
    await press(screen, "Ajouter une photo");

    // When
    await press(screen, "Retirer la photo");

    // Then
    expect(
      screen.queryByRole("button", { name: "Retirer la photo" }),
    ).toBeNull();
  });

  it("suggests the series Libris answers in the form of the photos read", async () => {
    // Given
    const screen = within(
      mountReadingPhotos(
        new FakeIsbnApi(unknownIsbn),
        undefined,
        undefined,
        undefined,
        {
          seriesApi: new FakeSeriesApi([], undefined, ["One piece"]),
          photoScanApi: new FakePhotoScanApi(scannedWithAnIsbn),
        },
      ).element as HTMLElement,
    );
    await tapPhotoSquare(screen);
    await press(screen, "Ajouter une photo");
    await press(screen, "Lire les photos");

    // When
    await typeInSeries(screen, "one pi");

    // Then
    expect(screen.getByRole("button", { name: "One piece" })).toBeDefined();
  });

  it("shows the form of the photos read in place of the card", async () => {
    // Given
    const screen = within(
      mountReadingPhotos(
        new FakeIsbnApi(found),
        undefined,
        undefined,
        undefined,
        { photoScanApi: new FakePhotoScanApi(scannedWithAnIsbn) },
      ).element as HTMLElement,
    );
    await ask(screen, "9782723488525");
    await tapPhotoSquare(screen);
    await press(screen, "Ajouter une photo");

    // When
    await press(screen, "Lire les photos");

    // Then
    expect(screen.getByLabelText<HTMLInputElement>("Titre").value).toBe(
      "À l'ombre de Mithra",
    );
    expect(field(screen).value).toBe("9782505145516");
    expect(screen.queryByRole("button", { name: "Modifier" })).toBeNull();
  });

  it("shows the form of photos read with no ISBN in place of the card", async () => {
    // Given
    const screen = within(
      mountReadingPhotos(
        new FakeIsbnApi(found),
        undefined,
        undefined,
        undefined,
        { photoScanApi: new FakePhotoScanApi(scannedWithoutAnIsbn) },
      ).element as HTMLElement,
    );
    await ask(screen, "9782723488525");
    await tapPhotoSquare(screen);
    await press(screen, "Ajouter une photo");

    // When
    await press(screen, "Lire les photos");

    // Then
    expect(screen.getByLabelText<HTMLInputElement>("Titre").value).toBe(
      "Le Cadeau de César",
    );
    expect(field(screen).value).toBe("");
    expect(screen.getAllByText("ISBN")).toHaveLength(1);
    expect(screen.queryByRole("button", { name: "Modifier" })).toBeNull();
  });

  it("keeps the unknown ISBN in the form of photos read with none", async () => {
    // Given
    const screen = within(
      mountReadingPhotos(
        new FakeIsbnApi(unknownIsbn),
        undefined,
        undefined,
        undefined,
        { photoScanApi: new FakePhotoScanApi(scannedWithoutAnIsbn) },
      ).element as HTMLElement,
    );
    await ask(screen, "9782000000006");
    await fireEvent.input(screen.getByLabelText("Titre"), {
      target: { value: "Mon titre" },
    });
    await tapPhotoSquare(screen);
    await press(screen, "Ajouter une photo");

    // When
    await press(screen, "Lire les photos");

    // Then
    expect(screen.getByLabelText<HTMLInputElement>("Titre").value).toBe(
      "Le Cadeau de César",
    );
    expect(field(screen).value).toBe("9782000000006");
    expect(screen.getByText("9782000000006")).toBeDefined();
  });

  it("keeps the ISBN of a form opened by the pencil in the form of photos read with none", async () => {
    // Given
    const screen = within(
      mountReadingPhotos(
        new FakeIsbnApi(found),
        undefined,
        undefined,
        undefined,
        { photoScanApi: new FakePhotoScanApi(scannedWithoutAnIsbn) },
      ).element as HTMLElement,
    );
    await ask(screen, "9782723488525");
    await press(screen, "Modifier");
    await tapPhotoSquare(screen);
    await press(screen, "Ajouter une photo");

    // When
    await press(screen, "Lire les photos");

    // Then
    expect(screen.getByLabelText<HTMLInputElement>("Titre").value).toBe(
      "Le Cadeau de César",
    );
    expect(field(screen).value).toBe("9782723488525");
    expect(screen.getByText("9782723488525")).toBeDefined();
    expect(
      screen.queryByRole("button", { name: "Annuler les modifications" }),
    ).toBeNull();
  });

  it("keeps no ISBN of a held edition's form in the form of photos read with none", async () => {
    // Given
    const screen = within(
      mountReadingPhotos(
        new FakeIsbnApi(held),
        undefined,
        undefined,
        undefined,
        { photoScanApi: new FakePhotoScanApi(scannedWithoutAnIsbn) },
      ).element as HTMLElement,
    );
    await ask(screen, "9782723488525");
    await press(screen, "Modifier");
    await tapPhotoSquare(screen);
    await press(screen, "Ajouter une photo");

    // When
    await press(screen, "Lire les photos");

    // Then
    expect(screen.getByLabelText<HTMLInputElement>("Titre").value).toBe(
      "Le Cadeau de César",
    );
    expect(field(screen).value).toBe("");
    expect(screen.queryByText("9782723488525")).toBeNull();
  });

  it("keeps no ISBN of the card just added in the form of photos read with none", async () => {
    // Given
    const screen = within(
      mountReadingPhotos(
        new FakeIsbnApi(unknownIsbn),
        undefined,
        undefined,
        new FakeBookshelfApi(added),
        { photoScanApi: new FakePhotoScanApi(scannedWithoutAnIsbn) },
      ).element as HTMLElement,
    );
    await ask(screen, "9782000000006");
    await fireEvent.input(screen.getByLabelText("Titre"), {
      target: { value: "Mon titre" },
    });
    await press(screen, "Ajouter à Bibliothèque de Léa");
    await tapPhotoSquare(screen);
    await press(screen, "Ajouter une photo");

    // When
    await press(screen, "Lire les photos");

    // Then
    expect(field(screen).value).toBe("");
    expect(screen.getAllByText("ISBN")).toHaveLength(1);
  });

  it("shows the card just added from photos read with no ISBN without an ISBN row and with the stand-in", async () => {
    // Given
    const isbnApi = new FakeIsbnApi(unknownIsbn);
    const screen = within(
      mountReadingPhotos(
        isbnApi,
        undefined,
        undefined,
        new FakeBookshelfApi(added),
        { photoScanApi: new FakePhotoScanApi(scannedWithoutAnIsbn) },
      ).element as HTMLElement,
    );
    await tapPhotoSquare(screen);
    await press(screen, "Ajouter une photo");
    await press(screen, "Lire les photos");

    // When
    await press(screen, "Ajouter à Bibliothèque de Léa");

    // Then
    await screen.findByText("Dans Bibliothèque de Léa");
    expect(screen.getByText("Le Cadeau de César")).toBeDefined();
    expect(screen.getAllByText("ISBN")).toHaveLength(1);
    expect(screen.queryByRole("img")).toBeNull();
    expect(field(screen).value).toBe("");
    expect(isbnApi.asked).toEqual([]);
  });

  it("shows the card of the held edition of the photos read in place of a source's card", async () => {
    // Given
    const isbnApi = new FakeIsbnApi(found);
    const screen = within(
      mountReadingPhotos(isbnApi, undefined, undefined, undefined, {
        photoScanApi: new FakePhotoScanApi(heldWithACopy),
      }).element as HTMLElement,
    );
    await ask(screen, "9782723488525");
    await tapPhotoSquare(screen);
    await press(screen, "Ajouter une photo");

    // When
    await press(screen, "Lire les photos");

    // Then
    expect(
      screen.getByText("Aux prises avec Baggy et ses hommes"),
    ).toBeDefined();
    expect(field(screen).value).toBe("9782723489898");
    expect(screen.getByText("Dans Bibliothèque de Léa")).toBeDefined();
    expect(screen.queryByLabelText("Titre")).toBeNull();
    expect(isbnApi.asked).toEqual(["9782723488525"]);
  });

  it("says on the held card of the photos read who wishes the edition", async () => {
    // Given
    const screen = within(
      mountReadingPhotos(
        new FakeIsbnApi(unknownIsbn),
        undefined,
        undefined,
        undefined,
        {
          photoScanApi: new FakePhotoScanApi({
            ...heldWithNoCopy,
            wishes: tomsWishAndMine,
          }),
        },
      ).element as HTMLElement,
    );
    await tapPhotoSquare(screen);
    await press(screen, "Ajouter une photo");

    // When
    await press(screen, "Lire les photos");

    // Then
    expect(screen.getByText("Souhaité par Tom et moi")).toBeDefined();
  });

  it("says above the held card of the photos read that Libris holds it", async () => {
    // Given
    const screen = within(
      mountReadingPhotos(
        new FakeIsbnApi(unknownIsbn),
        undefined,
        undefined,
        undefined,
        { photoScanApi: new FakePhotoScanApi(heldWithNoCopy) },
      ).element as HTMLElement,
    );
    await tapPhotoSquare(screen);
    await press(screen, "Ajouter une photo");

    // When
    await press(screen, "Lire les photos");

    // Then
    expect(screen.getByText(heldSentence)).toBeDefined();
  });

  it("builds the held card of the photos read afresh", async () => {
    // Given
    summaryMeasures({ scrollHeight: 240, clientHeight: 118 });
    const screen = within(
      mountReadingPhotos(
        new FakeIsbnApi(summarised),
        undefined,
        undefined,
        undefined,
        {
          photoScanApi: new FakePhotoScanApi({
            ...heldWithACopy,
            edition: {
              ...onePiece2,
              summary: "Luffy affronte Baggy le clown.",
            },
          }),
        },
      ).element as HTMLElement,
    );
    await ask(screen, "9782723488525");
    await press(screen, "Lire la suite");
    await tapPhotoSquare(screen);
    await press(screen, "Ajouter une photo");

    // When
    await press(screen, "Lire les photos");

    // Then
    expect(screen.getByRole("button", { name: "Lire la suite" })).toBeDefined();
  });

  it("takes the sentence away with the form of the held card's pencil", async () => {
    // Given
    const screen = await heldCardFromPhotos();

    // When
    await press(screen, "Modifier");

    // Then
    expect(screen.getByLabelText("Titre")).toBeDefined();
    expect(screen.queryByText(heldSentence)).toBeNull();
  });

  it("hides the sentence under the photo block opened again", async () => {
    // Given
    const screen = await heldCardFromPhotos();

    // When
    await tapPhotoSquare(screen);

    // Then
    expect(screen.queryByText(heldSentence)).toBeNull();
  });

  it("shows the sentence again above the held card as the photo block closes", async () => {
    // Given
    const screen = await heldCardFromPhotos();
    await tapPhotoSquare(screen);

    // When
    await press(screen, "Fermer les photos");

    // Then
    const sentence = screen.getByText(heldSentence);
    const title = screen.getByRole("heading", { name: "Romance dawn" });
    expect(
      sentence.compareDocumentPosition(title) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });

  it("shows no sentence on the card of a lookup after the held card of the photos read", async () => {
    // Given
    const screen = await heldCardFromPhotos(new FakeIsbnApi(held));

    // When
    await ask(screen, "9782723488525");

    // Then
    await screen.findByRole("heading", { name: "Romance dawn" });
    expect(screen.queryByText(heldSentence)).toBeNull();
  });

  it("offers no pencil on the held card with a copy of the photos read", async () => {
    // Given
    const screen = within(
      mountReadingPhotos(
        new FakeIsbnApi(unknownIsbn),
        undefined,
        undefined,
        undefined,
        { photoScanApi: new FakePhotoScanApi(heldWithACopy) },
      ).element as HTMLElement,
    );
    await tapPhotoSquare(screen);
    await press(screen, "Ajouter une photo");

    // When
    await press(screen, "Lire les photos");

    // Then
    expect(screen.getByText("Dans Bibliothèque de Léa")).toBeDefined();
    expect(screen.queryByRole("button", { name: "Modifier" })).toBeNull();
  });

  it("shows no sentence on the held card of the photos read once the copy added there is removed", async () => {
    // Given
    const screen = within(
      mountReadingPhotos(
        new FakeIsbnApi(unknownIsbn),
        undefined,
        undefined,
        new FakeBookshelfApi(added),
        {
          photoScanApi: new FakePhotoScanApi(heldWithNoCopy),
          copiesApi: new FakeCopiesApi({ outcome: "removed" }),
        },
      ).element as HTMLElement,
    );
    await tapPhotoSquare(screen);
    await press(screen, "Ajouter une photo");
    await press(screen, "Lire les photos");
    await press(screen, "Ajouter à Bibliothèque de Léa");

    // When
    await removeCopy(screen);

    // Then
    expect(screen.getByText("Dans aucune de vos bibliothèques")).toBeDefined();
    expect(screen.queryByText(heldSentence)).toBeNull();
  });

  it("names the photo square the way back while the block is open", async () => {
    // Given
    const screen = openReadingPhotos(new FakeIsbnApi(unknownIsbn));

    // When
    await tapPhotoSquare(screen);

    // Then
    expect(
      screen.getByRole("button", { name: "Fermer les photos" }),
    ).toBeDefined();
    expect(
      screen.queryByRole("button", { name: "Photographier l'ouvrage" }),
    ).toBeNull();
  });

  it("keeps the camera on the photo square while the block is open", async () => {
    // Given
    const view = mountReadingPhotos(new FakeIsbnApi(unknownIsbn));

    // When
    await tapPhotoSquare(within(view.element as HTMLElement));

    // Then
    const button = within(view.element as HTMLElement).getByRole("button", {
      name: "Fermer les photos",
    });
    expect(button.contains(view.findComponent(Camera).element)).toBe(true);
  });

  it("closes the photo block on a second tap of the photo square", async () => {
    // Given
    const screen = openReadingPhotos(new FakeIsbnApi(unknownIsbn));
    await tapPhotoSquare(screen);

    // When
    await press(screen, "Fermer les photos");

    // Then
    expect(
      screen.queryByRole("button", { name: "Lire les photos" }),
    ).toBeNull();
    expect(
      screen.getByRole("button", { name: "Photographier l'ouvrage" }),
    ).toBeDefined();
  });

  it("closes the camera on a tap of the photo square", async () => {
    // Given
    const scanner = new FakeBarcodeScanner(true, neverRead);
    const screen = openReadingPhotos(new FakeIsbnApi(unknownIsbn), scanner);
    await screen.findByRole("button", { name: "Fermer la caméra" });

    // When
    await tapPhotoSquare(screen);

    // Then
    expect(scanner.stops).toBe(1);
    expect(
      screen.queryByRole("button", { name: "Fermer la caméra" }),
    ).toBeNull();
  });

  it("opens no camera on arrival once the photo square is tapped", async () => {
    // Given
    const availability = later<boolean>();
    const scanner = new ScannerAvailableOnDemand(availability.answer);
    const screen = openReadingPhotos(new FakeIsbnApi(unknownIsbn), scanner);
    await tapPhotoSquare(screen);

    // When
    availability.arrives(true);
    await flushPromises();

    // Then
    expect(
      screen.getByRole("button", { name: "Scanner le code-barres" }),
    ).toBeDefined();
    expect(
      screen.queryByRole("button", { name: "Fermer la caméra" }),
    ).toBeNull();
    expect(
      screen.getByRole("button", { name: "Fermer les photos" }),
    ).toBeDefined();
    expect(scanner.readsInto).toEqual([]);
  });

  it("gives the camera the place of the photo block on a tap of the scan square", async () => {
    // Given
    const scanner = new FakeBarcodeScanner(true, neverRead);
    const screen = openReadingPhotos(new FakeIsbnApi(unknownIsbn), scanner);
    await screen.findByRole("button", { name: "Fermer la caméra" });
    await tapPhotoSquare(screen);

    // When
    await press(screen, "Scanner le code-barres");

    // Then
    expect(
      screen.getByRole("button", { name: "Fermer la caméra" }),
    ).toBeDefined();
    expect(
      screen.queryByRole("button", { name: "Lire les photos" }),
    ).toBeNull();
    expect(
      screen.getByRole("button", { name: "Photographier l'ouvrage" }),
    ).toBeDefined();
  });

  it("closes the photo block on a search and shows its answer", async () => {
    // Given
    const screen = openReadingPhotos(new FakeIsbnApi(found));
    await tapPhotoSquare(screen);

    // When
    await ask(screen, "9782723488525");

    // Then
    expect(screen.getByRole("heading", { name: "Romance dawn" })).toBeDefined();
    expect(
      screen.queryByRole("button", { name: "Lire les photos" }),
    ).toBeNull();
  });

  it("empties the photo block on an add", async () => {
    // Given
    const screen = within(
      mountReadingPhotos(
        new FakeIsbnApi(found),
        undefined,
        undefined,
        new FakeBookshelfApi(added),
      ).element as HTMLElement,
    );
    await tapPhotoSquare(screen);
    await press(screen, "Ajouter une photo");
    await press(screen, "Ajouter une photo");
    await ask(screen, "9782723488525");

    // When
    await press(screen, "Ajouter à Bibliothèque de Léa");

    // Then
    await tapPhotoSquare(screen);
    expect(
      screen.getByRole("button", { name: "Lire les photos" }),
    ).toBeDefined();
    expect(
      screen.queryByRole("button", { name: "Retirer la photo" }),
    ).toBeNull();
  });

  it("takes the sentence of a failed photo scan away when a photo is added", async () => {
    // Given
    const screen = within(
      mountReadingPhotos(
        new FakeIsbnApi(found),
        undefined,
        undefined,
        undefined,
        {
          photoScanApi: new FakePhotoScanApi({
            outcome: "problem",
            type: "/problems/validation",
          }),
        },
      ).element as HTMLElement,
    );
    await tapPhotoSquare(screen);
    await press(screen, "Ajouter une photo");
    await press(screen, "Lire les photos");

    // When
    await press(screen, "Ajouter une photo");

    // Then
    expect(
      screen.getAllByRole("button", { name: "Retirer la photo" }),
    ).toHaveLength(2);
    expect(
      screen.queryByText("Photos refusées. Reprenez-les et réessayez."),
    ).toBeNull();
  });

  it("takes the sentence of a failed photo scan away when a photo is removed", async () => {
    // Given
    const screen = within(
      mountReadingPhotos(
        new FakeIsbnApi(found),
        undefined,
        undefined,
        undefined,
        {
          photoScanApi: new FakePhotoScanApi({
            outcome: "problem",
            type: "/problems/validation",
          }),
        },
      ).element as HTMLElement,
    );
    await tapPhotoSquare(screen);
    await press(screen, "Ajouter une photo");
    await press(screen, "Lire les photos");

    // When
    await press(screen, "Retirer la photo");

    // Then
    expect(
      screen.queryAllByRole("button", { name: "Retirer la photo" }),
    ).toHaveLength(0);
    expect(
      screen.queryByText("Photos refusées. Reprenez-les et réessayez."),
    ).toBeNull();
  });

  it("takes a photo into the block emptied by an add", async () => {
    // Given
    const screen = within(
      mountReadingPhotos(
        new FakeIsbnApi(found),
        undefined,
        undefined,
        new FakeBookshelfApi(added),
      ).element as HTMLElement,
    );
    await tapPhotoSquare(screen);
    await press(screen, "Ajouter une photo");
    await ask(screen, "9782723488525");
    await press(screen, "Ajouter à Bibliothèque de Léa");
    await tapPhotoSquare(screen);

    // When
    await press(screen, "Ajouter une photo");

    // Then
    expect(
      screen.getAllByRole("button", { name: "Retirer la photo" }),
    ).toHaveLength(1);
  });

  it("opens the block without the sentence after an add", async () => {
    // Given
    const screen = within(
      mountReadingPhotos(
        new FakeIsbnApi(found),
        undefined,
        undefined,
        new FakeBookshelfApi(added),
        {
          photoScanApi: new FakePhotoScanApi({
            outcome: "problem",
            type: "/problems/validation",
          }),
        },
      ).element as HTMLElement,
    );
    await tapPhotoSquare(screen);
    await press(screen, "Ajouter une photo");
    await ask(screen, "9782723488525");
    await tapPhotoSquare(screen);
    await press(screen, "Lire les photos");
    await press(screen, "Fermer les photos");

    // When
    await press(screen, "Ajouter à Bibliothèque de Léa");

    // Then
    await tapPhotoSquare(screen);
    expect(
      screen.getByRole("button", { name: "Lire les photos" }),
    ).toBeDefined();
    expect(
      screen.queryByText("Photos refusées. Reprenez-les et réessayez."),
    ).toBeNull();
  });

  it("keeps the photos through an add that fails", async () => {
    // Given
    const screen = within(
      mountReadingPhotos(
        new FakeIsbnApi(found),
        undefined,
        undefined,
        new FakeBookshelfApi(new Error("Libris does not answer")),
      ).element as HTMLElement,
    );
    await tapPhotoSquare(screen);
    await press(screen, "Ajouter une photo");
    await press(screen, "Ajouter une photo");
    await ask(screen, "9782723488525");

    // When
    await press(screen, "Ajouter à Bibliothèque de Léa");

    // Then
    await tapPhotoSquare(screen);
    expect(
      screen.getAllByRole("button", { name: "Retirer la photo" }),
    ).toHaveLength(2);
  });

  it("empties the photo block once photos are read into a form", async () => {
    // Given
    const screen = within(
      mountReadingPhotos(
        new FakeIsbnApi(unknownIsbn),
        undefined,
        undefined,
        undefined,
        { photoScanApi: new FakePhotoScanApi(scannedWithAnIsbn) },
      ).element as HTMLElement,
    );
    await tapPhotoSquare(screen);
    await press(screen, "Ajouter une photo");
    await press(screen, "Ajouter une photo");
    await press(screen, "Lire les photos");

    // When
    await tapPhotoSquare(screen);

    // Then
    expect(
      screen.getByRole("button", { name: "Lire les photos" }),
    ).toBeDefined();
    expect(
      screen.queryByRole("button", { name: "Retirer la photo" }),
    ).toBeNull();
  });

  it("empties the photo block once photos of a held edition are read", async () => {
    // Given
    const screen = within(
      mountReadingPhotos(
        new FakeIsbnApi(unknownIsbn),
        undefined,
        undefined,
        undefined,
        { photoScanApi: new FakePhotoScanApi(heldWithNoCopy) },
      ).element as HTMLElement,
    );
    await tapPhotoSquare(screen);
    await press(screen, "Ajouter une photo");
    await press(screen, "Ajouter une photo");
    await press(screen, "Lire les photos");

    // When
    await tapPhotoSquare(screen);

    // Then
    expect(
      screen.getByRole("button", { name: "Lire les photos" }),
    ).toBeDefined();
    expect(
      screen.queryByRole("button", { name: "Retirer la photo" }),
    ).toBeNull();
  });

  it("keeps the photos through a photo scan Libris does not answer", async () => {
    // Given
    const screen = within(
      mountReadingPhotos(
        new FakeIsbnApi(unknownIsbn),
        undefined,
        undefined,
        undefined,
        {
          photoScanApi: new FakePhotoScanApi(
            new Error("Libris does not answer"),
          ),
        },
      ).element as HTMLElement,
    );
    await tapPhotoSquare(screen);
    await press(screen, "Ajouter une photo");
    await press(screen, "Ajouter une photo");

    // When
    await press(screen, "Lire les photos");

    // Then
    expect(
      screen.getAllByRole("button", { name: "Retirer la photo" }),
    ).toHaveLength(2);
  });

  it("says why a photo scan failed under its button", async () => {
    // Given
    const screen = within(
      mountReadingPhotos(
        new FakeIsbnApi(unknownIsbn),
        undefined,
        undefined,
        undefined,
        {
          photoScanApi: new FakePhotoScanApi({
            outcome: "problem",
            type: "/problems/validation",
          }),
        },
      ).element as HTMLElement,
    );
    await tapPhotoSquare(screen);
    await press(screen, "Ajouter une photo");
    await press(screen, "Ajouter une photo");

    // When
    await press(screen, "Lire les photos");

    // Then
    expect(
      screen.getByText("Photos refusées. Reprenez-les et réessayez."),
    ).toBeDefined();
    expect(
      screen.getAllByRole("button", { name: "Retirer la photo" }),
    ).toHaveLength(2);
  });

  it("reads Lecture en cours… while the photo scan runs", async () => {
    // Given
    const screen = await openPhotosOfALateScan(new FakeIsbnApi(unknownIsbn));

    // When
    await press(screen, "Lire les photos");

    // Then
    expect(
      screen.getByRole<HTMLButtonElement>("button", {
        name: "Lecture en cours…",
      }).disabled,
    ).toBe(true);
  });

  it("accepts nothing on the photo square while the lookup runs", async () => {
    // Given
    const screen = openReadingPhotos(
      new FakeIsbnApi(new Promise<IsbnAnswer>(() => {})),
    );
    const square = await screen.findByRole<HTMLButtonElement>("button", {
      name: "Photographier l'ouvrage",
    });
    await ask(screen, "9782723488525");

    // When
    await fireEvent.click(square);
    await flushPromises();

    // Then
    expect(square.disabled).toBe(true);
    expect(
      screen.queryByRole("button", { name: "Lire les photos" }),
    ).toBeNull();
  });

  it("accepts nothing on the photo square while the add runs", async () => {
    // Given
    const screen = within(
      mountReadingPhotos(
        new FakeIsbnApi(found),
        undefined,
        undefined,
        new FakeBookshelfApi(new Promise<AddAnswer>(() => {})),
      ).element as HTMLElement,
    );
    const square = await screen.findByRole<HTMLButtonElement>("button", {
      name: "Photographier l'ouvrage",
    });
    await ask(screen, "9782723488525");
    await press(screen, "Ajouter à Bibliothèque de Léa");

    // When
    await fireEvent.click(square);
    await flushPromises();

    // Then
    expect(square.disabled).toBe(true);
    expect(
      screen.queryByRole("button", { name: "Lire les photos" }),
    ).toBeNull();
    expect(
      screen.getByRole("button", { name: "Ajout en cours…" }),
    ).toBeDefined();
  });

  it("accepts nothing on the magnifier while the photo scan runs", async () => {
    // Given
    const api = new FakeIsbnApi(found);
    const screen = await openScanningPhotos(api);
    await fireEvent.input(field(screen), {
      target: { value: "9782723488525" },
    });

    // When
    await press(screen, "Chercher");

    // Then
    expect(
      screen.getByRole<HTMLButtonElement>("button", { name: "Chercher" })
        .disabled,
    ).toBe(true);
    expect(api.asked).toEqual([]);
    expect(
      screen.getByRole("button", { name: "Lecture en cours…" }),
    ).toBeDefined();
  });

  it("asks nothing on the go key while the photo scan runs", async () => {
    // Given
    const api = new FakeIsbnApi(found);
    const screen = await openScanningPhotos(api);
    await fireEvent.input(field(screen), {
      target: { value: "9782723488525" },
    });

    // When
    await pressTheGoKey(screen);

    // Then
    expect(api.asked).toEqual([]);
  });

  it("opens no camera on the square while the photo scan runs", async () => {
    // Given
    const scanner = new FakeBarcodeScanner(true, neverRead);
    const screen = await openScanningPhotos(
      new FakeIsbnApi(unknownIsbn),
      scanner,
    );

    // When
    await press(screen, "Scanner le code-barres");

    // Then
    expect(
      screen.getByRole<HTMLButtonElement>("button", {
        name: "Scanner le code-barres",
      }).disabled,
    ).toBe(true);
    expect(
      screen.queryByRole("button", { name: "Fermer la caméra" }),
    ).toBeNull();
    expect(
      screen.getByRole("button", { name: "Lecture en cours…" }),
    ).toBeDefined();
    expect(scanner.readsInto).toHaveLength(1);
  });

  it("keeps the photo block on the photo square while the photo scan runs", async () => {
    // Given
    const screen = await openScanningPhotos(new FakeIsbnApi(unknownIsbn));

    // When
    await press(screen, "Fermer les photos");

    // Then
    expect(
      screen.getByRole<HTMLButtonElement>("button", {
        name: "Fermer les photos",
      }).disabled,
    ).toBe(true);
    expect(
      screen.getByRole("button", { name: "Lecture en cours…" }),
    ).toBeDefined();
    expect(
      screen.getByRole("button", { name: "Retirer la photo" }),
    ).toBeDefined();
  });

  it("readies the beep when the camera opens", async () => {
    // Given
    const beeper = new FakeBeeper();

    // When
    mountView(
      new FakeIsbnApi(unknownIsbn),
      new FakeBarcodeScanner(true, neverRead),
      undefined,
      undefined,
      undefined,
      beeper,
    );
    await flushPromises();

    // Then
    expect(beeper.readies).toBe(1);
  });

  it("runs the lookup with the first code the camera reads", async () => {
    // Given
    const api = new FakeIsbnApi(held);
    const scanner = new FakeBarcodeScanner(true, "9782723488525");

    // When
    const screen = open(api, scanner);
    await flushPromises();

    // Then
    expect(api.asked).toEqual(["9782723488525"]);
    expect(field(screen).value).toBe("9782723488525");
    expect(screen.getByText("Romance dawn")).toBeDefined();
    expect(
      screen.getByRole("button", { name: "Scanner le code-barres" }),
    ).toBeDefined();
  });

  it("closes the camera on the cross and opens it again on the barcode", async () => {
    // Given
    const scanner = new FakeBarcodeScanner(true, neverRead);
    const screen = open(new FakeIsbnApi(unknownIsbn), scanner);
    await flushPromises();

    // When
    await press(screen, "Fermer la caméra");
    await press(screen, "Scanner le code-barres");

    // Then
    expect(scanner.stops).toBe(1);
    expect(scanner.readsInto).toHaveLength(2);
  });

  it("gives the camera the place of the card", async () => {
    // Given
    const screen = await answeredUnderClosedCamera(new FakeIsbnApi(found));

    // When
    await press(screen, "Scanner le code-barres");

    // Then
    expect(
      screen.getByRole("button", { name: "Fermer la caméra" }),
    ).toBeDefined();
    expect(screen.queryByRole("heading", { name: "Romance dawn" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Modifier" })).toBeNull();
    expect(
      screen.queryByRole("button", { name: "Ajouter à Bibliothèque de Léa" }),
    ).toBeNull();
  });

  it("shows the card again as left when the camera closes", async () => {
    // Given
    summaryMeasures({ scrollHeight: 240, clientHeight: 118 });
    const screen = await answeredUnderClosedCamera(new FakeIsbnApi(summarised));
    await press(screen, "Couverture Open Library");
    await press(screen, "Lire la suite");
    await press(screen, "Scanner le code-barres");

    // When
    await press(screen, "Fermer la caméra");

    // Then
    expect(
      screen
        .getByRole("img", { name: "Couverture de Romance dawn" })
        .getAttribute("src"),
    ).toBe("https://covers.openlibrary.org/b/id/1-L.jpg");
    expect(screen.queryByRole("button", { name: "Lire la suite" })).toBeNull();
    expect(screen.getByRole("button", { name: "Modifier" })).toBeDefined();
  });

  it("gives the photo block the place of the card", async () => {
    // Given
    const screen = await answeredUnderClosedCamera(
      new FakeIsbnApi(found),
      openReadingPhotos,
    );

    // When
    await tapPhotoSquare(screen);

    // Then
    expect(screen.queryByRole("heading", { name: "Romance dawn" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Modifier" })).toBeNull();
    expect(
      screen.queryByRole("button", { name: "Ajouter à Bibliothèque de Léa" }),
    ).toBeNull();
  });

  it("shows the card again as left when the photo block closes", async () => {
    // Given
    summaryMeasures({ scrollHeight: 240, clientHeight: 118 });
    const screen = await answeredUnderClosedCamera(
      new FakeIsbnApi(summarised),
      openReadingPhotos,
    );
    await press(screen, "Couverture Open Library");
    await press(screen, "Lire la suite");
    await tapPhotoSquare(screen);

    // When
    await press(screen, "Fermer les photos");

    // Then
    expect(
      screen
        .getByRole("img", { name: "Couverture de Romance dawn" })
        .getAttribute("src"),
    ).toBe("https://covers.openlibrary.org/b/id/1-L.jpg");
    expect(screen.queryByRole("button", { name: "Lire la suite" })).toBeNull();
    expect(screen.getByRole("button", { name: "Modifier" })).toBeDefined();
  });

  it("hides the sentence of a failed lookup while the photo block is open", async () => {
    // Given
    const screen = openReadingPhotos(
      new FakeIsbnApi(new TypeError("Failed to fetch")),
    );
    await ask(screen, "9782723488525");

    // When
    await tapPhotoSquare(screen);

    // Then
    expect(
      screen.queryByText(
        "Erreur lors de la recherche, veuillez réessayer plus tard.",
      ),
    ).toBeNull();
  });

  it("shows the sentence of a failed lookup again when the photo block closes", async () => {
    // Given
    const screen = openReadingPhotos(
      new FakeIsbnApi(new TypeError("Failed to fetch")),
    );
    await ask(screen, "9782723488525");
    await tapPhotoSquare(screen);

    // When
    await press(screen, "Fermer les photos");

    // Then
    expect(
      screen.getByText(
        "Erreur lors de la recherche, veuillez réessayer plus tard.",
      ),
    ).toBeDefined();
  });

  it("hides the sentence of a failed lookup while the camera is open", async () => {
    // Given
    const screen = await answeredUnderClosedCamera(
      new FakeIsbnApi(new TypeError("Failed to fetch")),
    );

    // When
    await press(screen, "Scanner le code-barres");

    // Then
    expect(
      screen.getByRole("button", { name: "Fermer la caméra" }),
    ).toBeDefined();
    expect(
      screen.queryByText(
        "Erreur lors de la recherche, veuillez réessayer plus tard.",
      ),
    ).toBeNull();
  });

  it("shows the sentence of a failed lookup again when the camera closes", async () => {
    // Given
    const screen = await answeredUnderClosedCamera(
      new FakeIsbnApi(new TypeError("Failed to fetch")),
    );
    await press(screen, "Scanner le code-barres");

    // When
    await press(screen, "Fermer la caméra");

    // Then
    expect(
      screen.getByText(
        "Erreur lors de la recherche, veuillez réessayer plus tard.",
      ),
    ).toBeDefined();
  });

  it("replaces the form by the answer of the code the camera reads", async () => {
    // Given
    const screen = open(
      new FakeIsbnApi(found),
      new FakeBarcodeScanner(true, "9782723488525"),
    );
    await flushPromises();
    await press(screen, "Modifier");
    await fireEvent.input(screen.getByRole("textbox", { name: "Titre" }), {
      target: { value: "Romance Dawn" },
    });

    // When
    await press(screen, "Scanner le code-barres");

    // Then
    expect(screen.getByRole("heading", { name: "Romance dawn" })).toBeDefined();
    expect(screen.queryByRole("textbox", { name: "Titre" })).toBeNull();
    await press(screen, "Modifier");
    expect(
      screen.getByRole<HTMLInputElement>("textbox", { name: "Titre" }).value,
    ).toBe("Romance dawn");
  });

  it("says nothing when the reader refuses the camera", async () => {
    // Given
    const scanner = refusingCamera();

    // When
    const screen = open(new FakeIsbnApi(unknownIsbn), scanner);
    await flushPromises();

    // Then
    expect(screen.queryByText(cameraRefusedSentence)).toBeNull();
    expect(
      screen.queryByRole("button", { name: "Fermer la caméra" }),
    ).toBeNull();
    expect(screen.queryByText("ISBN invalide")).toBeNull();
    expect(
      screen.queryByText(
        "Erreur lors de la recherche, veuillez réessayer plus tard.",
      ),
    ).toBeNull();
    expect(
      screen.getByRole("button", { name: "Scanner le code-barres" }),
    ).toBeDefined();
  });

  it("says over the card that the camera is refused on a tap of the square", async () => {
    // Given
    const screen = open(new FakeIsbnApi(found), refusingCamera());
    await flushPromises();
    await ask(screen, "9782723488525");

    // When
    await press(screen, "Scanner le code-barres");

    // Then
    const sentence = screen.getByText(cameraRefusedSentence);
    const heading = screen.getByRole("heading", { name: "Romance dawn" });
    expect(
      sentence.compareDocumentPosition(heading) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    expect(
      screen.getByRole("button", { name: "Scanner le code-barres" }),
    ).toBeDefined();
    expect(
      screen.queryByRole("button", { name: "Fermer la caméra" }),
    ).toBeNull();
  });

  it("keeps the message of a refused ISBN under the sentence", async () => {
    // Given
    const screen = open(new FakeIsbnApi(found), refusingCamera());
    await flushPromises();
    await ask(screen, "abc");

    // When
    await press(screen, "Scanner le code-barres");

    // Then
    const sentence = screen.getByText(cameraRefusedSentence);
    const message = screen.getByText("ISBN invalide");
    expect(
      sentence.compareDocumentPosition(message) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });

  it("removes the sentence of a refused camera on a search", async () => {
    // Given
    const screen = open(new FakeIsbnApi(found), refusingCamera());
    await flushPromises();
    await press(screen, "Scanner le code-barres");
    screen.getByText(cameraRefusedSentence);

    // When
    await ask(screen, "9782723488525");

    // Then
    expect(screen.getByText("Romance dawn")).toBeDefined();
    expect(screen.queryByText(cameraRefusedSentence)).toBeNull();
  });

  it("opens the camera on a tap once it is allowed, the sentence gone", async () => {
    // Given
    const scanner = refusingCamera();
    const screen = open(new FakeIsbnApi(found), scanner);
    await flushPromises();
    await press(screen, "Scanner le code-barres");
    screen.getByText(cameraRefusedSentence);
    scanner.cameraAllowed();

    // When
    await press(screen, "Scanner le code-barres");

    // Then
    expect(
      screen.getByRole("button", { name: "Fermer la caméra" }),
    ).toBeDefined();
    expect(screen.queryByText(cameraRefusedSentence)).toBeNull();
    expect(scanner.readsInto).toHaveLength(3);
  });

  it("opens no camera on the square while the lookup runs", async () => {
    // Given
    const api = new FakeIsbnApi(new Promise<IsbnAnswer>(() => {}));
    const scanner = new FakeBarcodeScanner(true, null);
    const screen = open(api, scanner);
    await flushPromises();
    await ask(screen, "9782723488525");

    // When
    await press(screen, "Scanner le code-barres");

    // Then
    expect(
      screen.getByRole<HTMLButtonElement>("button", {
        name: "Scanner le code-barres",
      }).disabled,
    ).toBe(true);
    expect(scanner.readsInto).toHaveLength(1);
    expect(api.asked).toEqual(["9782723488525"]);
  });

  it("offers to add the edition under the card", async () => {
    // Given
    const screen = open(new FakeIsbnApi(found));

    // When
    await ask(screen, "9782723488525");

    // Then
    const button = screen.getByRole("button", {
      name: "Ajouter à Bibliothèque de Léa",
    });
    expect(
      screen.getByText("9782723488525").compareDocumentPosition(button) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });

  it("offers to add another copy of an edition the reader has", async () => {
    // Given
    const screen = open(new FakeIsbnApi(onLeasBookshelf));

    // When
    await ask(screen, "9782723488525");

    // Then
    expect(
      screen.getByRole("button", { name: "Ajouter à Bibliothèque de Léa" }),
    ).toBeDefined();
  });

  it("offers the add under the empty form of an unknown ISBN", async () => {
    // Given
    const screen = open(new FakeIsbnApi(unknownIsbn));

    // When
    await ask(screen, "9782000000006");

    // Then
    expect(
      screen.getByRole("button", { name: "Ajouter à Bibliothèque de Léa" }),
    ).toBeDefined();
  });

  it("is busy while the add runs", async () => {
    // Given
    const view = mountView(
      new FakeIsbnApi(found),
      undefined,
      new FakeBookshelfApi(new Promise<AddAnswer>(() => {})),
    );
    const screen = within(view.element as HTMLElement);
    await ask(screen, "9782723488525");

    // When
    await press(screen, "Ajouter à Bibliothèque de Léa");

    // Then
    const button = screen.getByRole<HTMLButtonElement>("button", {
      name: "Ajout en cours…",
    });
    expect(button.disabled).toBe(true);
    expect(button.contains(view.findComponent(BusySpinner).element)).toBe(true);
    expect(
      screen.queryByRole("button", { name: "Ajouter à Bibliothèque de Léa" }),
    ).toBeNull();
  });

  it("accepts nothing on the card while the add runs", async () => {
    // Given
    const screen = open(
      new FakeIsbnApi(covered),
      undefined,
      new FakeBookshelfApi(new Promise<AddAnswer>(() => {})),
    );
    await ask(screen, "9782723488525");

    // When
    await press(screen, "Ajouter à Bibliothèque de Léa");

    // Then
    expect(
      screen
        .getAllByRole<HTMLButtonElement>("button", {
          name: /^Modifier$|^Couverture /,
        })
        .map((button) => button.disabled),
    ).toEqual([true, true, true]);
  });

  it("accepts no cross on the form while the add runs", async () => {
    // Given
    const screen = open(
      new FakeIsbnApi(found),
      undefined,
      new FakeBookshelfApi(new Promise<AddAnswer>(() => {})),
    );
    await ask(screen, "9782723488525");
    await press(screen, "Modifier");

    // When
    await press(screen, "Ajouter à Bibliothèque de Léa");

    // Then
    expect(
      screen.getByRole<HTMLButtonElement>("button", {
        name: "Annuler les modifications",
      }).disabled,
    ).toBe(true);
  });

  it("asks nothing on the go key while the add runs", async () => {
    // Given
    const api = new FakeIsbnApi(found);
    const screen = open(
      api,
      undefined,
      new FakeBookshelfApi(new Promise<AddAnswer>(() => {})),
    );
    await ask(screen, "9782723488525");
    await press(screen, "Ajouter à Bibliothèque de Léa");
    await fireEvent.input(field(screen), {
      target: { value: "9782723489898" },
    });

    // When
    await pressTheGoKey(screen);

    // Then
    expect(api.asked).toEqual(["9782723488525"]);
    expect(
      screen.getByRole("button", { name: "Ajout en cours…" }),
    ).toBeDefined();
  });

  it("accepts nothing on the magnifier while the add runs", async () => {
    // Given
    const api = new FakeIsbnApi(found);
    const screen = open(
      api,
      undefined,
      new FakeBookshelfApi(new Promise<AddAnswer>(() => {})),
    );
    await ask(screen, "9782723488525");
    await press(screen, "Ajouter à Bibliothèque de Léa");
    await fireEvent.input(field(screen), {
      target: { value: "9782723489898" },
    });

    // When
    await press(screen, "Chercher");

    // Then
    expect(
      screen.getByRole<HTMLButtonElement>("button", { name: "Chercher" })
        .disabled,
    ).toBe(true);
    expect(api.asked).toEqual(["9782723488525"]);
    expect(
      screen.getByRole("button", { name: "Ajout en cours…" }),
    ).toBeDefined();
  });

  it("opens no camera on the square while the add runs", async () => {
    // Given
    const scanner = new FakeBarcodeScanner(true, null);
    const screen = open(
      new FakeIsbnApi(found),
      scanner,
      new FakeBookshelfApi(new Promise<AddAnswer>(() => {})),
    );
    await flushPromises();
    await ask(screen, "9782723488525");
    await press(screen, "Ajouter à Bibliothèque de Léa");

    // When
    await press(screen, "Scanner le code-barres");

    // Then
    expect(
      screen.getByRole<HTMLButtonElement>("button", {
        name: "Scanner le code-barres",
      }).disabled,
    ).toBe(true);
    expect(scanner.readsInto).toHaveLength(1);
    expect(
      screen.queryByRole("button", { name: "Fermer la caméra" }),
    ).toBeNull();
    expect(
      screen.getByRole("button", { name: "Ajout en cours…" }),
    ).toBeDefined();
  });

  it("adds the edition of the card to the reader's default bookshelf", async () => {
    // Given
    const bookshelfApi = new FakeBookshelfApi(added);
    const screen = open(new FakeIsbnApi(found), undefined, bookshelfApi);
    await ask(screen, "9782723488525");

    // When
    await press(screen, "Ajouter à Bibliothèque de Léa");

    // Then
    expect(bookshelfApi.asked).toEqual([
      {
        bookshelfId: lea.defaultBookshelf.id,
        edition: onePiece1,
        coverSource: null,
      },
    ]);
  });

  it("adds the edition of the card of an ISBN Libris holds", async () => {
    // Given
    const bookshelfApi = new FakeBookshelfApi(added);
    const screen = open(new FakeIsbnApi(held), undefined, bookshelfApi);
    await ask(screen, "9782723488525");

    // When
    await press(screen, "Ajouter à Bibliothèque de Léa");

    // Then
    expect(bookshelfApi.asked).toEqual([
      {
        bookshelfId: lea.defaultBookshelf.id,
        edition: onePiece1,
        coverSource: null,
      },
    ]);
    expect(screen.getByText("Dans Bibliothèque de Léa")).toBeDefined();
  });

  it("adds the cover the card shows", async () => {
    // Given
    const bookshelfApi = new FakeBookshelfApi(added);
    const screen = open(new FakeIsbnApi(covered), undefined, bookshelfApi);
    await ask(screen, "9782723488525");
    await press(screen, "Couverture Open Library");

    // When
    await press(screen, "Ajouter à Bibliothèque de Léa");

    // Then
    expect(bookshelfApi.asked.map(({ coverSource }) => coverSource)).toEqual([
      "Open Library",
    ]);
  });

  it("shows the copy it added and still offers the add", async () => {
    // Given
    const screen = open(
      new FakeIsbnApi(found),
      undefined,
      new FakeBookshelfApi(added),
    );
    await ask(screen, "9782723488525");

    // When
    await press(screen, "Ajouter à Bibliothèque de Léa");

    // Then
    expect(screen.getByText("Dans Bibliothèque de Léa")).toBeDefined();
    expect(screen.queryByText("Dans aucune de vos bibliothèques")).toBeNull();
    expect(
      screen.getByRole("button", { name: "Ajouter à Bibliothèque de Léa" }),
    ).toBeDefined();
    expect(
      screen.queryByRole("button", { name: "Ajout en cours…" }),
    ).toBeNull();
  });

  it("says no wish read before the add on the card it added", async () => {
    // Given
    const screen = open(
      new FakeIsbnApi({ ...held, wishes: tomsWishAndMine }),
      undefined,
      new FakeBookshelfApi(added),
    );
    await ask(screen, "9782723488525");

    // When
    await press(screen, "Ajouter à Bibliothèque de Léa");

    // Then
    expect(screen.getByText("Dans Bibliothèque de Léa")).toBeDefined();
    expect(screen.queryByText(/souhait/i)).toBeNull();
  });

  it("shows the card of the edition it added in place of the form", async () => {
    // Given
    const screen = open(
      new FakeIsbnApi(found),
      undefined,
      new FakeBookshelfApi(added),
    );
    await ask(screen, "9782723488525");
    await press(screen, "Modifier");
    await fireEvent.input(screen.getByRole("textbox", { name: "Titre" }), {
      target: { value: "Romance Dawn" },
    });

    // When
    await press(screen, "Ajouter à Bibliothèque de Léa");

    // Then
    expect(screen.getByRole("heading", { name: "Romance Dawn" })).toBeDefined();
    expect(screen.queryByRole("textbox", { name: "Titre" })).toBeNull();
    expect(screen.getByText("Dans Bibliothèque de Léa")).toBeDefined();
  });

  it("offers no pencil on the card it added", async () => {
    // Given
    const screen = open(
      new FakeIsbnApi(found),
      undefined,
      new FakeBookshelfApi(added),
    );
    await ask(screen, "9782723488525");

    // When
    await press(screen, "Ajouter à Bibliothèque de Léa");

    // Then
    expect(screen.queryByRole("button", { name: "Modifier" })).toBeNull();
  });

  it("keeps on the card the cover it added", async () => {
    // Given
    const screen = open(
      new FakeIsbnApi(covered),
      undefined,
      new FakeBookshelfApi(added),
    );
    await ask(screen, "9782723488525");
    await press(screen, "Couverture Open Library");

    // When
    await press(screen, "Ajouter à Bibliothèque de Léa");

    // Then
    expect(
      screen
        .getByRole("img", { name: "Couverture de Romance dawn" })
        .getAttribute("src"),
    ).toBe("https://covers.openlibrary.org/b/id/1-L.jpg");
    expect(screen.getByText("Open Library")).toBeDefined();
    expect(
      screen.getAllByRole("button", { name: /^Couverture / }),
    ).toHaveLength(1);
  });

  it("keeps on the card the cover it sent, not one tapped while the add runs", async () => {
    // Given
    let land: (answer: AddAnswer) => void = () => {};
    const screen = open(
      new FakeIsbnApi(covered),
      undefined,
      new FakeBookshelfApi(
        new Promise<AddAnswer>((resolve) => (land = resolve)),
      ),
    );
    await ask(screen, "9782723488525");
    await press(screen, "Ajouter à Bibliothèque de Léa");
    await press(screen, "Couverture Open Library");

    // When
    land(added);
    await flushPromises();

    // Then
    expect(
      screen
        .getByRole("img", { name: "Couverture de Romance dawn" })
        .getAttribute("src"),
    ).toBe("https://inventaire.io/img/1");
    expect(screen.getByText("inventaire.io")).toBeDefined();
  });

  it("counts the copy it added beside the one the reader had", async () => {
    // Given
    const screen = open(
      new FakeIsbnApi(onLeasBookshelf),
      undefined,
      new FakeBookshelfApi(added),
    );
    await ask(screen, "9782723488525");

    // When
    await press(screen, "Ajouter à Bibliothèque de Léa");

    // Then
    expect(screen.getByText("Dans Bibliothèque de Léa")).toBeDefined();
    expect(screen.getByText("2 exemplaires")).toBeDefined();
  });

  it("counts the copy of a second add beside the first", async () => {
    // Given
    const screen = open(
      new FakeIsbnApi(found),
      undefined,
      new FakeBookshelfApi(added),
    );
    await ask(screen, "9782723488525");
    await press(screen, "Ajouter à Bibliothèque de Léa");

    // When
    await press(screen, "Ajouter à Bibliothèque de Léa");

    // Then
    expect(screen.getByText("Dans Bibliothèque de Léa")).toBeDefined();
    expect(screen.getByText("2 exemplaires")).toBeDefined();
  });

  it("asks for a copy by the id the add answered once the copy it added is removed", async () => {
    // Given
    const bookshelfApi = new FakeBookshelfApi(added);
    const screen = open(
      new FakeIsbnApi(found),
      undefined,
      bookshelfApi,
      undefined,
      new FakeCopiesApi({ outcome: "removed" }),
    );
    await ask(screen, "9782723488525");
    await press(screen, "Ajouter à Bibliothèque de Léa");
    await removeCopy(screen);

    // When
    await press(screen, "Ajouter à Bibliothèque de Léa");

    // Then
    expect(bookshelfApi.askedHeld).toEqual([
      { bookshelfId: lea.defaultBookshelf.id, editionId: held.id },
    ]);
    expect(bookshelfApi.asked).toHaveLength(1);
  });

  it("sends the edition once for two adds and keeps its title and cover on the card", async () => {
    // Given
    const bookshelfApi = new FakeBookshelfApi(added);
    const screen = open(new FakeIsbnApi(covered), undefined, bookshelfApi);
    await ask(screen, "9782723488525");
    await press(screen, "Modifier");
    await press(screen, "Couverture Open Library");
    await fireEvent.input(screen.getByRole("textbox", { name: "Titre" }), {
      target: { value: "Romance Dawn" },
    });
    await press(screen, "Ajouter à Bibliothèque de Léa");

    // When
    await press(screen, "Ajouter à Bibliothèque de Léa");

    // Then
    expect(bookshelfApi.asked).toEqual([
      {
        bookshelfId: lea.defaultBookshelf.id,
        edition: { ...onePiece1, title: "Romance Dawn" },
        coverSource: "Open Library",
      },
    ]);
    expect(
      screen
        .getByRole("img", { name: "Couverture de Romance Dawn" })
        .getAttribute("src"),
    ).toBe("https://covers.openlibrary.org/b/id/1-L.jpg");
  });

  it("keeps the copy it added on the card while a second add runs", async () => {
    // Given
    const answers = [added, new Promise<AddAnswer>(() => {})];
    const screen = open(
      new FakeIsbnApi(found),
      undefined,
      new FakeBookshelfApi(() => answers.shift()!),
    );
    await ask(screen, "9782723488525");
    await press(screen, "Modifier");
    await press(screen, "Ajouter à Bibliothèque de Léa");

    // When
    await press(screen, "Ajouter à Bibliothèque de Léa");

    // Then
    expect(
      screen.getByRole("button", { name: "Ajout en cours…" }),
    ).toBeDefined();
    expect(screen.getByText("Dans Bibliothèque de Léa")).toBeDefined();
  });

  it("keeps the copy it added on the card when a second add fails", async () => {
    // Given
    const answers = [added, new TypeError("Failed to fetch")];
    const screen = open(
      new FakeIsbnApi(found),
      undefined,
      new FakeBookshelfApi(() => answers.shift()!),
    );
    await ask(screen, "9782723488525");
    await press(screen, "Modifier");
    await press(screen, "Ajouter à Bibliothèque de Léa");

    // When
    await press(screen, "Ajouter à Bibliothèque de Léa");

    // Then
    expect(
      screen.getByText("Erreur lors de l'ajout, veuillez réessayer plus tard."),
    ).toBeDefined();
    expect(screen.getByText("Dans Bibliothèque de Léa")).toBeDefined();
  });

  it("forgets the failed second add once the copy of the first is removed", async () => {
    // Given
    const answers = [added, new TypeError("Failed to fetch")];
    const screen = open(
      new FakeIsbnApi(found),
      undefined,
      new FakeBookshelfApi(() => answers.shift()!),
      undefined,
      new FakeCopiesApi({ outcome: "removed" }),
    );
    await ask(screen, "9782723488525");
    await press(screen, "Ajouter à Bibliothèque de Léa");
    await press(screen, "Ajouter à Bibliothèque de Léa");

    // When
    await removeCopy(screen);

    // Then
    expect(screen.getByText("Dans aucune de vos bibliothèques")).toBeDefined();
    expect(errorsOn(screen)).toEqual([]);
  });

  it("offers the add again on the next card", async () => {
    // Given
    const screen = open(
      new FakeIsbnApi(found),
      undefined,
      new FakeBookshelfApi(added),
    );
    await ask(screen, "9782723488525");
    await press(screen, "Ajouter à Bibliothèque de Léa");

    // When
    await ask(screen, "9782723488525");

    // Then
    expect(screen.getByText("Dans aucune de vos bibliothèques")).toBeDefined();
    expect(
      screen.getByRole("button", { name: "Ajouter à Bibliothèque de Léa" }),
    ).toBeDefined();
  });

  it("says the add failed under the button and offers it again", async () => {
    // Given
    const screen = open(
      new FakeIsbnApi(found),
      undefined,
      new FakeBookshelfApi(new TypeError("Failed to fetch")),
    );
    await ask(screen, "9782723488525");

    // When
    await press(screen, "Ajouter à Bibliothèque de Léa");

    // Then
    const button = screen.getByRole<HTMLButtonElement>("button", {
      name: "Ajouter à Bibliothèque de Léa",
    });
    expect(button.disabled).toBe(false);
    expect(
      button.compareDocumentPosition(
        screen.getByText(
          "Erreur lors de l'ajout, veuillez réessayer plus tard.",
        ),
      ) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    expect(screen.getByText("Dans aucune de vos bibliothèques")).toBeDefined();
  });

  it("forgets the failed add on the next card", async () => {
    // Given
    const screen = open(
      new FakeIsbnApi(found),
      undefined,
      new FakeBookshelfApi(new TypeError("Failed to fetch")),
    );
    await ask(screen, "9782723488525");
    await press(screen, "Ajouter à Bibliothèque de Léa");

    // When
    await ask(screen, "9782723488525");

    // Then
    expect(
      screen.queryByText(
        "Erreur lors de l'ajout, veuillez réessayer plus tard.",
      ),
    ).toBeNull();
    expect(
      screen.getByRole<HTMLButtonElement>("button", {
        name: "Ajouter à Bibliothèque de Léa",
      }).disabled,
    ).toBe(false);
  });

  it("removes a copy from the card of an ISBN Libris holds", async () => {
    // Given
    const isbnApi = new FakeIsbnApi(heldTwiceOnLeas);
    const copiesApi = new FakeCopiesApi({ outcome: "removed" });
    const screen = open(isbnApi, undefined, undefined, undefined, copiesApi);
    await ask(screen, "9782723488525");

    // When
    await removeCopy(screen);

    // Then
    expect(screen.getByText("Dans Bibliothèque de Léa")).toBeDefined();
    expect(screen.queryByText("2 exemplaires")).toBeNull();
    expect(copiesApi.asked).toHaveLength(1);
    expect(idsOf(heldTwiceOnLeas)).toContain(copiesApi.asked[0]);
    expect(isbnApi.asked).toHaveLength(1);
  });

  it("offers the add again once a copy is removed from the card it added", async () => {
    // Given
    const screen = open(
      new FakeIsbnApi(heldOnChambre),
      undefined,
      new FakeBookshelfApi(added),
      undefined,
      new FakeCopiesApi({ outcome: "removed" }),
    );
    await ask(screen, "9782723488525");
    await press(screen, "Ajouter à Bibliothèque de Léa");

    // When
    await removeCopy(screen, "Dans Chambre");

    // Then
    expect(screen.getByText("Dans Bibliothèque de Léa")).toBeDefined();
    expect(screen.queryByText("Dans Chambre")).toBeNull();
    expect(
      screen.getAllByRole("button", { name: "Retirer un exemplaire" }),
    ).toHaveLength(1);
    expect(
      screen.getByRole("button", { name: "Ajouter à Bibliothèque de Léa" }),
    ).toBeDefined();
  });

  it("says no bookshelf holds a copy once the copy it added is removed", async () => {
    // Given
    const screen = open(
      new FakeIsbnApi(found),
      undefined,
      new FakeBookshelfApi(added),
      undefined,
      new FakeCopiesApi({ outcome: "removed" }),
    );
    await ask(screen, "9782723488525");
    await press(screen, "Ajouter à Bibliothèque de Léa");

    // When
    await removeCopy(screen);

    // Then
    expect(screen.getByText("Dans aucune de vos bibliothèques")).toBeDefined();
    expect(
      screen.getByRole("button", { name: "Ajouter à Bibliothèque de Léa" }),
    ).toBeDefined();
  });

  it("says no wish read before the add once the copy it added is removed", async () => {
    // Given
    const screen = open(
      new FakeIsbnApi({ ...held, wishes: tomsWishAndMine }),
      undefined,
      new FakeBookshelfApi(added),
      undefined,
      new FakeCopiesApi({ outcome: "removed" }),
    );
    await ask(screen, "9782723488525");
    await press(screen, "Ajouter à Bibliothèque de Léa");

    // When
    await removeCopy(screen);

    // Then
    expect(screen.getByText("Dans aucune de vos bibliothèques")).toBeDefined();
    expect(screen.queryByText(/souhait/i)).toBeNull();
  });

  it("still says who else wishes the edition once the copy it added is removed", async () => {
    // Given
    const screen = open(
      new FakeIsbnApi(found),
      undefined,
      new FakeBookshelfApi({
        ...added,
        wishes: { mine: null, others: tomsWishAndMine.others },
      }),
      undefined,
      new FakeCopiesApi({ outcome: "removed" }),
    );
    await ask(screen, "9782723488525");
    await press(screen, "Ajouter à Bibliothèque de Léa");

    // When
    await removeCopy(screen);

    // Then
    expect(screen.getByText("Dans aucune de vos bibliothèques")).toBeDefined();
    expect(screen.getByText("Souhaité par Tom")).toBeDefined();
  });

  it("shows the card as Libris holds it once the copy it added is removed", async () => {
    // Given
    const screen = open(
      new FakeIsbnApi(covered),
      undefined,
      new FakeBookshelfApi(added),
      undefined,
      new FakeCopiesApi({ outcome: "removed" }),
    );
    await ask(screen, "9782723488525");
    await press(screen, "Ajouter à Bibliothèque de Léa");

    // When
    await removeCopy(screen);

    // Then
    expect(screen.getByRole("heading", { name: "Romance dawn" })).toBeDefined();
    expect(screen.queryByRole("button", { name: "Modifier" })).toBeNull();
    expect(
      screen.queryByRole("button", { name: "Couverture inventaire.io" }),
    ).toBeNull();
  });

  it("keeps the edition it added once that copy is removed", async () => {
    // Given
    const screen = open(
      new FakeIsbnApi(found),
      undefined,
      new FakeBookshelfApi(added),
      undefined,
      new FakeCopiesApi({ outcome: "removed" }),
    );
    await ask(screen, "9782723488525");
    await press(screen, "Modifier");
    await fireEvent.input(screen.getByRole("textbox", { name: "Titre" }), {
      target: { value: "Romance Dawn" },
    });
    await press(screen, "Ajouter à Bibliothèque de Léa");

    // When
    await removeCopy(screen);

    // Then
    expect(screen.getByRole("heading", { name: "Romance Dawn" })).toBeDefined();
    expect(screen.queryByRole("textbox", { name: "Titre" })).toBeNull();
  });

  it("keeps its spinner while the removal is sent", async () => {
    // Given
    const screen = open(
      new FakeIsbnApi(heldTwiceOnLeas),
      undefined,
      undefined,
      undefined,
      new LibrisNotRemoving(),
    );
    await ask(screen, "9782723488525");

    // When
    await removeCopy(screen);

    // Then
    expect(
      screen.getByRole("button", { name: "Retrait en cours…" }),
    ).toBeDefined();
  });

  it("says the removal failed when Libris does not answer", async () => {
    // Given
    const screen = open(
      new FakeIsbnApi(heldTwiceOnLeas),
      undefined,
      undefined,
      undefined,
      new FakeCopiesApi(new TypeError("Failed to fetch")),
    );
    await ask(screen, "9782723488525");

    // When
    await removeCopy(screen);

    // Then
    expect(
      screen.getByText("Erreur lors du retrait, veuillez réessayer plus tard."),
    ).toBeDefined();
    expect(
      screen.getByText("Retirer un exemplaire de Bibliothèque de Léa ?"),
    ).toBeDefined();
  });

  it("keeps its spinner on the card it added", async () => {
    // Given
    const screen = open(
      new FakeIsbnApi(found),
      undefined,
      new FakeBookshelfApi(added),
      undefined,
      new LibrisNotRemoving(),
    );
    await ask(screen, "9782723488525");
    await press(screen, "Ajouter à Bibliothèque de Léa");

    // When
    await removeCopy(screen);

    // Then
    expect(
      screen.getByRole("button", { name: "Retrait en cours…" }),
    ).toBeDefined();
  });

  it("says the removal failed on the card it added", async () => {
    // Given
    const screen = open(
      new FakeIsbnApi(found),
      undefined,
      new FakeBookshelfApi(added),
      undefined,
      new FakeCopiesApi(new TypeError("Failed to fetch")),
    );
    await ask(screen, "9782723488525");
    await press(screen, "Ajouter à Bibliothèque de Léa");

    // When
    await removeCopy(screen);

    // Then
    expect(
      screen.getByText("Erreur lors du retrait, veuillez réessayer plus tard."),
    ).toBeDefined();
  });

  it("takes a copy Libris finds no more as removed", async () => {
    // Given
    const screen = open(
      new FakeIsbnApi(heldTwiceOnLeas),
      undefined,
      undefined,
      undefined,
      new FakeCopiesApi({ outcome: "problem", type: "/problems/not-found" }),
    );
    await ask(screen, "9782723488525");

    // When
    await removeCopy(screen);

    // Then
    expect(screen.getByText("Dans Bibliothèque de Léa")).toBeDefined();
    expect(screen.queryByText("2 exemplaires")).toBeNull();
    expect(
      screen.queryByText(
        "Erreur lors du retrait, veuillez réessayer plus tard.",
      ),
    ).toBeNull();
  });

  it("takes the trash on the next card while an earlier removal is still sent", async () => {
    // Given
    const screen = open(
      new FakeIsbnApi(heldTwiceOnLeas),
      undefined,
      undefined,
      undefined,
      new LibrisNotRemoving(),
    );
    await ask(screen, "9782723488525");
    await removeCopy(screen);

    // When
    await ask(screen, "9782723488525");

    // Then
    expect(
      screen.getByRole<HTMLButtonElement>("button", {
        name: "Retirer un exemplaire",
      }).disabled,
    ).toBe(false);
  });

  it("leaves the next card as it is when an earlier removal answers late", async () => {
    // Given
    const copiesApi = new LibrisRemovingOnDemand();
    const screen = open(
      new FakeIsbnApi(heldTwiceOnLeas),
      undefined,
      undefined,
      undefined,
      copiesApi,
    );
    await ask(screen, "9782723488525");
    await removeCopy(screen);
    await ask(screen, "9782723488525");

    // When
    copiesApi.answer({ outcome: "removed" });
    await flushPromises();

    // Then
    expect(screen.getByText("2 exemplaires")).toBeDefined();
  });

  it("keeps the add it sent when a removal answers while it runs", async () => {
    // Given
    let addAnswers: (answer: AddAnswer) => void = () => {};
    const copiesApi = new LibrisRemovingOnDemand();
    const screen = open(
      new FakeIsbnApi(heldTwiceOnLeas),
      undefined,
      new FakeBookshelfApi(
        new Promise<AddAnswer>((resolve) => (addAnswers = resolve)),
      ),
      undefined,
      copiesApi,
    );
    await ask(screen, "9782723488525");
    await removeCopy(screen);
    await press(screen, "Ajouter à Bibliothèque de Léa");
    copiesApi.answer({ outcome: "removed" });
    await flushPromises();

    // When
    addAnswers(added);
    await flushPromises();

    // Then
    expect(screen.getByText("2 exemplaires")).toBeDefined();
  });

  it("offers to wish the edition at the right of the add", async () => {
    // Given
    const screen = open(new FakeIsbnApi(held));

    // When
    await ask(screen, "9782723488525");

    // Then
    expect(
      screen
        .getAllByRole("button")
        .slice(-2)
        .map((button) => button.ariaLabel ?? button.textContent.trim()),
    ).toEqual(["Ajouter à Bibliothèque de Léa", "Ajouter à mes souhaits"]);
  });

  it("shows the square as wished when the lookup answers the reader's wish", async () => {
    // Given
    const screen = open(new FakeIsbnApi({ ...held, wishes: tomsWishAndMine }));

    // When
    await ask(screen, "9782723488525");

    // Then
    expect(
      screen.getByRole("button", {
        name: "Retirer de mes souhaits",
        pressed: true,
      }),
    ).toBeDefined();
  });

  it("wishes the edition of the card and says who wishes it", async () => {
    // Given
    const screen = openToWish(
      new FakeIsbnApi(found),
      new FakeWishesApi(lea)
        .theWishStores(romanceDawn)
        .anotherReaderHasWished(romanceDawn, tomsWishAndMine.others),
    );
    await ask(screen, "9782723488525");

    // When
    await press(screen, "Ajouter à mes souhaits");

    // Then
    expect(screen.getByText("Souhaité par Tom et moi")).toBeDefined();
  });

  it("wishes the edition with the cover the card shows", async () => {
    // Given
    const wishesApi = new FakeWishesApi(lea).theWishStores(romanceDawn);
    const screen = openToWish(new FakeIsbnApi(covered), wishesApi);
    await ask(screen, "9782723488525");
    await press(screen, "Couverture Open Library");

    // When
    await press(screen, "Ajouter à mes souhaits");

    // Then
    expect(wishesApi.asked).toEqual([
      { wishEdition: onePiece1, coverSource: "Open Library" },
    ]);
  });

  it("offers no other cover once wished and keeps the one it sent", async () => {
    // Given
    const screen = openToWish(
      new FakeIsbnApi(covered),
      new FakeWishesApi(lea).theWishStores(romanceDawn),
    );
    await ask(screen, "9782723488525");
    await press(screen, "Couverture Open Library");

    // When
    await press(screen, "Ajouter à mes souhaits");

    // Then
    expect(screen.queryAllByRole("button", { name: /^Couverture / })).toEqual(
      [],
    );
    expect(
      screen
        .getByRole("img", { name: "Couverture de Romance dawn" })
        .getAttribute("src"),
    ).toBe("https://covers.openlibrary.org/b/id/1-L.jpg");
  });

  it("spins in the square while the wish is sent", async () => {
    // Given
    const view = mountToWish(new FakeIsbnApi(found), wishNotAnswered());
    const screen = within(view.element as HTMLElement);
    await ask(screen, "9782723488525");

    // When
    await press(screen, "Ajouter à mes souhaits");

    // Then
    const square = screen.getByRole<HTMLButtonElement>("button", {
      name: "Ajouter à mes souhaits",
    });
    expect(square.disabled).toBe(true);
    expect(square.contains(view.findComponent(BusySpinner).element)).toBe(true);
  });

  it("accepts nothing on the card while the wish is sent", async () => {
    // Given
    const screen = openToWish(new FakeIsbnApi(covered), wishNotAnswered());
    await ask(screen, "9782723488525");

    // When
    await press(screen, "Ajouter à mes souhaits");

    // Then
    expect(
      screen
        .getAllByRole<HTMLButtonElement>("button", {
          name: /^Modifier$|^Couverture /,
        })
        .map((button) => button.disabled),
    ).toEqual([true, true, true]);
  });

  it("accepts nothing on the field's buttons while the wish is sent", async () => {
    // Given
    const scanner = new FakeBarcodeScanner(true, null);
    const screen = within(
      mountView(
        new FakeIsbnApi(found),
        scanner,
        undefined,
        undefined,
        undefined,
        undefined,
        undefined,
        {
          reader: { ...lea, photoScanEnabled: true },
          wishesApi: wishNotAnswered(),
        },
      ).element as HTMLElement,
    );
    await flushPromises();
    await ask(screen, "9782723488525");
    await press(screen, "Ajouter à mes souhaits");

    // When
    await press(screen, "Scanner le code-barres");
    await press(screen, "Photographier l'ouvrage");

    // Then
    expect(
      screen
        .getAllByRole<HTMLButtonElement>("button", {
          name: /^Chercher$|^Scanner le code-barres$|^Photographier l'ouvrage$/,
        })
        .map((button) => button.disabled),
    ).toEqual([true, true, true]);
    expect(scanner.readsInto).toHaveLength(1);
  });

  it("holds the add under its name while the wish is sent", async () => {
    // Given
    const screen = openToWish(new FakeIsbnApi(found), wishNotAnswered());
    await ask(screen, "9782723488525");

    // When
    await press(screen, "Ajouter à mes souhaits");

    // Then
    expect(
      screen.getByRole<HTMLButtonElement>("button", {
        name: "Ajouter à Bibliothèque de Léa",
      }).disabled,
    ).toBe(true);
  });

  it("holds the wish's square, its gift kept, while the add runs", async () => {
    // Given
    const view = mountToWish(
      new FakeIsbnApi(found),
      new FakeWishesApi(lea),
      new FakeBookshelfApi(new Promise<AddAnswer>(() => {})),
    );
    const screen = within(view.element as HTMLElement);
    await ask(screen, "9782723488525");

    // When
    await press(screen, "Ajouter à Bibliothèque de Léa");

    // Then
    const square = screen.getByRole<HTMLButtonElement>("button", {
      name: "Ajouter à mes souhaits",
    });
    expect(square.disabled).toBe(true);
    expect(square.contains(view.findComponent(Gift).element)).toBe(true);
  });

  it("asks no question on the wish's square while the add runs", async () => {
    // Given
    const screen = openToWish(
      new FakeIsbnApi(heldOnChambre),
      new FakeWishesApi(lea),
      new FakeBookshelfApi(new Promise<AddAnswer>(() => {})),
    );
    await ask(screen, "9782723488525");
    await press(screen, "Ajouter à Bibliothèque de Léa");

    // When
    await press(screen, "Ajouter à mes souhaits");

    // Then
    expect(screen.queryByText(wishQuestion)).toBeNull();
    expect(
      screen.getByRole("button", { name: "Ajout en cours…" }),
    ).toBeDefined();
  });

  it("keeps the question, a spinner in the check's place, while the wish is sent", async () => {
    // Given
    const view = mountToWish(new FakeIsbnApi(heldOnChambre), wishNotAnswered());
    const screen = within(view.element as HTMLElement);
    await ask(screen, "9782723488525");
    await press(screen, "Ajouter à mes souhaits");

    // When
    await press(screen, "Ajouter à mes souhaits");

    // Then
    expect(screen.getByText(wishQuestion)).toBeDefined();
    expect(
      screen
        .getByRole("button", { name: "Ajouter à mes souhaits" })
        .contains(view.findComponent(BusySpinner).element),
    ).toBe(true);
  });

  it("puts the buttons back when Libris does not answer the wish the check sent", async () => {
    // Given
    const screen = openToWish(
      new FakeIsbnApi(heldOnChambre),
      new FakeWishesApi(lea).doesNotAnswer(),
    );
    await ask(screen, "9782723488525");
    await press(screen, "Ajouter à mes souhaits");

    // When
    await press(screen, "Ajouter à mes souhaits");

    // Then
    expect(screen.queryByText(wishQuestion)).toBeNull();
    expect(
      screen.getByRole("button", {
        name: "Ajouter à mes souhaits",
        pressed: false,
      }),
    ).toBeDefined();
  });

  it("drops the question with the card it was asked under", async () => {
    // Given
    const screen = open(new FakeIsbnApi([heldOnChambre, onLeasBookshelf]));
    await ask(screen, "9782723488525");
    await press(screen, "Ajouter à mes souhaits");

    // When
    await ask(screen, "9782723489898");

    // Then
    expect(screen.queryByText(wishQuestion)).toBeNull();
    expect(
      screen.getByRole("button", {
        name: "Ajouter à mes souhaits",
        pressed: false,
      }),
    ).toBeDefined();
  });

  it("drops the question once the copy it speaks of is removed", async () => {
    // Given
    const screen = openToWish(
      new FakeIsbnApi(heldOnChambre),
      new FakeWishesApi(lea),
      undefined,
      new FakeCopiesApi({ outcome: "removed" }),
    );
    await ask(screen, "9782723488525");
    await press(screen, "Ajouter à mes souhaits");

    // When
    await removeCopy(screen);

    // Then
    expect(screen.queryByText(wishQuestion)).toBeNull();
    expect(
      screen.getByRole("button", {
        name: "Ajouter à mes souhaits",
        pressed: false,
      }),
    ).toBeDefined();
  });

  it("asks before wishing the edition it just added", async () => {
    // Given
    const wishesApi = new FakeWishesApi(lea);
    const screen = openToWish(
      new FakeIsbnApi(found),
      wishesApi,
      new FakeBookshelfApi(added),
    );
    await ask(screen, "9782723488525");
    await press(screen, "Ajouter à Bibliothèque de Léa");

    // When
    await press(screen, "Ajouter à mes souhaits");

    // Then
    expect(screen.getByText(wishQuestion)).toBeDefined();
    expect(wishesApi.asked).toEqual([]);
  });

  it("takes back at once the wish for an edition the reader has a copy of", async () => {
    // Given
    const wishesApi = new FakeWishesApi(lea);
    const screen = openToWish(
      new FakeIsbnApi({ ...heldOnChambre, wishes: tomsWishAndMine }),
      wishesApi,
    );
    await ask(screen, "9782723488525");

    // When
    await press(screen, "Retirer de mes souhaits");

    // Then
    expect(wishesApi.asked).toEqual([{ takeBack: held.id }]);
    expect(
      screen.getByRole("button", {
        name: "Ajouter à mes souhaits",
        pressed: false,
      }),
    ).toBeDefined();
  });

  it("puts the question away with the card while the photos are open", async () => {
    // Given
    const screen = openReadingPhotos(new FakeIsbnApi(heldOnChambre));
    await ask(screen, "9782723488525");
    await press(screen, "Ajouter à mes souhaits");

    // When
    await tapPhotoSquare(screen);

    // Then
    expect(screen.queryByText(wishQuestion)).toBeNull();

    // When
    await press(screen, "Fermer les photos");

    // Then
    expect(screen.getByText(wishQuestion)).toBeDefined();
  });

  it("names the others alone once the reader's wish is taken back", async () => {
    // Given
    const screen = openToWish(
      new FakeIsbnApi({ ...held, wishes: tomsWishAndMine }),
      new FakeWishesApi(lea),
    );
    await ask(screen, "9782723488525");

    // When
    await press(screen, "Retirer de mes souhaits");

    // Then
    expect(screen.getByText("Souhaité par Tom")).toBeDefined();
  });

  it("takes back a wish just made by the id its answer gave", async () => {
    // Given
    const wishesApi = new FakeWishesApi(lea).theWishStores(romanceDawn);
    const screen = openToWish(new FakeIsbnApi(found), wishesApi);
    await ask(screen, "9782723488525");
    await press(screen, "Ajouter à mes souhaits");

    // When
    await press(screen, "Retirer de mes souhaits");

    // Then
    expect(wishesApi.asked).toEqual([
      expect.objectContaining({ wishEdition: onePiece1 }),
      { takeBack: romanceDawn.id },
    ]);
  });

  it("names the reader beside the others the add answered once the edition added is wished", async () => {
    // Given
    const screen = openToWish(
      new FakeIsbnApi(found),
      new FakeWishesApi(lea),
      new FakeBookshelfApi({
        ...added,
        wishes: { mine: null, others: tomsWishAndMine.others },
      }),
    );
    await ask(screen, "9782723488525");
    await press(screen, "Ajouter à Bibliothèque de Léa");
    await press(screen, "Ajouter à mes souhaits");

    // When
    await press(screen, "Ajouter à mes souhaits");

    // Then
    expect(screen.getByText("Souhaité par Tom et moi")).toBeDefined();
  });

  it("takes back the wish for the edition it added by the id the add answered", async () => {
    // Given
    const wishesApi = new FakeWishesApi(lea);
    const screen = openToWish(
      new FakeIsbnApi(found),
      wishesApi,
      new FakeBookshelfApi(added),
    );
    await ask(screen, "9782723488525");
    await press(screen, "Ajouter à Bibliothèque de Léa");
    await press(screen, "Ajouter à mes souhaits");
    await press(screen, "Ajouter à mes souhaits");

    // When
    await press(screen, "Retirer de mes souhaits");

    // Then
    expect(wishesApi.asked).toEqual([{ wish: held.id }, { takeBack: held.id }]);
  });

  it("spins in the question's check while the wish for the edition it added is sent", async () => {
    // Given
    const view = mountToWish(
      new FakeIsbnApi(found),
      wishNotAnswered(),
      new FakeBookshelfApi(added),
    );
    const screen = within(view.element as HTMLElement);
    await ask(screen, "9782723488525");
    await press(screen, "Ajouter à Bibliothèque de Léa");
    await press(screen, "Ajouter à mes souhaits");

    // When
    await press(screen, "Ajouter à mes souhaits");

    // Then
    const spinner = view.findComponent(BusySpinner);
    expect(spinner.exists()).toBe(true);
    expect(
      screen
        .getByRole("button", { name: "Ajouter à mes souhaits" })
        .contains(spinner.element),
    ).toBe(true);
  });

  it("sends whole the edition of the card that follows a wish", async () => {
    // Given
    const bookshelfApi = new FakeBookshelfApi(added);
    const screen = openToWish(
      new FakeIsbnApi(found),
      new FakeWishesApi(lea).theWishStores(romanceDawn),
      bookshelfApi,
    );
    await ask(screen, "9782723488525");
    await press(screen, "Ajouter à mes souhaits");
    await ask(screen, "9782723488525");

    // When
    await press(screen, "Ajouter à Bibliothèque de Léa");

    // Then
    expect(bookshelfApi.askedHeld).toEqual([]);
    expect(bookshelfApi.asked).toHaveLength(1);
  });

  it("still names the reader when Libris does not answer the take-back", async () => {
    // Given
    const screen = openToWish(
      new FakeIsbnApi({ ...held, wishes: tomsWishAndMine }),
      new FakeWishesApi(lea).doesNotAnswer(),
    );
    await ask(screen, "9782723488525");

    // When
    await press(screen, "Retirer de mes souhaits");

    // Then
    expect(screen.getByText("Souhaité par Tom et moi")).toBeDefined();
  });

  it("spins in the square while the take-back is sent", async () => {
    // Given
    const view = mountToWish(
      new FakeIsbnApi({ ...held, wishes: tomsWishAndMine }),
      wishNotAnswered(),
    );
    const screen = within(view.element as HTMLElement);
    await ask(screen, "9782723488525");

    // When
    await press(screen, "Retirer de mes souhaits");

    // Then
    const square = screen.getByRole<HTMLButtonElement>("button", {
      name: "Retirer de mes souhaits",
    });
    expect(square.disabled).toBe(true);
    expect(square.contains(view.findComponent(BusySpinner).element)).toBe(true);
  });

  it("holds the pencil while the take-back is sent", async () => {
    // Given
    const screen = openToWish(
      new FakeIsbnApi({ ...held, wishes: tomsWishAndMine }),
      wishNotAnswered(),
    );
    await ask(screen, "9782723488525");

    // When
    await press(screen, "Retirer de mes souhaits");

    // Then
    expect(
      screen.getByRole<HTMLButtonElement>("button", { name: "Modifier" })
        .disabled,
    ).toBe(true);
  });

  it("asks nothing on the magnifier while the take-back is sent", async () => {
    // Given
    const api = new FakeIsbnApi({ ...held, wishes: tomsWishAndMine });
    const screen = openToWish(api, wishNotAnswered());
    await ask(screen, "9782723488525");
    await press(screen, "Retirer de mes souhaits");

    // When
    await ask(screen, "9782723489898");

    // Then
    expect(api.asked).toEqual(["9782723488525"]);
  });

  it("takes no wish back on the square while the add runs", async () => {
    // Given
    const wishesApi = new FakeWishesApi(lea);
    const screen = openToWish(
      new FakeIsbnApi({ ...held, wishes: tomsWishAndMine }),
      wishesApi,
      new FakeBookshelfApi(new Promise<AddAnswer>(() => {})),
    );
    await ask(screen, "9782723488525");
    await press(screen, "Ajouter à Bibliothèque de Léa");

    // When
    await press(screen, "Retirer de mes souhaits");

    // Then
    expect(wishesApi.asked).toEqual([]);
  });

  it("offers no other cover once the wish is taken back", async () => {
    // Given
    const screen = openToWish(
      new FakeIsbnApi(covered),
      new FakeWishesApi(lea).theWishStores(romanceDawn),
    );
    await ask(screen, "9782723488525");
    await press(screen, "Ajouter à mes souhaits");

    // When
    await press(screen, "Retirer de mes souhaits");

    // Then
    expect(
      screen.getByRole("button", { name: "Ajouter à mes souhaits" }),
    ).toBeDefined();
    expect(screen.queryAllByRole("button", { name: /^Couverture / })).toEqual(
      [],
    );
  });

  it("offers to wish again once the copy added after the wish is removed", async () => {
    // Given
    const screen = openToWish(
      new FakeIsbnApi(found),
      new FakeWishesApi(lea).theWishStores(romanceDawn),
      new FakeBookshelfApi(added),
      new FakeCopiesApi({ outcome: "removed" }),
    );
    await ask(screen, "9782723488525");
    await press(screen, "Ajouter à mes souhaits");
    await press(screen, "Ajouter à Bibliothèque de Léa");

    // When
    await removeCopy(screen);

    // Then
    expect(
      screen.getByRole("button", {
        name: "Ajouter à mes souhaits",
        pressed: false,
      }),
    ).toBeDefined();
  });

  it("shows the card in place of the form once the edition is wished", async () => {
    // Given
    const screen = openToWish(
      new FakeIsbnApi(unknownIsbn),
      new FakeWishesApi(lea).theWishStores(romanceDawn),
    );
    await ask(screen, "9782723488525");
    await typeTitle(screen, "Romance Dawn");

    // When
    await press(screen, "Ajouter à mes souhaits");

    // Then
    expect(screen.getByText("Dans mes souhaits")).toBeDefined();
    expect(screen.queryByRole("textbox", { name: "Titre" })).toBeNull();
  });

  it("takes the wish back from the form and leaves it open", async () => {
    // Given
    const wishesApi = new FakeWishesApi(lea);
    const screen = openToWish(
      new FakeIsbnApi({ ...held, wishes: tomsWishAndMine }),
      wishesApi,
    );
    await ask(screen, "9782723488525");
    await press(screen, "Modifier");

    // When
    await press(screen, "Retirer de mes souhaits");

    // Then
    expect(wishesApi.asked).toEqual([{ takeBack: held.id }]);
    expect(screen.getByRole("textbox", { name: "Titre" })).toBeDefined();
    expect(
      screen.getByRole("button", {
        name: "Ajouter à mes souhaits",
        pressed: false,
      }),
    ).toBeDefined();
  });

  it("holds the form's cross while the wish is sent", async () => {
    // Given
    const screen = openToWish(new FakeIsbnApi(found), wishNotAnswered());
    await ask(screen, "9782723488525");
    await press(screen, "Modifier");

    // When
    await press(screen, "Ajouter à mes souhaits");

    // Then
    expect(
      screen.getByRole<HTMLButtonElement>("button", {
        name: "Annuler les modifications",
      }).disabled,
    ).toBe(true);
  });

  it("keeps the form as typed when Libris does not answer the wish", async () => {
    // Given
    const screen = openToWish(
      new FakeIsbnApi(found),
      new FakeWishesApi(lea).doesNotAnswer(),
    );
    await ask(screen, "9782723488525");
    await press(screen, "Modifier");
    await typeTitle(screen, "Romance Dawn");

    // When
    await press(screen, "Ajouter à mes souhaits");

    // Then
    expect(
      screen.getByRole<HTMLInputElement>("textbox", { name: "Titre" }).value,
    ).toBe("Romance Dawn");
    expect(screen.getByText(wishFailedSentence)).toBeDefined();
  });

  it("forgets the failed wish on the next card", async () => {
    // Given
    const screen = openToWish(
      new FakeIsbnApi(found),
      new FakeWishesApi(lea).doesNotAnswer(),
    );
    await ask(screen, "9782723488525");
    await press(screen, "Ajouter à mes souhaits");

    // When
    await ask(screen, "9782723488525");

    // Then
    expect(
      screen.getByRole("button", { name: "Ajouter à mes souhaits" }),
    ).toBeDefined();
    expect(screen.queryByText(wishFailedSentence)).toBeNull();
  });

  it("forgets the failed take-back on the next card", async () => {
    // Given
    const screen = openToWish(
      new FakeIsbnApi({ ...held, wishes: tomsWishAndMine }),
      new FakeWishesApi(lea).doesNotAnswer(),
    );
    await ask(screen, "9782723488525");
    await press(screen, "Retirer de mes souhaits");

    // When
    await ask(screen, "9782723488525");

    // Then
    expect(
      screen.getByRole("button", { name: "Retirer de mes souhaits" }),
    ).toBeDefined();
    expect(screen.queryByText(wishFailedSentence)).toBeNull();
  });

  it("says the add failed in place of the failed wish", async () => {
    // Given
    const screen = openToWish(
      new FakeIsbnApi(found),
      new FakeWishesApi(lea).doesNotAnswer(),
      new FakeBookshelfApi(new TypeError("Failed to fetch")),
    );
    await ask(screen, "9782723488525");
    await press(screen, "Ajouter à mes souhaits");

    // When
    await press(screen, "Ajouter à Bibliothèque de Léa");

    // Then
    expect(errorsOn(screen)).toEqual([
      "Erreur lors de l'ajout, veuillez réessayer plus tard.",
    ]);
  });

  it("forgets the failed take-back once the add is answered", async () => {
    // Given
    const screen = openToWish(
      new FakeIsbnApi({ ...held, wishes: tomsWishAndMine }),
      new FakeWishesApi(lea).doesNotAnswer(),
      new FakeBookshelfApi(added),
    );
    await ask(screen, "9782723488525");
    await press(screen, "Retirer de mes souhaits");

    // When
    await press(screen, "Ajouter à Bibliothèque de Léa");

    // Then
    expect(screen.getByText("Dans Bibliothèque de Léa")).toBeDefined();
    expect(errorsOn(screen)).toEqual([]);
  });

  it("says the wish failed in place of the failed add", async () => {
    // Given
    const screen = openToWish(
      new FakeIsbnApi(found),
      new FakeWishesApi(lea).doesNotAnswer(),
      new FakeBookshelfApi(new TypeError("Failed to fetch")),
    );
    await ask(screen, "9782723488525");
    await press(screen, "Ajouter à Bibliothèque de Léa");

    // When
    await press(screen, "Ajouter à mes souhaits");

    // Then
    expect(errorsOn(screen)).toEqual([wishFailedSentence]);
  });

  it("says the take-back failed in place of the failed add", async () => {
    // Given
    const screen = openToWish(
      new FakeIsbnApi({ ...held, wishes: tomsWishAndMine }),
      new FakeWishesApi(lea).doesNotAnswer(),
      new FakeBookshelfApi(new TypeError("Failed to fetch")),
    );
    await ask(screen, "9782723488525");
    await press(screen, "Ajouter à Bibliothèque de Léa");

    // When
    await press(screen, "Retirer de mes souhaits");

    // Then
    expect(errorsOn(screen)).toEqual([wishFailedSentence]);
  });

  it("forgets the failed add of a wished edition once the wish is taken back", async () => {
    // Given
    const screen = openToWish(
      new FakeIsbnApi(found),
      new FakeWishesApi(lea).theWishStores(romanceDawn),
      new FakeBookshelfApi(new TypeError("Failed to fetch")),
    );
    await ask(screen, "9782723488525");
    await press(screen, "Ajouter à mes souhaits");
    await press(screen, "Ajouter à Bibliothèque de Léa");

    // When
    await press(screen, "Retirer de mes souhaits");

    // Then
    expect(errorsOn(screen)).toEqual([]);
  });

  it("forgets the failed add of a wished edition on the next card", async () => {
    // Given
    const screen = openToWish(
      new FakeIsbnApi(found),
      new FakeWishesApi(lea).theWishStores(romanceDawn),
      new FakeBookshelfApi(new TypeError("Failed to fetch")),
    );
    await ask(screen, "9782723488525");
    await press(screen, "Ajouter à mes souhaits");
    await press(screen, "Ajouter à Bibliothèque de Léa");

    // When
    await ask(screen, "9782723488525");

    // Then
    expect(screen.getByRole("heading", { name: "Romance dawn" })).toBeDefined();
    expect(errorsOn(screen)).toEqual([]);
  });

  it("says the wish for the edition it added failed", async () => {
    // Given
    const screen = openToWish(
      new FakeIsbnApi(found),
      new FakeWishesApi(lea).doesNotAnswer(),
      new FakeBookshelfApi(added),
    );
    await ask(screen, "9782723488525");
    await press(screen, "Ajouter à Bibliothèque de Léa");
    await press(screen, "Ajouter à mes souhaits");

    // When
    await press(screen, "Ajouter à mes souhaits");

    // Then
    expect(errorsOn(screen)).toEqual([wishFailedSentence]);
  });

  it("forgets the failed wish for the edition it added once a second add is answered", async () => {
    // Given
    const screen = openToWish(
      new FakeIsbnApi(found),
      new FakeWishesApi(lea).doesNotAnswer(),
      new FakeBookshelfApi(added),
    );
    await ask(screen, "9782723488525");
    await press(screen, "Ajouter à Bibliothèque de Léa");
    await press(screen, "Ajouter à mes souhaits");
    await press(screen, "Ajouter à mes souhaits");

    // When
    await press(screen, "Ajouter à Bibliothèque de Léa");

    // Then
    expect(screen.getByText("2 exemplaires")).toBeDefined();
    expect(errorsOn(screen)).toEqual([]);
  });

  it("forgets the failed wish for the edition it added once that copy is removed", async () => {
    // Given
    const screen = openToWish(
      new FakeIsbnApi(found),
      new FakeWishesApi(lea).doesNotAnswer(),
      new FakeBookshelfApi(added),
      new FakeCopiesApi({ outcome: "removed" }),
    );
    await ask(screen, "9782723488525");
    await press(screen, "Ajouter à Bibliothèque de Léa");
    await press(screen, "Ajouter à mes souhaits");
    await press(screen, "Ajouter à mes souhaits");

    // When
    await removeCopy(screen);

    // Then
    expect(screen.getByText("Dans aucune de vos bibliothèques")).toBeDefined();
    expect(errorsOn(screen)).toEqual([]);
  });

  it("forgets the failed wish for the edition it added on the next card", async () => {
    // Given
    const screen = openToWish(
      new FakeIsbnApi(found),
      new FakeWishesApi(lea).doesNotAnswer(),
      new FakeBookshelfApi(added),
    );
    await ask(screen, "9782723488525");
    await press(screen, "Ajouter à Bibliothèque de Léa");
    await press(screen, "Ajouter à mes souhaits");
    await press(screen, "Ajouter à mes souhaits");

    // When
    await ask(screen, "9782723488525");

    // Then
    expect(screen.getByText("Dans aucune de vos bibliothèques")).toBeDefined();
    expect(errorsOn(screen)).toEqual([]);
  });

  it("wishes the edition with the cover chosen in the form", async () => {
    // Given
    const wishesApi = new FakeWishesApi(lea).theWishStores(romanceDawn);
    const screen = openToWish(new FakeIsbnApi(covered), wishesApi);
    await ask(screen, "9782723488525");
    await press(screen, "Modifier");
    await press(screen, "Couverture Open Library");

    // When
    await press(screen, "Ajouter à mes souhaits");

    // Then
    expect(wishesApi.asked).toEqual([
      { wishEdition: onePiece1, coverSource: "Open Library" },
    ]);
    expect(
      screen
        .getByRole("img", { name: "Couverture de Romance dawn" })
        .getAttribute("src"),
    ).toBe("https://covers.openlibrary.org/b/id/1-L.jpg");
  });

  it("shows the reader's reading and the other readers' on the card of a copy of theirs", async () => {
    // Given
    const screen = openCard(
      new FakeIsbnApi({
        ...heldOnChambre,
        readings: {
          mine: { state: "READING", rating: 4 },
          others: [{ reader: tom, state: "FINISHED", rating: 5 }],
        },
      }),
      { readings: new FakeReadingsApi() },
    );

    // When
    await ask(screen, "9782723488525");

    // Then
    expect(pressedStates(screen)).toEqual(["En cours"]);
    expect(pressedStars(screen)).toEqual(["Note\u00a0: 4 étoiles"]);
    const [line] = otherReadersLines(screen);
    within(line!).getByText("Tom");
    within(line!).getByText("Lu");
    within(line!).getByRole("img", { name: "Note\u00a0: 5 étoiles" });
  });

  it("saves the state chosen on the card for the edition the lookup named", async () => {
    // Given
    const readings = new FakeReadingsApi();
    const screen = openCard(
      new FakeIsbnApi({
        ...heldOnChambre,
        readings: { mine: { state: "READING", rating: 4 }, others: [] },
      }),
      { readings },
    );
    await ask(screen, "9782723488525");

    // When
    await tapState(screen, "Lu");

    // Then
    expect(readings.asked).toEqual([
      {
        editionId: "8b3f4e5d-6c7a-4b8c-9d0e-1f2a3b4c5d6e",
        reading: { state: "FINISHED", rating: 4 },
      },
    ]);
    expect(pressedStates(screen)).toEqual(["Lu"]);
  });

  it("clears the stars tapped again on the card", async () => {
    // Given
    const readings = new FakeReadingsApi();
    const screen = openCard(
      new FakeIsbnApi({
        ...heldOnChambre,
        readings: { mine: { state: "READING", rating: 4 }, others: [] },
      }),
      { readings },
    );
    await ask(screen, "9782723488525");

    // When
    await press(screen, "Note\u00a0: 4 étoiles");

    // Then
    expect(readings.asked).toEqual([
      {
        editionId: "8b3f4e5d-6c7a-4b8c-9d0e-1f2a3b4c5d6e",
        reading: { state: "READING", rating: null },
      },
    ]);
    expect(pressedStars(screen)).toEqual([]);
  });

  it("says the reading was not saved under the stars of the card", async () => {
    // Given
    const readings = new FakeReadingsApi();
    const screen = openCard(
      new FakeIsbnApi({
        ...heldOnChambre,
        readings: { mine: { state: "READING", rating: 4 }, others: [] },
      }),
      { readings },
    );
    await ask(screen, "9782723488525");
    readings.doesNotAnswer();

    // When
    await tapState(screen, "Lu");

    // Then
    expect(
      screen.getByText(
        "Erreur lors de l'enregistrement, veuillez réessayer plus tard.",
      ),
    ).toBeDefined();
    expect(pressedStates(screen)).toEqual(["En cours"]);
  });

  it("carries no reading on a card with no copy of the reader's", async () => {
    // Given
    const screen = openCard(
      new FakeIsbnApi({
        ...held,
        readings: { mine: { state: "READING", rating: 4 }, others: [] },
      }),
      { readings: new FakeReadingsApi() },
    );

    // When
    await ask(screen, "9782723488525");
    await flushPromises();

    // Then
    expect(screen.queryByRole("group", { name: "État de lecture" })).toBeNull();
  });

  it("shows the reading on the card of the copy just added", async () => {
    // Given
    const isbnApi = new FakeIsbnApi(found);
    const screen = openCard(isbnApi, {
      readings: new FakeReadingsApi(),
      bookshelfApi: new FakeBookshelfApi({
        ...added,
        readings: { mine: { state: "READING", rating: 4 }, others: [] },
      }),
    });
    await ask(screen, "9782723488525");

    // When
    await press(screen, "Ajouter à Bibliothèque de Léa");

    // Then
    expect(pressedStates(screen)).toEqual(["En cours"]);
    expect(isbnApi.asked).toEqual(["9782723488525"]);
  });

  it("keeps one row of the copy just added", async () => {
    // Given
    const screen = openCard(new FakeIsbnApi(found), {
      readings: new FakeReadingsApi(),
      bookshelfApi: new FakeBookshelfApi(added),
    });
    await ask(screen, "9782723488525");

    // When
    await press(screen, "Ajouter à Bibliothèque de Léa");

    // Then
    expect(screen.getAllByText("Dans Bibliothèque de Léa")).toHaveLength(1);
    expect(screen.queryByText("2 exemplaires")).toBeNull();
  });

  it("saves the state chosen on the card of the copy just added for the edition the add named", async () => {
    // Given
    const readings = new FakeReadingsApi();
    const screen = openCard(new FakeIsbnApi(found), {
      readings,
      bookshelfApi: new FakeBookshelfApi(added),
    });
    await ask(screen, "9782723488525");
    await press(screen, "Ajouter à Bibliothèque de Léa");

    // When
    await tapState(screen, "Lu");

    // Then
    expect(readings.asked).toEqual([
      {
        editionId: "8b3f4e5d-6c7a-4b8c-9d0e-1f2a3b4c5d6e",
        reading: { state: "FINISHED", rating: null },
      },
    ]);
  });

  it("takes the reading away with the last copy removed from the card", async () => {
    // Given
    const screen = openCard(
      new FakeIsbnApi({
        ...heldOnChambre,
        readings: { mine: { state: "READING", rating: 4 }, others: [] },
      }),
      {
        readings: new FakeReadingsApi(),
        copiesApi: new FakeCopiesApi({ outcome: "removed" }),
      },
    );
    await ask(screen, "9782723488525");

    // When
    await removeCopy(screen);

    // Then
    expect(screen.queryByRole("group", { name: "État de lecture" })).toBeNull();
  });

  it("shows the reader's tags and the other readers' on the card of a copy of theirs", async () => {
    // Given
    const screen = openCard(
      new FakeIsbnApi({
        ...heldOnChambre,
        tags: [
          { name: "manga", mine: true },
          { name: "pirates", mine: false },
        ],
      }),
      { readings: new FakeReadingsApi(), tags: new FakeTagsApi() },
    );

    // When
    await ask(screen, "9782723488525");

    // Then
    expect(shownTags(screen)).toEqual(["manga", "pirates"]);
    expect(removableTags(screen)).toEqual(["Retirer le tag manga"]);
  });

  it("puts the tag typed on the card for the edition the lookup named", async () => {
    // Given
    const tags = new FakeTagsApi();
    const screen = openCard(new FakeIsbnApi(heldOnChambre), {
      readings: new FakeReadingsApi(),
      tags,
    });
    await ask(screen, "9782723488525");

    // When
    await putTheTag(screen, "à prêter");

    // Then
    expect(tags.asked).toEqual([
      { editionId: heldEdition.id, names: ["à prêter"] },
    ]);
    expect(removableTags(screen)).toEqual(["Retirer le tag à prêter"]);
  });

  it("removes the reader's tag from the card", async () => {
    // Given
    const tags = new FakeTagsApi();
    const screen = openCard(
      new FakeIsbnApi({
        ...heldOnChambre,
        tags: [{ name: "manga", mine: true }],
      }),
      { readings: new FakeReadingsApi(), tags },
    );
    await ask(screen, "9782723488525");

    // When
    await press(screen, "Retirer le tag manga");

    // Then
    expect(tags.asked).toEqual([{ editionId: heldEdition.id, names: [] }]);
    expect(shownTags(screen)).toEqual([]);
  });

  it("shows the tags on the card of the copy just added", async () => {
    // Given
    const screen = openCard(new FakeIsbnApi(found), {
      readings: new FakeReadingsApi(),
      tags: new FakeTagsApi(),
      bookshelfApi: new FakeBookshelfApi({
        ...added,
        tags: [{ name: "manga", mine: true }],
      }),
    });
    await ask(screen, "9782723488525");

    // When
    await press(screen, "Ajouter à Bibliothèque de Léa");

    // Then
    expect(shownTags(screen)).toEqual(["manga"]);
  });

  it("suggests the names Libris answers in the field of the card", async () => {
    // Given
    const tags = new FakeTagsApi().seesTheNames("pirates", "policier");
    const screen = openCard(new FakeIsbnApi(heldOnChambre), {
      readings: new FakeReadingsApi(),
      tags,
    });
    await ask(screen, "9782723488525");

    // When
    await typeInTheTagField(screen, "pi");

    // Then
    expect(
      ["pirates", "policier"].map(
        (name) => screen.queryAllByRole("button", { name }).length,
      ),
    ).toEqual([1, 0]);
  });

  it("says the tag was not saved on the card", async () => {
    // Given
    const tags = new FakeTagsApi();
    const screen = openCard(
      new FakeIsbnApi({
        ...heldOnChambre,
        tags: [{ name: "manga", mine: true }],
      }),
      { readings: new FakeReadingsApi(), tags },
    );
    await ask(screen, "9782723488525");
    tags.doesNotAnswer();

    // When
    await press(screen, "Retirer le tag manga");

    // Then
    expect(
      screen.getByText(
        "Erreur lors de l'enregistrement, veuillez réessayer plus tard.",
      ),
    ).toBeDefined();
    expect(removableTags(screen)).toEqual(["Retirer le tag manga"]);
  });

  it("takes the tags away with the last copy removed from the card", async () => {
    // Given
    const screen = openCard(
      new FakeIsbnApi({
        ...heldOnChambre,
        tags: [{ name: "manga", mine: true }],
      }),
      {
        readings: new FakeReadingsApi(),
        tags: new FakeTagsApi(),
        copiesApi: new FakeCopiesApi({ outcome: "removed" }),
      },
    );
    await ask(screen, "9782723488525");

    // When
    await removeCopy(screen);

    // Then
    expect(screen.queryByText("Tags")).toBeNull();
    expect(screen.queryByRole("button", { name: "Ajouter un tag" })).toBeNull();
  });

  it("stops the camera when the screen goes away", async () => {
    // Given
    const scanner = new FakeBarcodeScanner(true, neverRead);
    const view = mountView(new FakeIsbnApi(unknownIsbn), scanner);
    await flushPromises();

    // When
    view.unmount();

    // Then
    expect(scanner.stops).toBe(1);
  });

  it("releases the photos read once the form of the photos shows", async () => {
    // Given
    const phoneCamera = new FakePhoneCamera();
    const screen = within(
      mountReadingPhotos(
        new FakeIsbnApi(unknownIsbn),
        undefined,
        phoneCamera,
        undefined,
        { photoScanApi: new FakePhotoScanApi(scannedWithoutAnIsbn) },
      ).element as HTMLElement,
    );
    await tapPhotoSquare(screen);
    await press(screen, "Ajouter une photo");

    // When
    await press(screen, "Lire les photos");

    // Then
    expect(phoneCamera.released).toEqual(["blob:photo-1"]);
  });

  it("releases the photos an add empties", async () => {
    // Given
    const phoneCamera = new FakePhoneCamera();
    const screen = within(
      mountReadingPhotos(
        new FakeIsbnApi(found),
        undefined,
        phoneCamera,
        new FakeBookshelfApi(added),
      ).element as HTMLElement,
    );
    await tapPhotoSquare(screen);
    await press(screen, "Ajouter une photo");
    await ask(screen, "9782723488525");

    // When
    await press(screen, "Ajouter à Bibliothèque de Léa");

    // Then
    expect(phoneCamera.released).toEqual(["blob:photo-1"]);
  });

  it("releases the photos when the screen is left", async () => {
    // Given
    const phoneCamera = new FakePhoneCamera();
    const view = mountReadingPhotos(
      new FakeIsbnApi(unknownIsbn),
      undefined,
      phoneCamera,
    );
    const screen = within(view.element as HTMLElement);
    await tapPhotoSquare(screen);
    await press(screen, "Ajouter une photo");

    // When
    view.unmount();

    // Then
    expect(phoneCamera.released).toEqual(["blob:photo-1"]);
  });

  it("holds no photo when the screen is opened again", async () => {
    // Given
    const phoneCamera = new FakePhoneCamera();
    const view = mountReadingPhotos(
      new FakeIsbnApi(unknownIsbn),
      undefined,
      phoneCamera,
    );
    const screen = within(view.element as HTMLElement);
    await tapPhotoSquare(screen);
    await press(screen, "Ajouter une photo");
    view.unmount();

    // When
    const again = within(
      mountReadingPhotos(new FakeIsbnApi(unknownIsbn), undefined, phoneCamera)
        .element as HTMLElement,
    );
    await tapPhotoSquare(again);

    // Then
    expect(
      again.getByRole("button", { name: "Lire les photos" }),
    ).toBeDefined();
    expect(
      again.queryByRole("button", { name: "Retirer la photo" }),
    ).toBeNull();
  });

  function open(
    api: IsbnApi,
    scanner?: FakeBarcodeScanner,
    bookshelfApi?: FakeBookshelfApi,
    seriesApi?: SeriesApi,
    copiesApi?: CopiesApi,
    authorsApi?: AuthorsApi,
  ) {
    return within(
      mountView(
        api,
        scanner,
        bookshelfApi,
        seriesApi,
        copiesApi,
        undefined,
        authorsApi,
      ).element as HTMLElement,
    );
  }

  function openReadingPhotos(api: IsbnApi, scanner?: FakeBarcodeScanner) {
    return within(mountReadingPhotos(api, scanner).element as HTMLElement);
  }

  function mountReadingPhotos(
    api: IsbnApi,
    scanner?: FakeBarcodeScanner,
    phoneCamera?: PhoneCamera,
    bookshelfApi?: FakeBookshelfApi,
    {
      seriesApi,
      photoScanApi,
      copiesApi,
    }: {
      seriesApi?: SeriesApi;
      photoScanApi?: PhotoScanApi;
      copiesApi?: CopiesApi;
    } = {},
  ) {
    return mountView(
      api,
      scanner,
      bookshelfApi,
      seriesApi,
      copiesApi,
      undefined,
      undefined,
      { reader: { ...lea, photoScanEnabled: true }, phoneCamera, photoScanApi },
    );
  }

  async function heldCardFromPhotos(
    isbnApi: IsbnApi = new FakeIsbnApi(unknownIsbn),
  ) {
    const screen = within(
      mountReadingPhotos(isbnApi, undefined, undefined, undefined, {
        photoScanApi: new FakePhotoScanApi(heldWithNoCopy),
      }).element as HTMLElement,
    );
    await tapPhotoSquare(screen);
    await press(screen, "Ajouter une photo");
    await press(screen, "Lire les photos");
    return screen;
  }

  async function openScanningPhotos(
    api: IsbnApi,
    scanner?: FakeBarcodeScanner,
  ) {
    const screen = await openPhotosOfALateScan(api, scanner);
    await press(screen, "Lire les photos");
    return screen;
  }

  async function openPhotosOfALateScan(
    api: IsbnApi,
    scanner?: FakeBarcodeScanner,
  ) {
    const screen = within(
      mountReadingPhotos(api, scanner, undefined, undefined, {
        photoScanApi: new FakePhotoScanApi(later<PhotoScanAnswer>().answer),
      }).element as HTMLElement,
    );
    await flushPromises();
    await tapPhotoSquare(screen);
    await press(screen, "Ajouter une photo");
    return screen;
  }

  function openToWish(
    isbnApi: IsbnApi,
    wishesApi: WishesApi,
    bookshelfApi?: FakeBookshelfApi,
    copiesApi?: CopiesApi,
  ) {
    return within(
      mountToWish(isbnApi, wishesApi, bookshelfApi, copiesApi)
        .element as HTMLElement,
    );
  }

  function mountToWish(
    isbnApi: IsbnApi,
    wishesApi: WishesApi,
    bookshelfApi?: FakeBookshelfApi,
    copiesApi?: CopiesApi,
  ) {
    return mountView(
      isbnApi,
      undefined,
      bookshelfApi,
      undefined,
      copiesApi,
      undefined,
      undefined,
      { wishesApi },
    );
  }

  function wishNotAnswered() {
    return new FakeWishesApi(lea).answersAfter(new Promise<void>(() => {}));
  }

  function errorsOn(screen: Screen) {
    return screen
      .queryAllByText(/^Erreur /)
      .map((error: HTMLElement) => error.textContent);
  }

  function openCard(
    isbnApi: IsbnApi,
    {
      readings,
      tags = new FakeTagsApi(),
      bookshelfApi,
      copiesApi,
      scanner,
    }: {
      readings: FakeReadingsApi;
      tags?: FakeTagsApi;
      bookshelfApi?: FakeBookshelfApi;
      copiesApi?: CopiesApi;
      scanner?: FakeBarcodeScanner;
    },
  ) {
    return within(
      mountView(
        isbnApi,
        scanner,
        bookshelfApi,
        undefined,
        copiesApi,
        undefined,
        undefined,
        { readingsApi: readings, tagsApi: tags },
      ).element as HTMLElement,
    );
  }

  async function answeredUnderClosedCamera(api: IsbnApi, opened = open) {
    const screen = opened(api, new FakeBarcodeScanner(true, neverRead));
    await flushPromises();
    await press(screen, "Fermer la caméra");
    await ask(screen, "9782723488525");
    return screen;
  }

  function refusingCamera() {
    return new FakeBarcodeScanner(true, neverRead).cameraRefused();
  }

  function mountView(
    api: IsbnApi,
    scanner: FakeBarcodeScanner = new FakeBarcodeScanner(false),
    bookshelfApi = new FakeBookshelfApi(new Error("no add in this case")),
    seriesApi: SeriesApi = new FakeSeriesApi([]),
    copiesApi: CopiesApi = new FakeCopiesApi(
      new Error("no removal in this case"),
    ),
    beeper = new FakeBeeper(),
    authorsApi: AuthorsApi = new FakeAuthorsApi([]),
    {
      readingsApi = new FakeReadingsApi(),
      tagsApi = new FakeTagsApi(),
      reader = lea,
      meApi = new FakeMeApi(reader),
      phoneCamera = new FakePhoneCamera(),
      photoScanApi = new FakePhotoScanApi(
        new Error("no photo scan in this case"),
      ),
      wishesApi = new FakeWishesApi(lea),
    }: {
      readingsApi?: ReadingsApi;
      tagsApi?: TagsApi;
      reader?: CurrentReader;
      meApi?: MeApi;
      phoneCamera?: PhoneCamera;
      photoScanApi?: PhotoScanApi;
      wishesApi?: WishesApi;
    } = {},
  ) {
    return mount(IsbnView, {
      global: {
        plugins: [createLibrisI18n(), createLibrisRouter()],
        provide: {
          [isbnApiKey]: api,
          [barcodeScannerKey]: scanner,
          [meApiKey]: meApi,
          [bookshelfApiKey]: bookshelfApi,
          [seriesApiKey]: seriesApi,
          [copiesApiKey]: copiesApi,
          [beeperKey]: beeper,
          [beepSettingKey]: new FakeBeepSetting(),
          [authorsApiKey]: authorsApi,
          [readingsApiKey]: readingsApi,
          [tagsApiKey]: tagsApi,
          [phoneCameraKey]: phoneCamera,
          [photoScanApiKey]: photoScanApi,
          [wishesApiKey]: wishesApi,
        },
      },
    });
  }

  function summaryMeasures(measures: {
    scrollHeight: number;
    clientHeight: number;
  }) {
    for (const [name, value] of Object.entries(measures)) {
      Object.defineProperty(HTMLElement.prototype, name, {
        configurable: true,
        get: () => value,
      });
    }
  }

  async function ask(screen: Screen, text: string) {
    await fireEvent.input(field(screen), { target: { value: text } });
    await press(screen, "Chercher");
  }

  async function press(screen: Screen, name: string) {
    await fireEvent.click(screen.getByRole("button", { name }));
    await flushPromises();
  }

  async function tapPhotoSquare(screen: Screen) {
    await fireEvent.click(
      await screen.findByRole("button", { name: "Photographier l'ouvrage" }),
    );
    await flushPromises();
  }

  async function typeInSeries(screen: Screen, text: string) {
    const series = screen.getByRole("textbox", { name: "Série" });
    await fireEvent.focus(series);
    await fireEvent.input(series, { target: { value: text } });
    await flushPromises();
  }

  async function typeInFirstName(screen: Screen, text: string) {
    const [name] = screen.getAllByRole("textbox", { name: "Nom de l'auteur" });
    await fireEvent.focus(name!);
    await fireEvent.input(name!, { target: { value: text } });
    await flushPromises();
  }

  async function pressTheGoKey(screen: Screen) {
    const input = field(screen);
    const submits = await fireEvent.keyDown(input, { key: "Enter" });
    if (submits && input.form !== null) await fireEvent.submit(input.form);
    await fireEvent.keyUp(input, { key: "Enter" });
    await flushPromises();
  }

  async function removeCopy(screen: Screen, row?: string) {
    const trashes = screen.getAllByRole("button", {
      name: "Retirer un exemplaire",
    });
    const trash = row
      ? trashes.find((button) => button.parentElement?.textContent === row)
      : trashes[0];
    await fireEvent.click(trash!);
    await press(screen, "Retirer");
  }

  function idsOf(answer: IsbnAnswer) {
    return answer.outcome === "found" ? answer.copies.map(({ id }) => id) : [];
  }

  async function typeTitle(screen: Screen, text: string) {
    await fireEvent.input(screen.getByRole("textbox", { name: "Titre" }), {
      target: { value: text },
    });
  }

  async function tapState(screen: Screen, state: string) {
    await fireEvent.click(
      readingStates(screen).getByRole("button", { name: state }),
    );
    await flushPromises();
  }

  function readingStates(screen: Screen) {
    return within(screen.getByRole("group", { name: "État de lecture" }));
  }

  function pressedStates(screen: Screen) {
    return readingStates(screen)
      .queryAllByRole("button", { pressed: true })
      .map((chip: HTMLElement) => chip.textContent?.trim());
  }

  function pressedStars(screen: Screen) {
    return screen
      .queryAllByRole("button", { name: /^Note\u00a0: /, pressed: true })
      .map((star: HTMLElement) => star.getAttribute("aria-label"));
  }

  function otherReadersLines(screen: Screen) {
    const lines = screen.queryByRole("list", {
      name: "Lectures de la maison",
    });
    return lines === null ? [] : within(lines).getAllByRole("listitem");
  }

  function field(screen: Screen) {
    return screen.getByRole<HTMLInputElement>("textbox", { name: "ISBN" });
  }

  function shownTags(screen: Screen) {
    const list = screen.queryByRole("list", { name: "Tags" });
    return list === null
      ? []
      : within(list)
          .getAllByRole("link")
          .map((tag: HTMLElement) => tag.textContent.trim());
  }

  function removableTags(screen: Screen) {
    return screen
      .queryAllByRole("button", { name: /^Retirer le tag / })
      .map((cross: HTMLElement) => cross.getAttribute("aria-label"));
  }
});

class SeriesNamesInTurn extends FakeSeriesApi {
  constructor(private readonly turns: string[][]) {
    super([]);
  }

  override nameKinds(): Promise<SeriesNameKinds[]> {
    const names = this.turns.shift() ?? [];
    return Promise.resolve(names.map((name) => ({ name, kinds: ["MANGA"] })));
  }
}

class AuthorNamesInTurn extends FakeAuthorsApi {
  constructor(private readonly turns: string[][]) {
    super([]);
  }

  override names(): Promise<string[]> {
    return Promise.resolve(this.turns.shift() ?? []);
  }
}

const heldSentence = "Cet ouvrage existe déjà dans Libris.";

class ScannerAvailableOnDemand extends FakeBarcodeScanner {
  constructor(private readonly availability: Promise<boolean>) {
    super(true, neverRead);
  }

  override isAvailable(): Promise<boolean> {
    return this.availability;
  }
}

const cameraRefusedSentence =
  "Caméra refusée. Autorisez-la dans les réglages du navigateur.";

class LibrisNotRemoving implements CopiesApi {
  remove(): Promise<RemoveAnswer> {
    return new Promise(() => {});
  }
}

class LibrisRemovingOnDemand implements CopiesApi {
  private settle: (answer: RemoveAnswer) => void = () => {};

  remove(): Promise<RemoveAnswer> {
    return new Promise((resolve) => (this.settle = resolve));
  }

  answer(answer: RemoveAnswer) {
    this.settle(answer);
  }
}
