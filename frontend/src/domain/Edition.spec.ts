import { describe, expect, it } from "vitest";
import {
  authorsOf,
  editionsAndGapsInOrder,
  editionsInOrder,
  isTitledAsItsSeries,
  publishersOf,
  type Edition,
} from "./Edition";
import type { Contribution, ContributionRole } from "./EditionPreview";

describe("editionsInOrder", () => {
  it("sorts the editions by tome", () => {
    expect(
      editionsInOrder(
        [tome(10, "Tome 10"), tome(2, "Tome 2"), tome(1, "Tome 1")],
        "fr",
      ).map(({ title }) => title),
    ).toEqual(["Tome 1", "Tome 2", "Tome 10"]);
  });

  it("puts an edition without a tome after the numbered ones", () => {
    expect(
      editionsInOrder(
        [tome(null, "Astérix et ses amis"), tome(2, "La Serpe d'or")],
        "fr",
      ).map(({ title }) => title),
    ).toEqual(["La Serpe d'or", "Astérix et ses amis"]);
  });

  it("sorts the editions of one tome by title, ignoring case and accents", () => {
    expect(
      editionsInOrder(
        [tome(1, "Asterix the Gaul"), tome(1, "Astérix le Gaulois")],
        "fr",
      ).map(({ title }) => title),
    ).toEqual(["Astérix le Gaulois", "Asterix the Gaul"]);
  });

  it("sorts the editions without a tome by title", () => {
    expect(
      editionsInOrder(
        [tome(null, "Le Livre d'or"), tome(null, "Astérix et ses amis")],
        "fr",
      ).map(({ title }) => title),
    ).toEqual(["Astérix et ses amis", "Le Livre d'or"]);
  });
});

describe("editionsAndGapsInOrder", () => {
  it("puts each run of missing tomes in its place among the editions", () => {
    // Given
    const editions = [
      tome(null, "Astérix et ses amis"),
      tome(5, "Astérix et Cléopâtre"),
      tome(2, "La Serpe d'or"),
    ];

    // When
    const list = editionsAndGapsInOrder(editions, "fr");

    // Then
    expect(
      list.map((each) => ("edition" in each ? each.edition.title : each.gap)),
    ).toEqual([
      { first: 1, last: 1 },
      "La Serpe d'or",
      { first: 3, last: 4 },
      "Astérix et Cléopâtre",
      "Astérix et ses amis",
    ]);
  });
});

describe("publishersOf", () => {
  it("names each publisher once", () => {
    // Given
    const editions = [
      album(1, "Hachette", []),
      album(2, "Hachette", []),
      album(3, "Orion", []),
    ];

    // When
    const publishers = publishersOf(editions, "fr");

    // Then
    expect(publishers).toEqual(["Hachette", "Orion"]);
  });

  it("sorts the publishers by name, ignoring case and accents", () => {
    // Given
    const editions = [
      album(1, "Orion", []),
      album(2, "Hachette", []),
      album(3, "Éditions Albert René", []),
    ];

    // When
    const publishers = publishersOf(editions, "fr");

    // Then
    expect(publishers).toEqual(["Éditions Albert René", "Hachette", "Orion"]);
  });

  it("adds no publisher for an edition without one", () => {
    // Given
    const editions = [album(1, null, []), album(2, "Hachette", [])];

    // When
    const publishers = publishersOf(editions, "fr");

    // Then
    expect(publishers).toEqual(["Hachette"]);
  });

  it("reads two spellings of one publisher as one", () => {
    // Given
    const editions = [album(1, "Hachette", []), album(2, "HACHETTE", [])];

    // When
    const publishers = publishersOf(editions, "fr");

    // Then
    expect(publishers).toEqual(["Hachette"]);
  });

  it("spells a publisher as the first edition a shelf reads", () => {
    // Given
    const editions = [album(2, "hachette", []), album(1, "Hachette", [])];

    // When
    const publishers = publishersOf(editions, "fr");

    // Then
    expect(publishers).toEqual(["Hachette"]);
  });
});

