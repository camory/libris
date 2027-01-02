import { describe, expect, it } from "vitest";
import { nameStatus, seriesNameStatus } from "./NameStatus";
import type { SeriesNameKinds } from "./Series";

describe("nameStatus", () => {
  const names = ["One piece", "Astérix"];

  it("says new for a name Libris does not know", () => {
    expect(nameStatus("One pie", names, "fr")).toBe("new");
  });

  it("says existing for a name Libris knows, ignoring case", () => {
    expect(nameStatus("ONE PIECE", names, "fr")).toBe("existing");
  });

  it("ignores the accents", () => {
    expect(nameStatus("asterix", names, "fr")).toBe("existing");
  });

  it("ignores the spaces at the text's ends", () => {
    expect(nameStatus(" one piece ", names, "fr")).toBe("existing");
  });

  it("says nothing for a blank text", () => {
    expect(nameStatus("   ", names, "fr")).toBeNull();
  });

  it("says nothing while the names are unknown", () => {
    expect(nameStatus("One piece", null, "fr")).toBeNull();
  });
});

describe("seriesNameStatus", () => {
  const names: SeriesNameKinds[] = [
    { name: "One piece", kinds: ["BOOK", "MANGA"] },
    { name: "Astérix", kinds: ["BD"] },
  ];

  it("says existing for a name held under the kind, ignoring case", () => {
    expect(seriesNameStatus("ONE PIECE", "MANGA", names, "fr")).toBe(
      "existing",
    );
  });

  it("says new for a name held under another kind only", () => {
    expect(seriesNameStatus("Astérix", "MANGA", names, "fr")).toBe("new");
  });

  it("says new for a name Libris does not know", () => {
    expect(seriesNameStatus("One pie", "MANGA", names, "fr")).toBe("new");
  });
});
