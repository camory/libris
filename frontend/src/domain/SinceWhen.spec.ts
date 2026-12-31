import { describe, expect, it } from "vitest";
import { sinceWhen } from "./SinceWhen";

describe("sinceWhen", () => {
  it.each([
    { days: 0, unit: "today", count: 0 },
    { days: 2, unit: "days", count: 2 },
    { days: 6, unit: "days", count: 6 },
    { days: 7, unit: "weeks", count: 1 },
    { days: 13, unit: "weeks", count: 1 },
    { days: 29, unit: "weeks", count: 4 },
    { days: 30, unit: "months", count: 1 },
    { days: 59, unit: "months", count: 1 },
    { days: 364, unit: "months", count: 12 },
    { days: 365, unit: "years", count: 1 },
    { days: 729, unit: "years", count: 1 },
    { days: 730, unit: "years", count: 2 },
  ])(
    "counts $count $unit when it happened $days days ago",
    ({ days, unit, count }) => {
      // Given
      const now = new Date(2026, 11, 30, 12);
      const instant = new Date(2026, 11, 30 - days, 9);

      // When
      const since = sinceWhen(instant, now);

      // Then
      expect(since).toEqual({ unit, count });
    },
  );

  it("counts yesterday two minutes later, once midnight has passed", () => {
    // Given
    const instant = new Date(2026, 11, 29, 23, 59);
    const now = new Date(2026, 11, 30, 0, 1);

    // When
    const since = sinceWhen(instant, now);

    // Then
    expect(since).toEqual({ unit: "yesterday", count: 1 });
  });

  it("counts today when the phone is a day behind the instant", () => {
    // Given
    const instant = new Date(2026, 11, 31, 0, 1);
    const now = new Date(2026, 11, 30, 23, 59);

    // When
    const since = sinceWhen(instant, now);

    // Then
    expect(since).toEqual({ unit: "today", count: 0 });
  });

  it("counts two days across the night that loses an hour", () => {
    // Given
    const instant = new Date(2026, 2, 28, 12);
    const now = new Date(2026, 2, 30, 12);

    // When
    const since = sinceWhen(instant, now);

    // Then
    expect(since).toEqual({ unit: "days", count: 2 });
  });
});
