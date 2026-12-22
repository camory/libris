import type { ReadersApi } from "../../application/ReadersApi";
import type { Reader } from "../../domain/Reader";

interface ReaderResponse {
  id: string;
  displayName: string;
}

export class FetchReadersApi implements ReadersApi {
  constructor(private readonly baseUrl: string) {}

  async known(): Promise<Reader[]> {
    const response = await fetch(`${this.baseUrl}/api/v1/readers`, {
      headers: { Accept: "application/json, application/problem+json" },
    });
    if (response.status !== 200) {
      throw Error(`The readers answered ${response.status}`);
    }
    const body = (await response.json()) as ReaderResponse[];
    return body.map((reader) => ({
      id: reader.id,
      displayName: reader.displayName,
    }));
  }
}
