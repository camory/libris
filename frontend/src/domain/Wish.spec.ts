import { describe, expect, it } from "vitest";
import type { Reader } from "./Reader";
import { readersWishing, type ReaderWish } from "./Wish";

describe("readersWishing", () => {
  it("answers the readers by their display name, ignoring case and accents", () => {
    // When
    const readers = readersWishing(
      [wishOf(zoe), wishOf(tom), wishOf(emile)],
      "fr",
    );

    // Then
    expect(readers).toEqual([emile, tom, zoe]);
  });
});

function wishOf(reader: Reader): ReaderWish {
  return { reader, wishedAt: new Date("2026-12-30T09:30:00Z") };
}

const zoe: Reader = {
  id: "0199c0de-1000-7000-8000-000000000008",
  displayName: "Zoé",
};

const tom: Reader = {
  id: "0199c0de-1000-7000-8000-000000000007",
  displayName: "tom",
};

const emile: Reader = {
  id: "0199c0de-1000-7000-8000-000000000009",
  displayName: "émile",
};
