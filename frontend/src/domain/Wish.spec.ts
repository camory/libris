import { describe, expect, it } from "vitest";
import { lePetitPrince, romanceDawn } from "../fixture/Editions";
import { chloe, lea } from "../fixture/Readers";
import type { Reader } from "./Reader";
import {
  readerChosen,
  readersWishing,
  wishedBy,
  wishesSeenBy,
  type ReaderWish,
} from "./Wish";

describe("readerChosen", () => {
  it("answers the reader who shares with them the id names", () => {
    // When
    const reader = readerChosen(tom.id, lea, [emile, tom]);

    // Then
    expect(reader).toEqual(tom);
  });

  it("answers the reader for their own id", () => {
    // When
    const reader = readerChosen(lea.id, lea, [emile, tom]);

    // Then
    expect(reader).toEqual(lea);
  });

  it("answers nobody for an id no reader they know holds", () => {
    // When
    const reader = readerChosen(zoe.id, lea, [emile, tom]);

    // Then
    expect(reader).toBeNull();
  });
});

describe("wishedBy", () => {
  it("answers the editions the reader wishes alone, each at their own wish", () => {
    // Given
    const byBoth = {
      edition: romanceDawn,
      wishes: [
        { reader: lea, wishedAt: new Date("2026-12-30T09:30:00Z") },
        { reader: chloe, wishedAt: new Date("2026-12-27T18:30:00Z") },
      ],
    };
    const byLea = {
      edition: lePetitPrince,
      wishes: [{ reader: lea, wishedAt: new Date("2026-12-29T09:30:00Z") }],
    };

    // When
    const wished = wishedBy(chloe.id, [byBoth, byLea]);

    // Then
    expect(wished).toEqual([
      { ...byBoth, wishedAt: new Date("2026-12-27T18:30:00Z") },
    ]);
  });

  it("orders them by the reader's own wish, the latest first", () => {
    // Given
    const wishedByLeaToday = {
      edition: romanceDawn,
      wishes: [
        { reader: lea, wishedAt: new Date("2026-12-30T09:30:00Z") },
        { reader: chloe, wishedAt: new Date("2026-12-27T18:30:00Z") },
      ],
    };
    const wishedByChloeYesterday = {
      edition: lePetitPrince,
      wishes: [{ reader: chloe, wishedAt: new Date("2026-12-29T09:30:00Z") }],
    };

    // When
    const wished = wishedBy(chloe.id, [
      wishedByLeaToday,
      wishedByChloeYesterday,
    ]);

    // Then
    expect(wished.map(({ edition }) => edition)).toEqual([
      lePetitPrince,
      romanceDawn,
    ]);
  });
});

describe("wishesSeenBy", () => {
  it("tells the reader's own wish from the others'", () => {
    // Given
    const leasWish = {
      reader: lea,
      wishedAt: new Date("2026-12-30T09:30:00Z"),
    };
    const chloesWish = {
      reader: chloe,
      wishedAt: new Date("2026-12-29T18:30:00Z"),
    };

    // When
    const wishes = wishesSeenBy(lea.id, [leasWish, chloesWish]);

    // Then
    expect(wishes).toEqual({
      mine: { wishedAt: new Date("2026-12-30T09:30:00Z") },
      others: [chloesWish],
    });
  });
});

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

const tom: Reader = {
  id: "0199c0de-1000-7000-8000-000000000007",
  displayName: "tom",
};

const emile: Reader = {
  id: "0199c0de-1000-7000-8000-000000000009",
  displayName: "émile",
};

const zoe: Reader = {
  id: "0199c0de-1000-7000-8000-000000000008",
  displayName: "Zoé",
};
