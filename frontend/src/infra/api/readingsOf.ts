import type {
  EditionReadings,
  HouseholdReading,
  Reading,
} from "../../domain/Reading";

export interface ReadingResponse {
  state: Reading["state"];
  rating: number | null;
}

interface HouseholdReadingResponse extends ReadingResponse {
  reader: { id: string; displayName: string };
}

export interface ReadingsResponse {
  myReading: ReadingResponse | null;
  readings: HouseholdReadingResponse[];
}

export function readingsOf(body: ReadingsResponse): EditionReadings {
  return {
    mine: body.myReading === null ? null : readingOf(body.myReading),
    household: body.readings.map(householdReadingOf),
  };
}

export function readingOf(reading: ReadingResponse): Reading {
  return { state: reading.state, rating: reading.rating };
}

function householdReadingOf(
  reading: HouseholdReadingResponse,
): HouseholdReading {
  return {
    ...readingOf(reading),
    reader: { id: reading.reader.id, displayName: reading.reader.displayName },
  };
}
