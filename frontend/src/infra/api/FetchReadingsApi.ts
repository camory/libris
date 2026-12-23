import type {
  ReadingsApi,
  SetReadingAnswer,
} from "../../application/ReadingsApi";
import type { Edition } from "../../domain/Edition";
import type { Reading } from "../../domain/Reading";
import { editionOf, type EditionResponse } from "./editionOf";
import { problemOf, validationOrNotFound } from "./problemOf";
import { readingOf, type ReadingResponse } from "./readingsOf";

export class FetchReadingsApi implements ReadingsApi {
  constructor(private readonly baseUrl: string) {}

  async set(editionId: string, reading: Reading): Promise<SetReadingAnswer> {
    const response = await fetch(
      `${this.baseUrl}/api/v1/me/readings/${encodeURIComponent(editionId)}`,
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

  async list(state: "READING" | "TO_READ"): Promise<Edition[]> {
    const query = new URLSearchParams({ state }).toString();
    const body = await this.bodyAt<EditionResponse[]>(
      `${this.baseUrl}/api/v1/me/readings?${query}`,
    );
    return body.map(editionOf);
  }

  private async bodyAt<Body>(address: string): Promise<Body> {
    const response = await fetch(address, {
      headers: { Accept: "application/json, application/problem+json" },
    });
    if (response.status !== 200) {
      throw Error(`The readings answered ${response.status}`);
    }
    return (await response.json()) as Body;
  }
}
