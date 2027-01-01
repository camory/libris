import type { InjectionKey } from "vue";
import type { Edition } from "../domain/Edition";
import type { EditionReadings } from "../domain/Reading";
import type { Tag } from "../domain/Tag";
import type { EditionWishes } from "../domain/Wish";

export interface CataloguePage {
  editions: Edition[];
  next: string | null;
}

export type FindEditionAnswer =
  | {
      outcome: "found";
      edition: Edition;
      readings: EditionReadings;
      tags: Tag[];
      wishes?: EditionWishes;
    }
  | { outcome: "problem"; type: string };

export interface CatalogueApi {
  browse(
    after: string | null,
    tag?: string,
    bookshelfId?: string,
  ): Promise<CataloguePage>;
  find(id: string): Promise<FindEditionAnswer>;
  latest(): Promise<Edition[]>;
}

export const catalogueApiKey: InjectionKey<CatalogueApi> =
  Symbol("CatalogueApi");
