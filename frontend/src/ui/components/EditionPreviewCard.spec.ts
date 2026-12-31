import { BookOpen, Check, CircleAlert, Gift, Trash2, X } from "@lucide/vue";
import { within } from "@testing-library/dom";
import { mount } from "@vue/test-utils";
import { afterEach, describe, expect, it } from "vitest";
import { nextTick } from "vue";
import type { Copy } from "../../domain/Copy";
import type { CoverCandidate } from "../../domain/Cover";
import type { Contribution, EditionPreview } from "../../domain/EditionPreview";
import type { EditionWishes, ReaderWish, Wish } from "../../domain/Wish";
import { onePiece1 } from "../../fixture/EditionPreviews";
import { createLibrisI18n } from "../i18n";
import BusySpinner from "./BusySpinner.vue";
import EditionPreviewCard from "./EditionPreviewCard.vue";

const barelyKnown: EditionPreview = {
  ...onePiece1,
  subtitle: null,
  contributions: [],
  series: null,
  collection: null,
  publisher: null,
  publicationYear: null,
  language: null,
  pageCount: null,
  summary: null,
};

const asterix1: EditionPreview = {
  ...onePiece1,
  kind: "BD",
  title: "Astérix le Gaulois",
  subtitle: null,
  contributions: [
    { name: "René Goscinny", role: "WRITER" },
    { name: "Albert Uderzo", role: "ARTIST" },
  ],
  series: { name: "Astérix", volumeNumber: 1 },
};

const lAmiFritz: EditionPreview = {
  ...onePiece1,
  kind: "BOOK",
  title: "L'ami Fritz",
  subtitle: null,
  contributions: [
    { name: "Erckmann", role: "WRITER" },
    { name: "Chatrian", role: "WRITER" },
  ],
  series: { name: "Contes et romans", volumeNumber: 1 },
};

const onLea: Copy = {
  id: "6f1d2c3b-4a59-4e6f-8b70-1c2d3e4f5a61",
  bookshelf: {
    id: "0b1e2d3c-4f5a-4b6c-8d7e-9f0a1b2c3d4e",
    name: "Bibliothèque de Léa",
    role: "OWNER",
  },
};

const secondOnLea: Copy = {
  ...onLea,
  id: "7a2e3d4c-5b6a-4f70-9c81-2d3e4f5a6b72",
};

const joinedSalon: Copy = {
  id: "7a2e3d4c-5b6a-4f70-9c81-2d3e4f5a6b72",
  bookshelf: {
    id: "1c2f3e4d-5a6b-4c7d-9e8f-0a1b2c3d4e5f",
    name: "Salon",
    role: "VIEWER",
  },
};

const ownedSalon: Copy = {
  ...joinedSalon,
  bookshelf: { ...joinedSalon.bookshelf, role: "OWNER" },
};

const inventaire: CoverCandidate = {
  source: "inventaire.io",
  url: "https://inventaire.io/img/entities/480x600/34d6e7d99cec5b0922b9eccfeb03748ab2b4db99",
};

const openLibrary: CoverCandidate = {
  source: "Open Library",
  url: "https://covers.openlibrary.org/b/isbn/9782723488525-L.jpg?default=false",
};

const bnf: CoverCandidate = {
  source: "BnF",
  url: "https://catalogue.bnf.fr/couverture?&appName=NE&idArk=ark:/12148/cb43636708p&couverture=1",
};

const libris: CoverCandidate = {
  source: "Libris",
  url: "/api/v1/covers/5b1c2a4f0e6d8a9b3c7e1f2d4a6b8c0e9f1a3b5c7d9e0f2a4b6c8d0e1f3a5b7c",
};

const lines = [
  "Le Mont Saint-Michel à l'origine de l'Apocalypse",
  "Depuis des siècles, le Mont Saint-Michel est la source de nombreuses légendes.",
  "Des druides celtes au crâne de l'évêque Aubert en passant par la forêt de Scissy, le lieutenant Clotilde Dumont pensait avoir tout entendu en prenant son poste à la gendarmerie du Mont… Mais ses idées sont vite chamboulées lorsque, suite à un éboulement, un mystérieux sanctuaire est mis à jour.",
];

const readersWish: Wish = { wishedAt: new Date("2026-12-28T18:04:11Z") };

const tomsAndEmilesWishes: ReaderWish[] = [
  {
    reader: { id: "0199c0de-1000-7000-8000-000000000007", displayName: "Tom" },
    wishedAt: new Date("2026-12-30T09:30:00Z"),
  },
  {
    reader: {
      id: "0199c0de-1000-7000-8000-000000000009",
      displayName: "Émile",
    },
    wishedAt: new Date("2026-12-29T09:30:00Z"),
  },
];

