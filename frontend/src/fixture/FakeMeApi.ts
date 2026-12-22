import type { MeApi } from "../application/MeApi";
import type { Bookshelf } from "../domain/Bookshelf";
import type { CurrentReader } from "../domain/CurrentReader";

export class FakeMeApi implements MeApi {
  constructor(private reader: CurrentReader) {}

  currentReader(): Promise<CurrentReader> {
    return Promise.resolve(this.reader);
  }

  defaultIs(defaultBookshelf: Bookshelf) {
    this.reader = { ...this.reader, defaultBookshelf };
  }
}
