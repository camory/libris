import type {
  BookReadings,
  ReadingsApi,
  SetReadingAnswer,
} from "../../application/ReadingsApi";
import type { Book } from "../../domain/Book";
import type { HouseholdReading, Reading } from "../../domain/Reading";
import { bookOf, type BookResponse } from "./bookOf";
import { problemOf, validationOrNotFound } from "./problemOf";

interface ReadingResponse {
  state: Reading["state"];
  rating: number | null;
}

interface HouseholdReadingResponse extends ReadingResponse {
  reader: { id: string; displayName: string };
}

interface BookWithReadingsResponse {
  myReading: ReadingResponse | null;
  readings: HouseholdReadingResponse[];
}

export class FetchReadingsApi implements ReadingsApi {
  constructor(private readonly baseUrl: string) {}

  async of(bookId: string): Promise<BookReadings> {
    const response = await fetch(
      `${this.baseUrl}/api/v1/books/${encodeURIComponent(bookId)}`,
      {
        headers: { Accept: "application/json, application/problem+json" },
      },
    );
    if (response.status !== 200) {
      throw Error(`The readings answered ${response.status}`);
    }
    const body = (await response.json()) as BookWithReadingsResponse;
    return {
      mine: body.myReading === null ? null : readingOf(body.myReading),
      household: body.readings.map(householdReadingOf),
    };
  }

  async set(bookId: string, reading: Reading): Promise<SetReadingAnswer> {
    const response = await fetch(
      `${this.baseUrl}/api/v1/me/readings/${encodeURIComponent(bookId)}`,
      {
        method: "PUT",
        headers: {
          Accept: "application/json, application/problem+json",
          "Content-Type": "application/json",
          "X-Requested-With": "XMLHttpRequest",
        },
        body: JSON.stringify(reading),
      },
    );
    if (response.status === 204) return { outcome: "set", reading: null };
    if (response.status !== 200)
      return problemOf(response, validationOrNotFound);
    const body = (await response.json()) as ReadingResponse;
    return { outcome: "set", reading: readingOf(body) };
  }

  async list(state: "READING" | "TO_READ"): Promise<Book[]> {
    const query = new URLSearchParams({ state }).toString();
    const response = await fetch(
      `${this.baseUrl}/api/v1/me/readings?${query}`,
      {
        headers: { Accept: "application/json, application/problem+json" },
      },
    );
    const body = (await response.json()) as BookResponse[];
    return body.map(bookOf);
  }
}

function readingOf(reading: ReadingResponse): Reading {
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
