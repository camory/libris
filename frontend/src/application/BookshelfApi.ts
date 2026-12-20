import type { InjectionKey } from "vue";
import type { Copy } from "../domain/Copy";
import type { BookReadings } from "../domain/Reading";
import type { SourceEdition } from "../domain/SourceEdition";
import type { Tag } from "../domain/Tag";

export type AddAnswer =
  | {
      outcome: "added";
      copy: Copy;
      bookId?: string;
      readings?: BookReadings;
      tags?: Tag[];
    }
  | { outcome: "problem"; type: string };

export interface BookshelfApi {
  add(
    bookshelfId: string,
    edition: SourceEdition,
    coverSource?: string | null,
  ): Promise<AddAnswer>;
}

export const bookshelfApiKey: InjectionKey<BookshelfApi> =
  Symbol("BookshelfApi");