describe("authorsOf", () => {
  it("names each author of the editions once", () => {
    // Given
    const editions = [
      album(1, null, [goscinny, uderzo]),
      album(2, null, [goscinny, uderzo]),
    ];

    // When
    const authors = authorsOf(editions, "fr");

    // Then
    expect(authors).toEqual(["René Goscinny", "Albert Uderzo"]);
  });

  it("leaves out an author who only translated", () => {
    // Given
    const editions = [album(1, null, [goscinny, bell("TRANSLATOR")])];

    // When
    const authors = authorsOf(editions, "fr");

    // Then
    expect(authors).toEqual(["René Goscinny"]);
  });

  it("keeps an author who translated an edition and wrote another", () => {
    // Given
    const editions = [
      album(1, null, [bell("TRANSLATOR")]),
      album(2, null, [bell("WRITER")]),
    ];

    // When
    const authors = authorsOf(editions, "fr");

    // Then
    expect(authors).toEqual(["Anthea Bell"]);
  });

  it("sorts the authors by their first role, then by name", () => {
    // Given
    const editions = [
      album(2, null, [uderzo, goscinny]),
      album(37, null, [
        { name: "Didier Conrad", role: "ARTIST" },
        { name: "Jean-Yves Ferri", role: "WRITER" },
      ]),
    ];

    // When
    const authors = authorsOf(editions, "fr");

    // Then
    expect(authors).toEqual([
      "Jean-Yves Ferri",
      "René Goscinny",
      "Albert Uderzo",
      "Didier Conrad",
    ]);
  });

  it("reads two spellings of one name as one author", () => {
    // Given
    const editions = [
      album(1, null, [goscinny]),
      album(2, null, [{ name: "Rene goscinny", role: "WRITER" }]),
    ];

    // When
    const authors = authorsOf(editions, "fr");

    // Then
    expect(authors).toEqual(["René Goscinny"]);
  });

  it("spells an author as the first edition a shelf reads", () => {
    // Given
    const editions = [
      album(2, null, [{ name: "Rene goscinny", role: "WRITER" }]),
      album(1, null, [goscinny]),
    ];

    // When
    const authors = authorsOf(editions, "fr");

    // Then
    expect(authors).toEqual(["René Goscinny"]);
  });
});

describe("isTitledAsItsSeries", () => {
  it("is not titled as its series under another title", () => {
    // Given
    const edition = tome(1, "Astérix le Gaulois");

    // When
    const titled = isTitledAsItsSeries(edition, "fr");

    // Then
    expect(titled).toBe(false);
  });

  it("is titled as its series under the series' name", () => {
    // Given
    const edition = tome(1, "Astérix");

    // When
    const titled = isTitledAsItsSeries(edition, "fr");

    // Then
    expect(titled).toBe(true);
  });

  it("is titled as its series ignoring case and accents", () => {
    // Given
    const edition = tome(1, "asterix");

    // When
    const titled = isTitledAsItsSeries(edition, "fr");

    // Then
    expect(titled).toBe(true);
  });

  it("is not titled as its series under a title holding the series' name and more", () => {
    // Given
    const edition = tome(1, "Astérix, tome 1");

    // When
    const titled = isTitledAsItsSeries(edition, "fr");

    // Then
    expect(titled).toBe(false);
  });
});

const goscinny: Contribution = { name: "René Goscinny", role: "WRITER" };
const uderzo: Contribution = { name: "Albert Uderzo", role: "ARTIST" };

function bell(role: ContributionRole): Contribution {
  return { name: "Anthea Bell", role };
}

function tome(volumeNumber: number | null, title: string): Edition {
  return {
    id: crypto.randomUUID(),
    isbn13: null,
    kind: "BD",
    title,
    subtitle: null,
    contributions: [],
    series: { name: "Astérix", volumeNumber },
    collection: null,
    publisher: null,
    publicationYear: null,
    language: null,
    pageCount: null,
    summary: null,
    coverUrl: null,
    copies: [],
  };
}

function album(
  volumeNumber: number,
  publisher: string | null,
  authors: Contribution[],
): Edition {
  return {
    ...tome(volumeNumber, `Album ${volumeNumber}`),
    publisher,
    contributions: authors,
  };
}
