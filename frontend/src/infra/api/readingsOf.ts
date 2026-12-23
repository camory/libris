import type {
  EditionReadings,
  ReaderReading,
  Reading,
} from "../../domain/Reading";

export interface ReadingResponse {
  state: Reading["state"];
  rating: number | null;
}

interface ReaderReadingResponse extends ReadingResponse {
  reader: { id: string; displayName: string };
}

export interface ReadingsResponse {
  myReading: ReadingResponse | null;
  readings: ReaderReadingResponse[];
}

export function readingsOf(body: ReadingsResponse): EditionReadings {
  return {
    mine: body.myReading === null ? null : readingOf(body.myReading),
    household: body.readings.map(readerReadingOf),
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
