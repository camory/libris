import { ref, type Ref } from "vue";
import type { Edition } from "../domain/Edition";
import type { CatalogueApi } from "./CatalogueApi";

export type LatestEditionsState =
  | { status: "loading" }
  | { status: "listed"; editions: Edition[] }
  | { status: "unavailable" };

export function useListLatestEditions(catalogueApi: CatalogueApi): {
  state: Ref<LatestEditionsState>;
  list: () => Promise<void>;
} {
  const state = ref<LatestEditionsState>({ status: "loading" });

  async function list() {
    try {
      state.value = { status: "listed", editions: await catalogueApi.latest() };
    } catch {
      state.value = { status: "unavailable" };
    }
  }

  return { state, list };
}
