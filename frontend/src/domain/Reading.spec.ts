import { describe, expect, it } from "vitest";
import { readingToggled } from "./Reading";

describe("readingToggled", () => {
  it("clears the state held when it is chosen again, the rating kept", () => {
    // When
    const reading = readingToggled(
      { state: "READING", rating: 4 },
      { state: "READING" },
    );

    // Then
    expect(reading).toEqual({ state: null, rating: 4 });
  });
});
