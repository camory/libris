import { describe, expect, it } from "vitest";
import { namesToSuggest, tagsInOrder, type Tag } from "./Tag";

describe("tagsInOrder", () => {
  it("answers the tags by name, ignoring case and accents", () => {
    // When
    const tags = tagsInOrder([pirates, manga, aPreter], "fr");

    // Then
    expect(namesOf(tags)).toEqual(["À prêter", "manga", "pirates"]);
  });

  it("leaves the tags it is given as they were", () => {
    // Given
    const given = [pirates, manga, aPreter];

    // When
    tagsInOrder(given, "fr");

    // Then
    expect(namesOf(given)).toEqual(["pirates", "manga", "À prêter"]);
  });
});

describe("namesToSuggest", () => {
  it("leaves out the names of the reader's tags", () => {
    // When
    const names = namesToSuggest(
      ["policier", "politique", "Pôle Nord"],
      [policier],
    );

    // Then
    expect(names).toEqual(["politique", "Pôle Nord"]);
  });

  it("keeps the names of the household's tags", () => {
    // When
    const names = namesToSuggest(
      ["policier", "politique", "Pôle Nord"],
      [policier, poleNord],
    );

    // Then
    expect(names).toEqual(["politique", "Pôle Nord"]);
  });
});

function namesOf(tags: Tag[]): string[] {
  return tags.map((tag) => tag.name);
}

const pirates: Tag = { name: "pirates", mine: false };
const manga: Tag = { name: "manga", mine: true };
const aPreter: Tag = { name: "À prêter", mine: false };
const policier: Tag = { name: "policier", mine: true };
const poleNord: Tag = { name: "Pôle Nord", mine: false };
