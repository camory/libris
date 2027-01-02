import type { InjectionKey } from "vue";
import type {
  Series,
  SeriesNameKinds,
  SeriesWithEditions,
} from "../domain/Series";

export type FindSeriesAnswer =
  | { outcome: "found"; series: SeriesWithEditions }
  | { outcome: "problem"; type: string };

export interface SeriesApi {
  owned(bookshelfId?: string): Promise<Series[]>;
  find(id: string): Promise<FindSeriesAnswer>;
  names(): Promise<string[]>;
  nameKinds?(): Promise<SeriesNameKinds[]>;
}

export const seriesApiKey: InjectionKey<SeriesApi> = Symbol("SeriesApi");