describe("EditionPreviewCard", () => {
  afterEach(() => {
    Reflect.deleteProperty(HTMLElement.prototype, "scrollHeight");
    Reflect.deleteProperty(HTMLElement.prototype, "clientHeight");
  });

  it("shows the series and the volume, the title and the subtitle", () => {
    // When
    const card = show(onePiece1);

    // Then
    expect(card).toContain("One piece · tome 1");
    expect(card).toContain("Romance dawn");
    expect(card).toContain("à l'aube d'une grande aventure");
  });

  it("names its heading after the title alone, the overline above it", () => {
    // When
    const card = screen(onePiece1);

    // Then
    const heading = card.getByRole("heading", {
      level: 2,
      name: "Romance dawn",
    });
    expect(card.getAllByRole("heading")).toEqual([heading]);
    expect(precedes(card.getByText("One piece · tome 1"), heading)).toBe(true);
  });

  it("heads the page when its title is the page's", () => {
    // When
    const card = screen(onePiece1, [], [], false, true);

    // Then
    expect(card.getAllByRole("heading")).toEqual([
      card.getByRole("heading", { level: 1, name: "Romance dawn" }),
    ]);
  });

  it("shows the volume of a BD as an album", () => {
    // When
    const card = show(asterix1);

    // Then
    expect(card).toContain("Astérix · album 1");
    expect(card).not.toContain("tome");
  });

  it("shows the volume of a livre as a tome", () => {
    // When
    const card = show(lAmiFritz);

    // Then
    expect(card).toContain("Contes et romans · tome 1");
    expect(card).not.toContain("album");
  });

  it("names an author alone when they share their roles with everyone", () => {
    // When
    const card = show(onePiece1);

    // Then
    expect(card).toContain("Eiichirō Oda");
    expect(card.match(/Eiichirō Oda/g)).toHaveLength(1);
    expect(card).not.toContain("scénario");
    expect(card).not.toContain("dessin");
  });

  it("names the authors of one set on one line, separated by commas", () => {
    // When
    const card = show(lAmiFritz);

    // Then
    expect(card).toContain("Chatrian, Erckmann");
    expect(card).not.toContain("texte");
  });

  it("says scénario and dessin under a manga", () => {
    // Given
    const drawnByAnother: EditionPreview = {
      ...onePiece1,
      contributions: [
        { name: "Eiichirō Oda", role: "WRITER" },
        { name: "Boichi", role: "ARTIST" },
      ],
    };

    // When
    const card = show(drawnByAnother);

    // Then
    expect(card).toContain("Eiichirō Oda · scénario");
    expect(card).toContain("Boichi · dessin");
  });

  it("says scénario and dessin under a BD", () => {
    // When
    const card = show(asterix1);

    // Then
    expect(card).toContain("René Goscinny · scénario");
    expect(card).toContain("Albert Uderzo · dessin");
  });

  it("sorts its authors by their first role", () => {
    // Given
    const drawnFirst: EditionPreview = {
      ...asterix1,
      contributions: [
        { name: "Albert Uderzo", role: "ARTIST" },
        { name: "René Goscinny", role: "WRITER" },
      ],
    };

    // When
    const card = show(drawnFirst);

    // Then
    const goscinny = card.indexOf("René Goscinny · scénario");
    const uderzo = card.indexOf("Albert Uderzo · dessin");
    expect(goscinny).not.toBe(-1);
    expect(uderzo).toBeGreaterThan(goscinny);
  });

  it("says texte and illustration under a livre", () => {
    // Given
    const illustrated: EditionPreview = {
      ...lAmiFritz,
      contributions: [
        { name: "Erckmann", role: "WRITER" },
        { name: "Théophile Schuler", role: "ARTIST" },
      ],
    };

    // When
    const card = show(illustrated);

    // Then
    expect(card).toContain("Erckmann · texte");
    expect(card).toContain("Théophile Schuler · illustration");
    expect(card).not.toContain("scénario");
    expect(card).not.toContain("dessin");
  });

  it("reads the same roles in another order as the same set", () => {
    // Given
    const inAnyOrder: EditionPreview = {
      ...onePiece1,
      contributions: [
        { name: "Eiichirō Oda", role: "WRITER" },
        { name: "Eiichirō Oda", role: "ARTIST" },
        { name: "Boichi", role: "ARTIST" },
        { name: "Boichi", role: "WRITER" },
      ],
    };

    // When
    const card = show(inAnyOrder);

    // Then
    expect(card).toContain("Boichi, Eiichirō Oda");
    expect(card).not.toContain("scénario");
  });

  it("names an author listed twice under one role once, with the role once", () => {
    // Given
    const listedTwice: EditionPreview = {
      ...onePiece1,
      contributions: [
        { name: "Eiichirō Oda", role: "WRITER" },
        { name: "Eiichirō Oda", role: "WRITER" },
        { name: "Boichi", role: "WRITER" },
      ],
    };

    // When
    const card = show(listedTwice);

    // Then
    expect(card).toContain("Boichi, Eiichirō Oda");
    expect(card).not.toContain("scénario");
  });

  it("tells apart the authors whose sets of roles differ", () => {
    // Given
    const drawnTogether: EditionPreview = {
      ...onePiece1,
      contributions: [
        { name: "Eiichirō Oda", role: "WRITER" },
        { name: "Eiichirō Oda", role: "ARTIST" },
        { name: "Boichi", role: "WRITER" },
      ],
    };

    // When
    const card = show(drawnTogether);

    // Then
    expect(card).toContain("Eiichirō Oda · scénario, dessin");
    expect(card).toContain("Boichi · scénario");
  });

  it("shows no author line when the sources named no author", () => {
    // When
    const card = show({ ...onePiece1, contributions: [] });

    // Then
    expect(card).not.toContain("Eiichirō Oda");
    expect(card).toContain(
      "à l'aube d'une grande aventureDans aucune de vos bibliothèques",
    );
  });

  it("says couleurs and traduction under every kind", () => {
    // Given
    const authors: Contribution[] = [
      { name: "Jérémy Petiqueux", role: "COLOURIST" },
      { name: "Sylvain Chollet", role: "TRANSLATOR" },
    ];

    // When
    const cards = [onePiece1, asterix1, lAmiFritz].map((edition) =>
      show({ ...edition, contributions: authors }),
    );

    // Then
    for (const card of cards) {
      expect(card).toContain("Jérémy Petiqueux · couleurs");
      expect(card).toContain("Sylvain Chollet · traduction");
    }
  });

  it("shows one row per field, in the order of the card", () => {
    // When
    const card = show(onePiece1);

    // Then
    const parts = [
      "Collection",
      "Shonen manga",
      "Éditeur",
      "Glénat",
      "Année",
      "2013",
      "Langue",
      "français",
      "Pages",
      "203",
      "ISBN",
      "9782723488525",
    ];
    const positions = parts.map((part) => card.indexOf(part));
    expect(positions).not.toContain(-1);
    expect(positions).toEqual([...positions].sort((a, b) => a - b));
  });

  it("gives no row to a field the sources did not give", () => {
    // Given
    const partly: EditionPreview = {
      ...onePiece1,
      collection: null,
      publisher: null,
      publicationYear: null,
      language: null,
      pageCount: null,
    };

    // When
    const card = show(partly);

    // Then
    for (const label of ["Collection", "Éditeur", "Année", "Langue", "Pages"]) {
      expect(card).not.toContain(label);
    }
    expect(card).toContain("ISBN");
    expect(card).toContain("9782723488525");
    expect(card).not.toContain("inconnu");
  });

  it("shows the title and the ISBN of an edition the sources barely know", () => {
    // When
    const card = show(barelyKnown);

    // Then
    expect(card).toContain("Romance dawn");
    expect(card).toContain("9782723488525");
    expect(card).not.toContain("tome");
    expect(card).not.toContain("·");
    expect(card).not.toContain("inconnu");
  });

  it("shows the summary of the sources, and nothing when they gave none", () => {
    // Given
    const summary = "Luffy prend la mer pour devenir le roi des pirates.";

    // When
    const card = show({ ...onePiece1, summary });

    // Then
    expect(card).toContain(summary);
    expect(show(onePiece1)).not.toContain(summary);
  });

  it("gives each line of the summary a paragraph of its own", () => {
    // When
    const card = screen({ ...onePiece1, summary: lines.join("\n") });

    // Then
    expect(summaryParagraphs(card)).toEqual(lines);
  });

  it("offers Lire la suite under a summary past six lines", async () => {
    // Given
    summaryMeasures({ scrollHeight: 240, clientHeight: 118 });

    // When
    const card = screen({ ...onePiece1, summary: lines.join("\n") });
    await nextTick();

    // Then
    expect(card.getAllByRole("button", { name: "Lire la suite" })).toHaveLength(
      1,
    );
  });

  it("offers no Lire la suite under a summary that fits", async () => {
    // Given
    summaryMeasures({ scrollHeight: 118, clientHeight: 118 });

    // When
    const card = screen({ ...onePiece1, summary: lines.join("\n") });
    await nextTick();

    // Then
    expect(card.queryByRole("button", { name: "Lire la suite" })).toBeNull();
  });

  it("shows the whole summary and takes Lire la suite away once tapped", async () => {
    // Given
    summaryMeasures({ scrollHeight: 240, clientHeight: 118 });
    const card = screen({ ...onePiece1, summary: lines.join("\n") });
    await nextTick();

    // When
    card.getByRole("button", { name: "Lire la suite" }).click();
    await nextTick();

    // Then
    expect(card.queryByRole("button", { name: "Lire la suite" })).toBeNull();
    expect(summaryParagraphs(card)).toEqual(lines);
  });

  it("shows the first cover the sources offer, named after the edition", () => {
    // When
    const covers = screen(
      onePiece1,
      [],
      [inventaire, openLibrary],
    ).getAllByRole("img");

    // Then
    expect(covers).toHaveLength(1);
    expect(covers[0].getAttribute("src")).toBe(inventaire.url);
    expect(covers[0].getAttribute("alt")).toBe("Couverture de Romance dawn");
  });

  it("shows a BookOpen icon when the sources offer no candidate", () => {
    // When
    const wrapper = card(onePiece1, [], []);

    // Then
    expect(
      within(wrapper.element as HTMLElement).queryAllByRole("img"),
    ).toEqual([]);
    expect(wrapper.findAllComponents(BookOpen)).toHaveLength(2);
  });

  it("shows the next candidate when the first does not load", async () => {
    // Given
    const wrapper = card(onePiece1, [], [inventaire, openLibrary, bnf]);
    const shown = within(wrapper.element as HTMLElement);

    // When
    shown.getByRole("img").dispatchEvent(new Event("error"));
    await nextTick();

    // Then
    const cover = shown.getByRole("img");
    expect(cover.getAttribute("src")).toBe(openLibrary.url);
    expect(cover.getAttribute("alt")).toBe("Couverture de Romance dawn");
  });

  it("gives out no source when it shows the stand-in", () => {
    // When
    const wrapper = card(onePiece1, [], []);

    // Then
    expect(givenOut(wrapper)).toBeNull();
  });

  it("gives out the source of the first cover it shows", () => {
    // When
    const wrapper = card(onePiece1, [], [inventaire, openLibrary, bnf]);

    // Then
    expect(givenOut(wrapper)).toBe("inventaire.io");
  });

  it("gives out the next source when the shown cover does not load", async () => {
    // Given
    const wrapper = card(onePiece1, [], [inventaire, openLibrary, bnf]);
    const shown = within(wrapper.element as HTMLElement);

    // When
    shown.getByRole("img").dispatchEvent(new Event("error"));
    await nextTick();

    // Then
    expect(givenOut(wrapper)).toBe("Open Library");
  });

  it("gives out the source of the dot tapped", async () => {
    // Given
    const wrapper = card(onePiece1, [], [inventaire, openLibrary, bnf]);
    const shown = within(wrapper.element as HTMLElement);

    // When
    shown.getByRole("button", { name: "Couverture BnF" }).click();
    await nextTick();

    // Then
    expect(givenOut(wrapper)).toBe("BnF");
  });

  it("gives out no source once no candidate loads", async () => {
    // Given
    const wrapper = card(onePiece1, [], [inventaire, openLibrary, bnf]);
    const shown = within(wrapper.element as HTMLElement);

    // When
    for (const image of shown.getAllByRole("img", { hidden: true })) {
      image.dispatchEvent(new Event("error"));
      await nextTick();
    }

    // Then
    expect(givenOut(wrapper)).toBeNull();
  });

  it("offers one dot per candidate, named after its source", () => {
    // When
    const card = screen(onePiece1, [], [inventaire, openLibrary, bnf]);

    // Then
    expect(labels(card)).toEqual([
      "Couverture inventaire.io",
      "Couverture Open Library",
      "Couverture BnF",
    ]);
  });

  it("takes the dot away from a candidate that does not load", async () => {
    // Given
    const card = screen(onePiece1, [], [inventaire, openLibrary, bnf]);

    // When
    card
      .getAllByRole("img", { hidden: true })[2]
      .dispatchEvent(new Event("error"));
    await nextTick();

    // Then
    expect(labels(card)).toEqual([
      "Couverture inventaire.io",
      "Couverture Open Library",
    ]);
    expect(card.getByRole("img").getAttribute("src")).toBe(inventaire.url);
  });

  it("presses the dot of the shown cover", () => {
    // When
    const card = screen(onePiece1, [], [inventaire, openLibrary, bnf]);

    // Then
    expect(pressed(card)).toEqual(["true", "false", "false"]);
  });

  it("shows the cover of the dot tapped, with its name", async () => {
    // Given
    const wrapper = card(onePiece1, [], [inventaire, openLibrary, bnf]);
    const shown = within(wrapper.element as HTMLElement);

    // When
    shown.getByRole("button", { name: "Couverture Open Library" }).click();
    await nextTick();

    // Then
    expect(shown.getByRole("img").getAttribute("src")).toBe(openLibrary.url);
    const text = wrapper.text();
    expect(text).toContain("Open Library");
    expect(text).not.toContain("inventaire.io");
    expect(pressed(shown)).toEqual(["false", "true", "false"]);
  });

  it("shows the first cover still loading when the tapped one does not load", async () => {
    // Given
    const card = screen(onePiece1, [], [inventaire, openLibrary, bnf]);
    card.getByRole("button", { name: "Couverture BnF" }).click();
    await nextTick();

    // When
    card.getByRole("img").dispatchEvent(new Event("error"));
    await nextTick();

    // Then
    expect(card.getByRole("img").getAttribute("src")).toBe(inventaire.url);
    expect(pressed(card)).toEqual(["true", "false"]);
  });

  it("shows the BookOpen icon, no dot and no name when no candidate loads", async () => {
    // Given
    const wrapper = card(onePiece1, [], [inventaire, openLibrary, bnf]);
    const shown = within(wrapper.element as HTMLElement);
    expect(wrapper.findAllComponents(BookOpen)).toHaveLength(1);

    // When
    for (const image of shown.getAllByRole("img", { hidden: true })) {
      image.dispatchEvent(new Event("error"));
      await nextTick();
    }

    // Then
    expect(shown.queryAllByRole("img")).toEqual([]);
    expect(dots(shown)).toEqual([]);
    const text = wrapper.text();
    for (const source of ["inventaire.io", "Open Library", "BnF"]) {
      expect(text).not.toContain(source);
    }
    expect(wrapper.findAllComponents(BookOpen)).toHaveLength(2);
  });

  it("names the source of the shown cover, and no other", () => {
    // When
    const card = show(onePiece1, [], [inventaire, openLibrary, bnf]);

    // Then
    expect(card.match(/inventaire\.io/g)).toHaveLength(1);
    expect(card).not.toContain("Sources");
    expect(card).not.toContain("Open Library");
    expect(card).not.toContain("BnF");
  });

  it("draws no dot under the cover of an edition Libris holds", () => {
    // When
    const card = screen(onePiece1, [], [libris], true);

    // Then
    expect(dots(card)).toEqual([]);
  });

  it("names no source under the cover of an edition Libris holds", () => {
    // When
    const card = show(onePiece1, [], [libris], true);

    // Then
    expect(card).not.toContain("Libris");
  });

  it("shows the stored cover for an edition Libris holds", () => {
    // When
    const covers = screen(onePiece1, [], [libris], true).getAllByRole("img");

    // Then
    expect(covers).toHaveLength(1);
    expect(covers[0].getAttribute("src")).toBe(libris.url);
    expect(covers[0].getAttribute("alt")).toBe("Couverture de Romance dawn");
  });

  it("offers a dot for a candidate named Libris when Libris does not hold the edition", () => {
    // When
    const card = screen(onePiece1, [], [libris]);

    // Then
    expect(labels(card)).toEqual(["Couverture Libris"]);
  });

  it("draws the button the screen gives in its corner", () => {
    // When
    const wrapper = card(onePiece1, [], [], false, false, {
      corner: '<button type="button">Agir</button>',
    });

    // Then
    expect(
      within(wrapper.element as HTMLElement).getByRole("button", {
        name: "Agir",
      }),
    ).toBeDefined();
  });

  it("shows first the cover the screen names", () => {
    // When
    const card = screen(
      onePiece1,
      [],
      [inventaire, openLibrary],
      false,
      false,
      {
        shownSource: "Open Library",
      },
    );

    // Then
    expect(card.getByRole("img").getAttribute("src")).toBe(openLibrary.url);
    expect(pressed(card)).toEqual(["false", "true"]);
    expect(card.getByText("Open Library")).toBeDefined();
  });

  it("accepts no tap on its dots while disabled", () => {
    // When
    const card = screen(onePiece1, [], [inventaire, openLibrary], false, false, {
      disabled: true,
    });

    // Then
    expect(dots(card).map((dot) => dot.disabled)).toEqual([true, true]);
  });

  it("shows the série alone when the sources gave it no tome", () => {
    // Given
    const standalone: EditionPreview = {
      ...onePiece1,
      series: { name: "One piece", volumeNumber: null },
    };

    // When
    const card = show(standalone);

    // Then
    expect(card).toContain("One piece");
    expect(card).not.toContain("tome");
  });

  it("says the language in the browser's word", () => {
    // When
    const card = screen({ ...onePiece1, language: "ja" });

    // Then
    expect(card.getByText("Langue")).toBeDefined();
    expect(card.getByText("japonais")).toBeDefined();
  });

  it("says in which bookshelf the copy is, between the authors and the rows", () => {
    // When
    const card = show(onePiece1, [onLea]);

    // Then
    const positions = [
      "Eiichirō Oda",
      "Dans Bibliothèque de Léa",
      "Collection",
    ].map((part) => card.indexOf(part));
    expect(positions).not.toContain(-1);
    expect(positions).toEqual([...positions].sort((a, b) => a - b));
  });

  it("shows the summary between the bookshelves and the fields", () => {
    // Given
    const summary = "Luffy prend la mer pour devenir le roi des pirates.";

    // When
    const card = show({ ...onePiece1, summary }, [onLea]);

    // Then
    const positions = ["Dans Bibliothèque de Léa", summary, "Collection"].map(
      (part) => card.indexOf(part),
    );
    expect(positions).not.toContain(-1);
    expect(positions).toEqual([...positions].sort((a, b) => a - b));
  });

  it("draws the reading under the bookshelves, over the summary", () => {
    // Given
    const summary = "Luffy prend la mer pour devenir le roi des pirates.";

    // When
    const wrapper = card({ ...onePiece1, summary }, [onLea], [], false, false, {
      reading: "<p>Lecture du lecteur</p>",
    });

    // Then
    const text = wrapper.text().replace(/\s+/g, " ");
    const positions = [
      "Dans Bibliothèque de Léa",
      "Lecture du lecteur",
      summary,
    ].map((part) => text.indexOf(part));
    expect(positions).not.toContain(-1);
    expect(positions).toEqual([...positions].sort((a, b) => a - b));
  });

  it("counts the copies of a bookshelf that holds more than one, on a second line under its name", () => {
    // When
    const wrapper = card(onePiece1, [onLea, secondOnLea]);

    // Then
    const shown = within(wrapper.element as HTMLElement);
    const name = shown.getByText("Dans Bibliothèque de Léa");
    const count = shown.getByText("2 exemplaires");
    expect(precedes(name, count)).toBe(true);
    const text = wrapper.text();
    expect(text).not.toContain("Léa ·");
    expect(text.match(/Dans/g)).toHaveLength(1);
  });

  it("gives each bookshelf its row, by name, with no count", () => {
    // Given
    const onSalon: Copy = {
      id: "7a2e3d4c-5b6a-4f70-9c81-2d3e4f5a6b72",
      bookshelf: {
        id: "1c2f3e4d-5a6b-4c7d-9e8f-0a1b2c3d4e5f",
        name: "Salon",
        role: "OWNER",
      },
    };

    // When
    const card = show(onePiece1, [onSalon, onLea]);

    // Then
    const lea = card.indexOf("Dans Bibliothèque de Léa");
    const salon = card.indexOf("Dans Salon");
    expect(lea).not.toBe(-1);
    expect(salon).toBeGreaterThan(lea);
    expect(card).not.toContain("exemplaires");
  });

  it("shows the BookOpen icon before the bookshelf's words", () => {
    // When
    const wrapper = card(onePiece1, [onLea], [inventaire]);

    // Then
    const icons = wrapper.findAllComponents(BookOpen);
    expect(icons).toHaveLength(1);
    const words = within(wrapper.element as HTMLElement).getByText(
      "Dans Bibliothèque de Léa",
    );
    expect(precedes(icons[0].element, words)).toBe(true);
  });

  it("shows the BookOpen icon before the absence's words", () => {
    // When
    const wrapper = card(onePiece1, [], [inventaire]);

    // Then
    const icons = wrapper.findAllComponents(BookOpen);
    expect(icons).toHaveLength(1);
    const words = within(wrapper.element as HTMLElement).getByText(
      "Dans aucune de vos bibliothèques",
    );
    expect(precedes(icons[0].element, words)).toBe(true);
  });

  it("gives each bookshelf's row its own BookOpen icon", () => {
    // Given
    const onSalon: Copy = {
      id: "7a2e3d4c-5b6a-4f70-9c81-2d3e4f5a6b72",
      bookshelf: {
        id: "1c2f3e4d-5a6b-4c7d-9e8f-0a1b2c3d4e5f",
        name: "Salon",
        role: "OWNER",
      },
    };

    // When
    const wrapper = card(onePiece1, [onSalon, onLea], [inventaire]);

    // Then
    expect(wrapper.findAllComponents(BookOpen)).toHaveLength(2);
  });

  it("says no bookshelf when the reader's bookshelves hold no copy", () => {
    // When
    const card = show(onePiece1, []);

    // Then
    const positions = [
      "Eiichirō Oda",
      "Dans aucune de vos bibliothèques",
      "Collection",
    ].map((part) => card.indexOf(part));
    expect(positions).not.toContain(-1);
    expect(positions).toEqual([...positions].sort((a, b) => a - b));
    expect(card.match(/Dans/g)).toHaveLength(1);
  });

  it("says the reader alone wishes the edition", () => {
    // When
    const card = screen(onePiece1, [], [], false, false, {
      wishes: { mine: readersWish, others: [] },
    });

    // Then
    expect(card.getByText("Dans mes souhaits")).toBeDefined();
  });

  it("names the other readers who wish the edition, by name", () => {
    // When
    const card = screen(onePiece1, [], [], false, false, {
      wishes: { mine: null, others: tomsAndEmilesWishes },
    });

    // Then
    expect(card.getByText("Souhaité par Émile et Tom")).toBeDefined();
  });

  it("names the reader last among those who wish the edition", () => {
    // When
    const card = screen(onePiece1, [], [], false, false, {
      wishes: { mine: readersWish, others: tomsAndEmilesWishes },
    });

    // Then
    expect(card.getByText("Souhaité par Émile, Tom et moi")).toBeDefined();
  });

  it("shows the Gift icon before the words of who wishes the edition", () => {
    // When
    const wrapper = card(onePiece1, [], [], false, false, {
      wishes: { mine: readersWish, others: [] },
    });

    // Then
    const words = within(wrapper.element as HTMLElement).getByText(
      "Dans mes souhaits",
    );
    expect(precedes(wrapper.findComponent(Gift).element, words)).toBe(true);
  });

  it("says who wishes the edition under the bookshelves, over the reading", () => {
    // When
    const wrapper = card(onePiece1, [onLea], [], false, false, {
      reading: "<p>Lecture du lecteur</p>",
      wishes: { mine: readersWish, others: [] },
    });

    // Then
    const text = wrapper.text().replace(/\s+/g, " ");
    const positions = [
      "Dans Bibliothèque de Léa",
      "Dans mes souhaits",
      "Lecture du lecteur",
    ].map((part) => text.indexOf(part));
    expect(positions).not.toContain(-1);
    expect(positions).toEqual([...positions].sort((a, b) => a - b));
  });

  it("says nothing of a wish when nobody wishes the edition", () => {
    // When
    const wrapper = card(onePiece1, [], [], false, false, {
      wishes: { mine: null, others: [] },
    });

    // Then
    expect(wrapper.text()).not.toMatch(/souhait/i);
    expect(wrapper.findComponent(Gift).exists()).toBe(false);
  });

  it("carries the trash on the row of a bookshelf the reader owns", () => {
    // When
    const wrapper = card(onePiece1, [onLea]);

    // Then
    const trashes = within(wrapper.element as HTMLElement).queryAllByRole(
      "button",
      { name: "Retirer un exemplaire" },
    );
    expect(trashes).toHaveLength(1);
    expect(trashes[0].contains(wrapper.findComponent(Trash2).element)).toBe(
      true,
    );
  });

  it("carries no trash on a guest's row", () => {
    // When
    const card = screen(onePiece1, [joinedSalon]);

    // Then
    expect(
      card.queryAllByRole("button", { name: "Retirer un exemplaire" }),
    ).toEqual([]);
  });

  it("turns the row into its question when its trash is tapped", async () => {
    // Given
    const card = screen(onePiece1, [onLea]);

    // When
    card.getByRole("button", { name: "Retirer un exemplaire" }).click();
    await nextTick();

    // Then
    expect(
      card.getByText("Retirer un exemplaire de Bibliothèque de Léa\u00A0?", {
        normalizer: (text) => text,
      }),
    ).toBeDefined();
    expect(card.queryByText("Dans Bibliothèque de Léa")).toBeNull();
    expect(
      card.queryAllByRole("button", { name: "Retirer un exemplaire" }),
    ).toEqual([]);
  });

  it("offers Annuler then Retirer in the question", async () => {
    // Given
    const wrapper = card(onePiece1, [onLea]);
    const shown = within(wrapper.element as HTMLElement);

    // When
    shown.getByRole("button", { name: "Retirer un exemplaire" }).click();
    await nextTick();

    // Then
    const question = shown.getByText(/^Retirer un exemplaire de/);
    const cancel = shown.getByRole("button", { name: "Annuler" });
    const confirm = shown.getByRole("button", { name: "Retirer" });
    expect(precedes(question, cancel)).toBe(true);
    expect(precedes(cancel, confirm)).toBe(true);
    expect(cancel.contains(wrapper.findComponent(X).element)).toBe(true);
    expect(confirm.contains(wrapper.findComponent(Check).element)).toBe(true);
  });

  it("puts the row back as it was when Annuler is tapped", async () => {
    // Given
    const card = screen(onePiece1, [onLea, secondOnLea]);
    card.getByRole("button", { name: "Retirer un exemplaire" }).click();
    await nextTick();

    // When
    card.getByRole("button", { name: "Annuler" }).click();
    await nextTick();

    // Then
    expect(card.queryByText(/^Retirer un exemplaire de/)).toBeNull();
    expect(card.getByText("Dans Bibliothèque de Léa")).toBeDefined();
    expect(card.getByText("2 exemplaires")).toBeDefined();
    expect(
      card.getAllByRole("button", { name: "Retirer un exemplaire" }),
    ).toHaveLength(1);
  });

  it("moves the question to the row whose trash is tapped", async () => {
    // Given
    const card = screen(onePiece1, [onLea, ownedSalon]);
    card.getAllByRole("button", { name: "Retirer un exemplaire" })[0].click();
    await nextTick();

    // When
    card.getByRole("button", { name: "Retirer un exemplaire" }).click();
    await nextTick();

    // Then
    expect(card.getByText(/^Retirer un exemplaire de Salon/)).toBeDefined();
    expect(
      card.queryByText(/^Retirer un exemplaire de Bibliothèque de Léa/),
    ).toBeNull();
    expect(card.getByText("Dans Bibliothèque de Léa")).toBeDefined();
  });

  it("leaves a guest's row as it is while the owned row asks", async () => {
    // Given
    const card = screen(onePiece1, [onLea, joinedSalon]);

    // When
    card.getByRole("button", { name: "Retirer un exemplaire" }).click();
    await nextTick();

    // Then
    expect(card.getByText("Dans Salon")).toBeDefined();
    expect(card.queryByText(/Retirer un exemplaire de Salon/)).toBeNull();
  });

  it("hands up one copy of the row whose Retirer is tapped", async () => {
    // Given
    const wrapper = card(onePiece1, [ownedSalon, onLea]);
    const shown = within(wrapper.element as HTMLElement);
    shown.getAllByRole("button", { name: "Retirer un exemplaire" })[0].click();
    await nextTick();

    // When
    shown.getByRole("button", { name: "Retirer" }).click();

    // Then
    expect(wrapper.emitted("remove")).toEqual([[onLea.id]]);
  });

  it("hands nothing up when Annuler is tapped", async () => {
    // Given
    const wrapper = card(onePiece1, [ownedSalon, onLea]);
    const shown = within(wrapper.element as HTMLElement);
    shown.getAllByRole("button", { name: "Retirer un exemplaire" })[0].click();
    await nextTick();

    // When
    shown.getByRole("button", { name: "Annuler" }).click();

    // Then
    expect(wrapper.emitted("remove")).toBeUndefined();
  });

  it("shows a spinner in the check's place while removing", async () => {
    // Given
    const wrapper = card(onePiece1, [ownedSalon, onLea]);
    const shown = within(wrapper.element as HTMLElement);
    shown.getAllByRole("button", { name: "Retirer un exemplaire" })[0].click();
    await nextTick();

    // When
    await wrapper.setProps({ removing: true });

    // Then
    expect(shown.queryByRole("button", { name: "Retirer" })).toBeNull();
    const busy = shown.getByRole<HTMLButtonElement>("button", {
      name: "Retrait en cours…",
    });
    expect(busy.disabled).toBe(true);
    expect(busy.contains(wrapper.findComponent(BusySpinner).element)).toBe(
      true,
    );
  });

  it("accepts nothing on the asking row while removing", async () => {
    // Given
    const wrapper = card(onePiece1, [ownedSalon, onLea]);
    const shown = within(wrapper.element as HTMLElement);
    shown.getAllByRole("button", { name: "Retirer un exemplaire" })[0].click();
    await nextTick();

    // When
    await wrapper.setProps({ removing: true });

    // Then
    expect(
      shown.getByRole<HTMLButtonElement>("button", { name: "Annuler" })
        .disabled,
    ).toBe(true);
  });

  it("accepts no other row's trash while removing", async () => {
    // Given
    const wrapper = card(onePiece1, [onLea, ownedSalon]);
    const shown = within(wrapper.element as HTMLElement);
    shown.getAllByRole("button", { name: "Retirer un exemplaire" })[0].click();
    await nextTick();

    // When
    await wrapper.setProps({ removing: true });

    // Then
    expect(
      shown.getByRole<HTMLButtonElement>("button", {
        name: "Retirer un exemplaire",
      }).disabled,
    ).toBe(true);
  });

  it("puts the row back once the card is given its new copies", async () => {
    // Given
    const wrapper = card(onePiece1, [onLea, secondOnLea]);
    const shown = within(wrapper.element as HTMLElement);
    shown.getByRole("button", { name: "Retirer un exemplaire" }).click();
    await nextTick();

    // When
    await wrapper.setProps({ copies: [onLea] });

    // Then
    expect(shown.queryByText(/^Retirer un exemplaire de/)).toBeNull();
    expect(shown.getByText("Dans Bibliothèque de Léa")).toBeDefined();
  });

  it("says the removal failed under the question", async () => {
    // Given
    const wrapper = card(onePiece1, [ownedSalon, onLea]);
    const shown = within(wrapper.element as HTMLElement);
    shown.getAllByRole("button", { name: "Retirer un exemplaire" })[0].click();
    await nextTick();

    // When
    await wrapper.setProps({ removalFailed: true });

    // Then
    expect(
      shown.getByText("Erreur lors du retrait, veuillez réessayer plus tard."),
    ).toBeDefined();
    expect(wrapper.findComponent(CircleAlert).exists()).toBe(true);
    expect(
      shown.getByText("Retirer un exemplaire de Bibliothèque de Léa ?"),
    ).toBeDefined();
  });

  it("keeps the question ready for another try", async () => {
    // Given
    const wrapper = card(onePiece1, [ownedSalon, onLea]);
    const shown = within(wrapper.element as HTMLElement);
    shown.getAllByRole("button", { name: "Retirer un exemplaire" })[0].click();
    await nextTick();

    // When
    await wrapper.setProps({ removalFailed: true });

    // Then
    expect(
      shown.getByRole<HTMLButtonElement>("button", { name: "Annuler" })
        .disabled,
    ).toBe(false);
    const again = shown.getByRole<HTMLButtonElement>("button", {
      name: "Retirer",
    });
    expect(again.disabled).toBe(false);
    again.click();
    expect(wrapper.emitted("remove")).toEqual([[onLea.id]]);
  });

  it("asks a new question without the earlier message", async () => {
    // Given
    const wrapper = card(onePiece1, [ownedSalon, onLea]);
    const shown = within(wrapper.element as HTMLElement);
    shown.getAllByRole("button", { name: "Retirer un exemplaire" })[0].click();
    await nextTick();
    await wrapper.setProps({ removalFailed: true });

    // When
    shown.getByRole("button", { name: "Annuler" }).click();
    await nextTick();
    shown.getAllByRole("button", { name: "Retirer un exemplaire" })[0].click();
    await nextTick();

    // Then
    expect(
      shown.getByText("Retirer un exemplaire de Bibliothèque de Léa ?"),
    ).toBeDefined();
    expect(
      shown.queryByText(
        "Erreur lors du retrait, veuillez réessayer plus tard.",
      ),
    ).toBeNull();
  });

  it("asks another row without the earlier message", async () => {
    // Given
    const wrapper = card(onePiece1, [ownedSalon, onLea]);
    const shown = within(wrapper.element as HTMLElement);
    shown.getAllByRole("button", { name: "Retirer un exemplaire" })[0].click();
    await nextTick();
    await wrapper.setProps({ removalFailed: true });

    // When
    shown.getByRole("button", { name: "Retirer un exemplaire" }).click();
    await nextTick();

    // Then
    expect(shown.getByText("Retirer un exemplaire de Salon ?")).toBeDefined();
    expect(
      shown.queryByText(
        "Erreur lors du retrait, veuillez réessayer plus tard.",
      ),
    ).toBeNull();
  });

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

  function summaryParagraphs(card: ReturnType<typeof screen>) {
    return card
      .getAllByRole("paragraph")
      .map((paragraph) => paragraph.textContent?.trim() ?? "")
      .filter((text) => lines.includes(text));
  }

  function precedes(first: Node, second: Node) {
    return Boolean(
      first.compareDocumentPosition(second) & Node.DOCUMENT_POSITION_FOLLOWING,
    );
  }

  function dots(card: ReturnType<typeof screen>) {
    return card.queryAllByRole<HTMLButtonElement>("button", { name: /^Couverture / });
  }

  function labels(card: ReturnType<typeof screen>) {
    return dots(card).map((dot) => dot.getAttribute("aria-label"));
  }

  function pressed(card: ReturnType<typeof screen>) {
    return dots(card).map((dot) => dot.getAttribute("aria-pressed"));
  }

  function givenOut(wrapper: ReturnType<typeof card>) {
    return wrapper.emitted<[string | null]>("coverSource")?.at(-1)?.[0];
  }

  function show(
    edition: EditionPreview,
    copies: Copy[] = [],
    covers: CoverCandidate[] = [],
    held = false,
  ) {
    return card(edition, copies, covers, held).text().replace(/\s+/g, " ");
  }

  function screen(
    edition: EditionPreview,
    copies: Copy[] = [],
    covers: CoverCandidate[] = [],
    held = false,
    pageTitle = false,
    options: {
      corner?: string;
      shownSource?: string;
      disabled?: boolean;
      wishes?: EditionWishes;
    } = {},
  ) {
    return within(
      card(edition, copies, covers, held, pageTitle, options)
        .element as HTMLElement,
    );
  }

  function card(
    edition: EditionPreview,
    copies: Copy[] = [],
    covers: CoverCandidate[] = [],
    held = false,
    pageTitle = false,
    {
      corner,
      reading,
      shownSource,
      disabled,
      wishes,
    }: {
      corner?: string;
      reading?: string;
      shownSource?: string;
      disabled?: boolean;
      wishes?: EditionWishes;
    } = {},
  ) {
    return mount(EditionPreviewCard, {
      props: {
        edition,
        copies,
        covers,
        held,
        pageTitle,
        shownSource,
        disabled,
        wishes,
      },
      slots: {
        ...(corner === undefined ? {} : { corner }),
        ...(reading === undefined ? {} : { reading }),
      },
      global: { plugins: [createLibrisI18n()] },
    });
  }
});
