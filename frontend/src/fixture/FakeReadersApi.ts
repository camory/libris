import type { ReadersApi } from "../application/ReadersApi";
import type { Reader } from "../domain/Reader";

export class FakeReadersApi implements ReadersApi {
  constructor(private readonly readers: Reader[] | Error) {}

  known(): Promise<Reader[]> {
    return this.readers instanceof Error
      ? Promise.reject(this.readers)
      : Promise.resolve([...this.readers]);
  }
}
