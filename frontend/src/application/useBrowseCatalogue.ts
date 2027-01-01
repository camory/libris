import { ref, type Ref } from "vue";
import type { Edition } from "../domain/Edition";
import type { CatalogueApi } from "./CatalogueApi";

export type CatalogueState =
  | { status: "loading" }
  | { status: "empty" }
  | { status: "listed"; editions: Edition[] }
  | { status: "loadingMore"; editions: Edition[] }
  | { status: "unavailable"; editions: Edition[] };

export function useBrowseCatalogue(
  catalogueApi: CatalogueApi,
  tag?: string,
): {
  state: Ref<CatalogueState>;
  browse: () => Promise<void>;
  narrowTo: (bookshelfId: string | undefined) => Promise<void>;
} {
  const state = ref<CatalogueState>({ status: "loading" });
  let narrowedTo: string | undefined;
  let next: string | null = null;

  async function browse() {
    if (state.value.status === "listed" && next !== null)
      state.value = { status: "loadingMore", editions: state.value.editions };
    else if (state.value.status !== "loading") return;
    const listed =
      state.value.status === "loadingMore" ? state.value.editions : [];
    await ask(listed);
  }

  async function narrowTo(bookshelfId: string | undefined) {
    narrowedTo = bookshelfId;
    next = null;
    if (state.value.status === "loadingMore")
      state.value = { status: "listed", editions: state.value.editions };
    await ask([]);
  }

  async function ask(listed: Edition[]) {
    try {
      const page = await catalogueApi.browse(next, tag, narrowedTo);
      next = page.next;
      const editions = [...listed, ...page.editions];
      state.value =
        editions.length === 0
          ? { status: "empty" }
          : { status: "listed", editions };
    } catch {
      state.value = { status: "unavailable", editions: listed };
    }
  }

  return { state, browse, narrowTo };
}
