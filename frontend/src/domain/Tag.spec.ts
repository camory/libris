import { describe, expect, it } from "vitest";
import {
  hasRoomForATag,
  namesToSuggest,
  tagNameOf,
  tagsInOrder,
  type Tag,
} from "./Tag";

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

  it("keeps the names of the other readers' tags", () => {
    // When
    const names = namesToSuggest(
      ["policier", "politique", "Pôle Nord"],
      [policier, poleNord],
    );

    // Then
    expect(names).toEqual(["politique", "Pôle Nord"]);
  });
});

describe("hasRoomForATag", () => {
  it("has no room with ten tags of the reader's", () => {
    // When
    const room = hasRoomForATag(tagsOfTheReader(10));

    // Then
    expect(room).toBe(false);
  });

  it("has room with nine tags of the reader's", () => {
    // When
    const room = hasRoomForATag(tagsOfTheReader(9));

    // Then
    expect(room).toBe(true);
  });

  it("does not count the other readers' tags", () => {
    // When
    const room = hasRoomForATag([...tagsOfTheReader(9), pirates, aPreter]);

    // Then
    expect(room).toBe(true);
  });
});

describe("tagNameOf", () => {
  it("answers the name trimmed", () => {
    // When
    const name = tagNameOf(" manga ");

    // Then
    expect(name).toBe("manga");
  });

  it("answers null for a blank text", () => {
    // When
    const name = tagNameOf(" ");

    // Then
    expect(name).toBeNull();
  });

  it("answers null over thirty characters", () => {
    // When
    const name = tagNameOf("a".repeat(31));

    // Then
    expect(name).toBeNull();
  });

  it("counts a character written in two code units once", () => {
    // When
    const name = tagNameOf("📚".repeat(30));

    // Then
    expect(name).toBe("📚".repeat(30));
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

function tagsOfTheReader(count: number): Tag[] {
  return Array.from({ length: count }, (_, index) => ({
    name: `tag ${index + 1}`,
    mine: true,
  }));
}
