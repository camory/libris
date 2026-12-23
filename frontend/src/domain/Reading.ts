import type { Reader } from "./Reader";
import { nameOrder } from "./nameOrder";

export type ReadingState = "TO_READ" | "READING" | "FINISHED" | "ABANDONED";

export interface Reading {
  state: ReadingState | null;
  rating: number | null;
}

export interface ReaderReading extends Reading {
  reader: Reader;
}

export interface EditionReadings {
  mine: Reading | null;
  household: ReaderReading[];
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
  household: ReaderReading[],
  locale: string,
): ReaderReading[] {
  const byName = nameOrder(locale);
  return [...household].sort((a, b) =>
    byName(a.reader.displayName, b.reader.displayName),
  );
}
