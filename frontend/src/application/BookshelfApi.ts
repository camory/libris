import type { InjectionKey } from "vue";
import type { Copy } from "../domain/Copy";
import type { EditionPreview } from "../domain/EditionPreview";
import type { EditionReadings } from "../domain/Reading";
import type { Tag } from "../domain/Tag";

export type AddAnswer =
  | {
      outcome: "added";
      copy: Copy;
      editionId: string;
      readings: EditionReadings;
      tags: Tag[];
    }
  | { outcome: "problem"; type: string };

export interface BookshelfApi {
  add(
    bookshelfId: string,
    edition: EditionPreview<string | null>,
    coverSource?: string | null,
  ): Promise<AddAnswer>;
}

export const bookshelfApiKey: InjectionKey<BookshelfApi> =
  Symbol("BookshelfApi");
