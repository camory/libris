import { ref, type Ref } from "vue";
import type { Edition } from "../domain/Edition";
import type { CatalogueApi } from "./CatalogueApi";

export type LatestBooksState =
  | { status: "loading" }
  | { status: "listed"; books: Edition[] }
  | { status: "unavailable" };

export function useListLatestBooks(catalogueApi: CatalogueApi): {
  state: Ref<LatestBooksState>;
  list: () => Promise<void>;
} {
  const state = ref<LatestBooksState>({ status: "loading" });

  async function list() {
    try {
      state.value = { status: "listed", books: await catalogueApi.latest() };
    } catch {
      state.value = { status: "unavailable" };
    }
  }

  return { state, list };
}
