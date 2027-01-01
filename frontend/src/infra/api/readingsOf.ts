import type {
  EditionReadings,
  ReaderReading,
  Reading,
} from "../../domain/Reading";
import type { Tag } from "../../domain/Tag";
import type { WishesResponse } from "./wishesOf";

export interface ReadingResponse {
  state: Reading["state"];
  rating: number | null;
}

interface ReaderReadingResponse extends ReadingResponse {
  reader: { id: string; displayName: string };
}

export interface ReadersViewResponse extends WishesResponse {
  myReading: ReadingResponse | null;
  readings: ReaderReadingResponse[];
  tags: Tag[];
}

export function readingsOf(body: ReadersViewResponse): EditionReadings {
  return {
    mine: body.myReading === null ? null : readingOf(body.myReading),
    others: body.readings.map(readerReadingOf),
  };
}

export function readingOf(reading: ReadingResponse): Reading {
  return { state: reading.state, rating: reading.rating };
}

function readerReadingOf(reading: ReaderReadingResponse): ReaderReading {
  return {
    ...readingOf(reading),
    reader: { id: reading.reader.id, displayName: reading.reader.displayName },
  };
}
