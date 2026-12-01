import type { KnownReader } from "./KnownReader";
import { nameOrder } from "./nameOrder";

export type ReadingState = "TO_READ" | "READING" | "FINISHED" | "ABANDONED";

export interface Reading {
  state: ReadingState | null;
  rating: number | null;
}

export interface HouseholdReading extends Reading {
  reader: KnownReader;
}

export interface BookReadings {
  mine: Reading | null;
  household: HouseholdReading[];
}

export type ReadingChange = { state: ReadingState } | { rating: number };

export function readingToggled(
  reading: Reading,
  change: ReadingChange,
): Reading {
  if ("state" in change && change.state === reading.state)
    return { ...reading, state: null };
  if ("rating" in change && change.rating === reading.rating)
    return { ...reading, rating: null };
  return { ...reading, ...change };
}

export function householdInOrder(
  household: HouseholdReading[],
  locale: string,
): HouseholdReading[] {
  const byName = nameOrder(locale);
  return [...household].sort((a, b) =>
    byName(a.reader.displayName, b.reader.displayName),
  );
}
