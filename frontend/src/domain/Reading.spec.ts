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

  it("clears the rating held when it is given again, the state kept", () => {
    // When
    const reading = readingToggled(
      { state: "READING", rating: 4 },
      { rating: 4 },
    );

    // Then
    expect(reading).toEqual({ state: "READING", rating: null });
  });

  it("sets a state other than the one held, the rating kept", () => {
    // When
    const reading = readingToggled(
      { state: "TO_READ", rating: 3 },
      { state: "READING" },
    );

    // Then
    expect(reading).toEqual({ state: "READING", rating: 3 });
  });

  it("sets a rating other than the one held, the state kept", () => {
    // When
    const reading = readingToggled(
      { state: "TO_READ", rating: 3 },
      { rating: 5 },
    );

    // Then
    expect(reading).toEqual({ state: "TO_READ", rating: 5 });
  });
});
