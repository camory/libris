import { describe, expect, it } from "vitest";
import { readersInOrder, type Reader } from "./Reader";

describe("readersInOrder", () => {
  it("answers the readers by their display name, ignoring case and accents", () => {
    // When
    const readers = readersInOrder([zoe, tom, emile], "fr");

    // Then
    expect(readers).toEqual([emile, tom, zoe]);
  });
});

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
