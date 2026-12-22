import { ref, type Ref } from "vue";
import type { Edition } from "../domain/Edition";
import type { CatalogueApi } from "./CatalogueApi";

export type CatalogueState =
  | { status: "loading" }
  | { status: "empty" }
  | { status: "listed"; books: Edition[] }
  | { status: "loadingMore"; books: Edition[] }
  | { status: "unavailable"; books: Edition[] };

export function useBrowseCatalogue(
  catalogueApi: CatalogueApi,
  tag?: string,
): {
  state: Ref<CatalogueState>;
  browse: () => Promise<void>;
} {
  const state = ref<CatalogueState>({ status: "loading" });
  let next: string | null = null;

  async function browse() {
    if (state.value.status === "listed" && next !== null)
      state.value = { status: "loadingMore", books: state.value.books };
    else if (state.value.status !== "loading") return;
    const listed =
      state.value.status === "loadingMore" ? state.value.books : [];
    try {
      const page = await catalogueApi.browse(next, tag);
      next = page.next;
      const books = [...listed, ...page.books];
      state.value =
        books.length === 0 ? { status: "empty" } : { status: "listed", books };
    } catch {
      state.value = { status: "unavailable", books: listed };
    }
  }

  return { state, browse };
}
