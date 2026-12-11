import { describe, expect, it } from "vitest";
import { tagsInOrder, type Tag } from "./Tag";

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

function namesOf(tags: Tag[]): string[] {
  return tags.map((tag) => tag.name);
}

const pirates: Tag = { name: "pirates", mine: false };
const manga: Tag = { name: "manga", mine: true };
const aPreter: Tag = { name: "À prêter", mine: false };
