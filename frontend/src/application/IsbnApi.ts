import type { InjectionKey } from "vue";
import type { Copy } from "../domain/Copy";
import type { CoverCandidate } from "../domain/Cover";
import type { BookReadings } from "../domain/Reading";
import type { SourceEdition } from "../domain/SourceEdition";
import type { Tag } from "../domain/Tag";

export type IsbnAnswer =
  | {
      outcome: "found";
      id: string | null;
      edition: SourceEdition;
      copies: Copy[];
      covers: CoverCandidate[];
      readings?: BookReadings;
      tags?: Tag[];
    }
  | { outcome: "problem"; type: string };

export interface IsbnApi {
  lookUp(isbn13: string): Promise<IsbnAnswer>;
}

export const isbnApiKey: InjectionKey<IsbnApi> = Symbol("IsbnApi");
