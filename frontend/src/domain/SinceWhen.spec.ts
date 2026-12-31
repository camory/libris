import { describe, expect, it } from "vitest";
import { sinceWhen } from "./SinceWhen";

describe("sinceWhen", () => {
  it.each([{ days: 0, unit: "today", count: 0 }])(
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
});
