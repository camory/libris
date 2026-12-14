import { describe, expect, it } from "vitest";
import { cutToFit } from "./cutToFit";

describe("cutToFit", () => {
  it("cuts a name to its longest beginning that fits, the ellipsis counted", () => {
    // Given
    const fits = (text: string) => text.length <= 20;

    // When
    const cut = cutToFit("La gardienne des contes", fits);

    // Then
    expect(cut).toBe("La gardienne des co…");
  });

  it("leaves no space before the ellipsis", () => {
    // Given
    const fits = (text: string) => text.length <= 18;

    // When
    const cut = cutToFit("La gardienne des contes", fits);

    // Then
    expect(cut).toBe("La gardienne des…");
  });
});
