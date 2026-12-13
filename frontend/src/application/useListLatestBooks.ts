import { ref, type Ref } from "vue";
import type { Book } from "../domain/Book";
import type { CatalogueApi } from "./CatalogueApi";

export type LatestBooksState =
  { status: "loading" } | { status: "listed"; books: Book[] };

export function useListLatestBooks(catalogueApi: CatalogueApi): {
  state: Ref<LatestBooksState>;
  list: () => Promise<void>;
} {
  const state = ref<LatestBooksState>({ status: "loading" });

  async function list() {
    state.value = { status: "listed", books: await catalogueApi.latest() };
  }

  return { state, list };
}
