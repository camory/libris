import type { InjectionKey } from "vue";
import type { Copy } from "../domain/Copy";
import type { EditionPreview } from "../domain/EditionPreview";
import type { EditionReadings } from "../domain/Reading";
import type { Tag } from "../domain/Tag";
import type { EditionWishes } from "../domain/Wish";

export type AddAnswer =
  | {
      outcome: "added";
      copy: Copy;
      editionId: string;
      readings: EditionReadings;
      tags: Tag[];
      wishes?: EditionWishes;
    }
  | { outcome: "problem"; type: string };

export interface BookshelfApi {
  add(
    bookshelfId: string,
    edition: EditionPreview<string | null>,
    coverSource?: string | null,
  ): Promise<AddAnswer>;
  addHeld?(bookshelfId: string, editionId: string): Promise<AddAnswer>;
}

export const bookshelfApiKey: InjectionKey<BookshelfApi> =
  Symbol("BookshelfApi");
