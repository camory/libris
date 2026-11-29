import type { KnownReader } from "./KnownReader";

export type ReadingState = "TO_READ" | "READING" | "FINISHED" | "ABANDONED";

export interface Reading {
  state: ReadingState | null;
  rating: number | null;
}

export interface HouseholdReading extends Reading {
  reader: KnownReader;
}
