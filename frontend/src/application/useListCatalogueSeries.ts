import { ref, type Ref } from "vue";
import type { Series } from "../domain/Series";
import type { SeriesApi } from "./SeriesApi";

export type CatalogueSeriesState =
  | { status: "loading" }
  | { status: "empty"; bookshelfId?: string }
  | { status: "listed"; series: Series[]; bookshelfId?: string }
  | { status: "unavailable" };

export function useListCatalogueSeries(seriesApi: SeriesApi): {
  state: Ref<CatalogueSeriesState>;
  list: (bookshelfId?: string) => Promise<void>;
} {
  const state = ref<CatalogueSeriesState>({ status: "loading" });
  let latest = 0;

  async function list(bookshelfId?: string) {
    const asked = ++latest;
    try {
      const series = await seriesApi.owned(bookshelfId);
      if (asked !== latest) return;
      state.value =
        series.length === 0
          ? { status: "empty", bookshelfId }
          : { status: "listed", series, bookshelfId };
    } catch {
      if (asked !== latest) return;
      state.value = { status: "unavailable" };
    }
  }

  return { state, list };
}
