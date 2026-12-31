import { ref, type Ref } from "vue";
import type { Edition } from "../domain/Edition";
import type { EditionReadings } from "../domain/Reading";
import type { Tag } from "../domain/Tag";
import type { EditionWishes } from "../domain/Wish";
import type { CatalogueApi, FindEditionAnswer } from "./CatalogueApi";
import { findFailureOf, type FindFailure } from "./FindFailure";

export type FoundEditionState =
  | { status: "loading" }
  | {
      status: "found";
      edition: Edition;
      readings: EditionReadings;
      tags: Tag[];
      wishes?: EditionWishes;
    }
  | FindFailure;

export function useFindCatalogueEdition(catalogueApi: CatalogueApi): {
  state: Ref<FoundEditionState>;
  find: (id: string) => Promise<void>;
  refresh: (id: string) => Promise<void>;
  show: (edition: Edition) => void;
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

  function show(edition: Edition) {
    if (state.value.status !== "found") return;
    state.value = { ...state.value, edition };
  }

  return { state, find, refresh, show };
}

function stateOf(answer: FindEditionAnswer): FoundEditionState {
  if (answer.outcome === "found")
    return {
      status: "found",
      edition: answer.edition,
      readings: answer.readings,
      tags: answer.tags,
      wishes: answer.wishes,
    };
  return findFailureOf(answer.type);
}
