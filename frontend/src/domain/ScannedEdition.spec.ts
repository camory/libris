import { describe, expect, it } from "vitest";
import { saysNothing, type ScannedEdition } from "./ScannedEdition";

describe("saysNothing", () => {
  it("is true of a scan with every field empty", () => {
    // When
    const nothing = saysNothing(emptyScan);

    // Then
    expect(nothing).toBe(true);
  });

  it.each<[string, Partial<ScannedEdition>]>([
    ["isbn13", { isbn13: "9782505145516" }],
    ["kind", { kind: "BD" }],
    ["title", { title: "À l'ombre de Mithra" }],
    ["subtitle", { subtitle: "Tome 14" }],
    [
      "contributions",
      { contributions: [{ name: "Jean Dufaux", role: "WRITER" }] },
    ],
    ["series", { series: { name: "Murena", volumeNumber: 14 } }],
    ["collection", { collection: "Aire libre" }],
    ["publisher", { publisher: "Dargaud" }],
    ["publicationYear", { publicationYear: 2026 }],
    ["language", { language: "fr" }],
    ["summary", { summary: "Rome, sous Néron." }],
  ])("is false of a scan whose %s holds a value", (_, value) => {
    // When
    const nothing = saysNothing({ ...emptyScan, ...value });

    // Then
    expect(nothing).toBe(false);
  });
});

const emptyScan: ScannedEdition = {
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
