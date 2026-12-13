import type { InjectionKey } from "vue";
import type { Book } from "../domain/Book";
import type { BookReadings } from "../domain/Reading";
import type { Tag } from "../domain/Tag";

export interface BookPage {
  books: Book[];
  next: string | null;
}

export type FindBookAnswer =
  | { outcome: "found"; book: Book; readings: BookReadings; tags: Tag[] }
  | { outcome: "problem"; type: string };

export interface CatalogueApi {
  browse(after: string | null, tag?: string): Promise<BookPage>;
  find(id: string): Promise<FindBookAnswer>;
  latest(): Promise<Book[]>;
}

export const catalogueApiKey: InjectionKey<CatalogueApi> =
  Symbol("CatalogueApi");
