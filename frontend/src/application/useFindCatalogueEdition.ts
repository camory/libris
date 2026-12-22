import { ref, type Ref } from "vue";
import type { Edition } from "../domain/Edition";
import type { EditionReadings } from "../domain/Reading";
import type { Tag } from "../domain/Tag";
import type { CatalogueApi, FindBookAnswer } from "./CatalogueApi";
import { findFailureOf, type FindFailure } from "./FindFailure";

export type FoundEditionState =
  | { status: "loading" }
  | { status: "found"; book: Edition; readings: EditionReadings; tags: Tag[] }
  | FindFailure;

export function useFindCatalogueEdition(catalogueApi: CatalogueApi): {
  state: Ref<FoundEditionState>;
  find: (id: string) => Promise<void>;
  refresh: (id: string) => Promise<void>;
  show: (book: Edition) => void;
} {
  const state = ref<FoundEditionState>({ status: "loading" });

  async function find(id: string) {
    state.value = { status: "loading" };
    await refresh(id);
  }

  async function refresh(id: string) {
    try {
      state.value = stateOf(await catalogueApi.find(id));
    } catch {
      state.value = { status: "unavailable" };
    }
  }

  function show(book: Edition) {
    if (state.value.status !== "found") return;
    state.value = { ...state.value, book };
  }

  return { state, find, refresh, show };
}

function stateOf(answer: FindBookAnswer): FoundEditionState {
  if (answer.outcome === "found")
    return {
      status: "found",
      book: answer.book,
      readings: answer.readings,
      tags: answer.tags,
    };
  return findFailureOf(answer.type);
}
