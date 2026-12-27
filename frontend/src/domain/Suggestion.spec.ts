import { describe, expect, it } from "vitest";
import { nameOf, suggestionsFor } from "./Suggestion";

describe("suggestionsFor", () => {
  it("suggests the names that contain the text, ignoring case", () => {
    expect(suggestionsFor("PIE", ["One piece", "Astérix"], "fr")).toEqual([
      { before: "One ", matched: "pie", after: "ce" },
    ]);
  });

  it("ignores the accents", () => {
    expect(suggestionsFor("pie", ["Épiés"], "fr")).toEqual([
      { before: "É", matched: "pié", after: "s" },
    ]);
  });

  it("ignores the spaces at the text's ends", () => {
    expect(suggestionsFor(" pie ", ["One piece"], "fr")).toEqual([
      { before: "One ", matched: "pie", after: "ce" },
    ]);
  });

  it("sorts them by name in the reader's language", () => {
    expect(
      suggestionsFor(
        "pi",
        ["Pièces détachées", "Épiés", "One piece"],
        "fr",
      ).map(nameOf),
    ).toEqual(["Épiés", "One piece", "Pièces détachées"]);
  });

  it("keeps the first five", () => {
    expect(
      suggestionsFor(
        "pie",
        [
          "Pierrot",
          "Spirou et Fantasio",
          "Piège",
          "One piece",
          "Les Pieds Nickelés",
          "Astérix",
          "Épiés",
          "Pièces détachées",
        ],
        "fr",
      ).map(nameOf),
    ).toEqual([
      "Épiés",
      "Les Pieds Nickelés",
      "One piece",
      "Pièces détachées",
      "Piège",
    ]);
  });

  it("suggests nothing for a blank text", () => {
    expect(suggestionsFor("   ", ["One piece"], "fr")).toEqual([]);
  });

  it("keeps an accent written as a mark of its own in its part", () => {
    expect(suggestionsFor("pieg", ["Pie\u0300ge"], "fr")).toEqual([
      { before: "", matched: "Pie\u0300g", after: "e" },
    ]);
  });

  it("folds the text as it folds the name, character by character", () => {
    expect(suggestionsFor("ΟΔΟΣ", ["ΟΔΟΣ"], "fr")).toEqual([
      { before: "", matched: "ΟΔΟΣ", after: "" },
    ]);
  });

  it("folds a final sigma as a sigma", () => {
    expect(suggestionsFor("ΟΔΟΣ", ["Οδός"], "fr")).toEqual([
      { before: "", matched: "Οδός", after: "" },
    ]);
  });

  it("reads œ as oe in the name", () => {
    expect(suggestionsFor("oed", ["Œdipe"], "fr")).toEqual([
      { before: "", matched: "Œd", after: "ipe" },
    ]);
  });

  it("reads œ as oe in the text typed", () => {
    expect(suggestionsFor("cœur", ["Coeur de pirate"], "fr")).toEqual([
      { before: "", matched: "Coeur", after: " de pirate" },
    ]);
  });

  it("reads ø as o", () => {
    expect(suggestionsFor("bjor", ["Bjørn le Morphir"], "fr")).toEqual([
      { before: "", matched: "Bjør", after: "n le Morphir" },
    ]);
  });

  it("reads ł as l", () => {
    expect(suggestionsFor("lodz", ["Łódź"], "fr")).toEqual([
      { before: "", matched: "Łódź", after: "" },
    ]);
  });

  it("reads æ as ae", () => {
    expect(suggestionsFor("aequo", ["Ex æquo"], "fr")).toEqual([
      { before: "Ex ", matched: "æquo", after: "" },
    ]);
  });

  it("matches whole a letter read as two that the text begins inside", () => {
    expect(suggestionsFor("edipe", ["Œdipe"], "fr")).toEqual([
      { before: "", matched: "Œdipe", after: "" },
    ]);
  });

  it("matches whole a letter read as two that the text ends inside", () => {
    expect(suggestionsFor("co", ["Cœur"], "fr")).toEqual([
      { before: "", matched: "Cœ", after: "ur" },
    ]);
  });
});
