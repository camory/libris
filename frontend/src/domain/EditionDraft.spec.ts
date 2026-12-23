import { describe, expect, it } from "vitest";
import { onePiece1 } from "../fixture/EditionPreviews";
import {
  authorRefusalsOf,
  editionOf,
  refusalsOf,
  type EditionDraft,
} from "./EditionDraft";

const filled: EditionDraft = {
  kind: "MANGA",
  title: "Romance dawn",
  subtitle: "à l'aube d'une grande aventure",
  series: "One piece",
  volumeNumber: "1",
  collection: "Shonen manga",
  publisher: "Glénat",
  publicationYear: "2013",
  language: "français",
  pageCount: "203",
  summary: "",
  authors: [{ name: "Eiichirō Oda", roles: ["WRITER", "ARTIST"] }],
};

describe("editionOf", () => {
  it("reads a filled draft as the edition it holds", () => {
    // When
    const edition = read(filled);

    // Then
    expect(edition).toEqual(onePiece1);
  });

  it("removes the spaces at the ends of each text", () => {
    // Given
    const spaced = Object.fromEntries(
      Object.entries(filled).map(([field, value]) => [
        field,
        field === "kind" || field === "authors" ? value : `  ${value} `,
      ]),
    ) as unknown as EditionDraft;

    // When
    const edition = read({ ...spaced, summary: " Un.\nDeux. " });

    // Then
    expect(edition).toEqual({ ...onePiece1, summary: "Un.\nDeux." });
  });

  it("reads a field of spaces alone as no value", () => {
    // Given
    const blank: EditionDraft = {
      kind: "MANGA",
      title: "Romance dawn",
      subtitle: "  ",
      series: " ",
      volumeNumber: "1",
      collection: "  ",
      publisher: " ",
      publicationYear: "  ",
      language: " ",
      pageCount: "   ",
      summary: " \n ",
      authors: [{ name: "Eiichirō Oda", roles: ["WRITER", "ARTIST"] }],
    };

    // When
    const edition = read(blank);

    // Then
    expect(edition).toEqual({
      ...onePiece1,
      subtitle: null,
      series: null,
      collection: null,
      publisher: null,
      publicationYear: null,
      language: null,
      pageCount: null,
      summary: null,
    });
  });

  it("sends each box's name once per role chosen, in the order of the boxes", () => {
    // Given
    const draft: EditionDraft = {
      ...filled,
      authors: [
        { name: "Albert Uderzo", roles: ["ARTIST", "COLOURIST"] },
        { name: "René Goscinny", roles: ["WRITER"] },
      ],
    };

    // When
    const edition = read(draft);

    // Then
    expect(edition.contributions).toEqual([
      { name: "Albert Uderzo", role: "ARTIST" },
      { name: "Albert Uderzo", role: "COLOURIST" },
      { name: "René Goscinny", role: "WRITER" },
    ]);
  });

  it("sends each name without the spaces at its ends", () => {
    // Given
    const draft: EditionDraft = {
      ...filled,
      authors: [{ name: "  Albert Uderzo ", roles: ["ARTIST"] }],
    };

    // When
    const edition = read(draft);

    // Then
    expect(edition.contributions).toEqual([
      { name: "Albert Uderzo", role: "ARTIST" },
    ]);
  });

  it("sends no author for a box whose name is empty", () => {
    // Given
    const draft: EditionDraft = {
      ...filled,
      authors: [
        { name: "René Goscinny", roles: ["WRITER"] },
        { name: "", roles: ["WRITER", "ARTIST"] },
      ],
    };

    // When
    const edition = read(draft);

    // Then
    expect(edition.contributions).toEqual([
      { name: "René Goscinny", role: "WRITER" },
    ]);
  });

  it("sends no author for a box whose name holds spaces alone", () => {
    // Given
    const draft: EditionDraft = {
      ...filled,
      authors: [
        { name: "   ", roles: ["WRITER"] },
        { name: "Albert Uderzo", roles: ["ARTIST"] },
      ],
    };

    // When
    const edition = read(draft);

    // Then
    expect(edition.contributions).toEqual([
      { name: "Albert Uderzo", role: "ARTIST" },
    ]);
  });

  function read(draft: EditionDraft) {
    return editionOf(onePiece1.isbn13, draft, "fr");
  }
});

