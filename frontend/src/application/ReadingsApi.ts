import type { InjectionKey } from "vue";
import type { Book } from "../domain/Book";
import type { HouseholdReading, Reading } from "../domain/Reading";

export interface BookReadings {
  mine: Reading | null;
  household: HouseholdReading[];
}

export type SetReadingAnswer =
  | { outcome: "set"; reading: Reading | null }
  | { outcome: "problem"; type: string };

export interface ReadingsApi {
  of(bookId: string): Promise<BookReadings>;
  set(bookId: string, reading: Reading): Promise<SetReadingAnswer>;
  list(state: "READING" | "TO_READ"): Promise<Book[]>;
}

export const readingsApiKey: InjectionKey<ReadingsApi> = Symbol("ReadingsApi");
