import type { InjectionKey } from "vue";
import type { CataloguePage } from "./CatalogueApi";

export interface SearchPage extends CataloguePage {
  near: boolean;
}

export interface SearchApi {
  search(
    query: string,
    after: string | null,
    bookshelfId?: string,
  ): Promise<SearchPage>;
}

export const searchApiKey: InjectionKey<SearchApi> = Symbol("SearchApi");