describe("refusalsOf", () => {
  it("refuses an empty title", () => {
    // When
    const refusals = check({ ...filled, title: "" });

    // Then
    expect(refusals).toEqual({ title: "missing" });
  });

  it("refuses a title of spaces alone", () => {
    // When
    const refusals = check({ ...filled, title: "   " });

    // Then
    expect(refusals).toEqual({ title: "missing" });
  });

  it("refuses a volume number of 0", () => {
    // When
    const refusals = check({ ...filled, volumeNumber: "0" });

    // Then
    expect(refusals).toEqual({ volumeNumber: "invalidNumber" });
  });

  it("refuses a year in words", () => {
    // When
    const refusals = check({ ...filled, publicationYear: "deux mille" });

    // Then
    expect(refusals).toEqual({ publicationYear: "invalidNumber" });
  });

  it("refuses a page count with a decimal", () => {
    // When
    const refusals = check({ ...filled, pageCount: "1,5" });

    // Then
    expect(refusals).toEqual({ pageCount: "invalidNumber" });
  });

  it("refuses a number not written in digits", () => {
    // When
    const refusals = check({ ...filled, pageCount: "1e3" });

    // Then
    expect(refusals).toEqual({ pageCount: "invalidNumber" });
  });

  it("refuses a word that names no language", () => {
    // When
    const refusals = check({ ...filled, language: "elfique" });

    // Then
    expect(refusals).toEqual({ language: "unknownLanguage" });
  });

  it("refuses a volume number with no series", () => {
    // When
    const refusals = check({ ...filled, series: "" });

    // Then
    expect(refusals).toEqual({ volumeNumber: "withoutSeries" });
  });

  it("refuses a volume number with a series of spaces alone", () => {
    // When
    const refusals = check({ ...filled, series: "   " });

    // Then
    expect(refusals).toEqual({ volumeNumber: "withoutSeries" });
  });

  it("refuses as no number a volume that is not one, series or not", () => {
    // When
    const refusals = check({ ...filled, volumeNumber: "0", series: "" });

    // Then
    expect(refusals).toEqual({ volumeNumber: "invalidNumber" });
  });

  it("refuses no field left empty", () => {
    // Given
    const blank: EditionDraft = {
      kind: "MANGA",
      title: "Romance dawn",
      subtitle: "",
      series: " ",
      volumeNumber: "",
      collection: "  ",
      publisher: "",
      publicationYear: "  ",
      language: "",
      pageCount: " ",
      summary: "",
      authors: [],
    };

    // When
    const refusals = check(blank);

    // Then
    expect(refusals).toEqual({});
  });

  it("refuses nothing in a draft as Libris answered it", () => {
    // When
    const refusals = check({
      ...filled,
      volumeNumber: " 1 ",
      publicationYear: " 2013 ",
      pageCount: " 203 ",
      language: " français ",
    });

    // Then
    expect(refusals).toEqual({});
  });

  it("answers every refused field", () => {
    // When
    const refusals = check({
      ...filled,
      title: "",
      publicationYear: "0",
      language: "elfique",
    });

    // Then
    expect(refusals).toEqual({
      title: "missing",
      publicationYear: "invalidNumber",
      language: "unknownLanguage",
    });
  });

  function check(draft: EditionDraft) {
    return refusalsOf(draft, "fr");
  }
});

describe("authorRefusalsOf", () => {
  it("refuses a box with a name and no role", () => {
    // When
    const refusals = authorRefusalsOf(
      [
        { name: "René Goscinny", roles: ["WRITER"] },
        { name: "Albert Uderzo", roles: [] },
      ],
      "fr",
    );

    // Then
    expect(refusals).toEqual([null, "missingRole"]);
  });

  it("refuses no box whose name is empty", () => {
    // When
    const refusals = authorRefusalsOf([{ name: "", roles: [] }], "fr");

    // Then
    expect(refusals).toEqual([null]);
  });

  it("refuses no box whose name holds spaces alone", () => {
    // When
    const refusals = authorRefusalsOf([{ name: "   ", roles: [] }], "fr");

    // Then
    expect(refusals).toEqual([null]);
  });

  it("refuses the second of two boxes of one name", () => {
    // When
    const refusals = authorRefusalsOf(
      [
        { name: "René Goscinny", roles: ["WRITER"] },
        { name: "Albert Uderzo", roles: ["ARTIST"] },
        { name: "René Goscinny", roles: ["ARTIST"] },
      ],
      "fr",
    );

    // Then
    expect(refusals).toEqual([null, null, "twice"]);
  });

  it("matches names ignoring the spaces at their ends", () => {
    // When
    const refusals = authorRefusalsOf(
      [
        { name: "René Goscinny", roles: ["WRITER"] },
        { name: "René Goscinny ", roles: ["WRITER"] },
      ],
      "fr",
    );

    // Then
    expect(refusals).toEqual([null, "twice"]);
  });

  it("matches names ignoring case and accents", () => {
    // When
    const refusals = authorRefusalsOf(
      [
        { name: "René Goscinny", roles: ["WRITER"] },
        { name: "rene GOSCINNY", roles: ["WRITER"] },
      ],
      "fr",
    );

    // Then
    expect(refusals).toEqual([null, "twice"]);
  });

  it("refuses no second empty name", () => {
    // When
    const refusals = authorRefusalsOf(
      [
        { name: "", roles: ["WRITER"] },
        { name: "", roles: ["WRITER"] },
      ],
      "fr",
    );

    // Then
    expect(refusals).toEqual([null, null]);
  });

  it("refuses a doubled box with no role as doubled", () => {
    // When
    const refusals = authorRefusalsOf(
      [
        { name: "René Goscinny", roles: ["WRITER"] },
        { name: "René Goscinny", roles: [] },
      ],
      "fr",
    );

    // Then
    expect(refusals).toEqual([null, "twice"]);
  });
});
