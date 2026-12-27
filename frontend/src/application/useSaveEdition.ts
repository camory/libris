import { ref, type Ref } from "vue";
import type { Edition } from "../domain/Edition";
import type { EditionPreview } from "../domain/EditionPreview";
import type { EditionDetails, EditionsApi } from "./EditionsApi";

export type SaveState =
  | { status: "ready" }
  | { status: "saving" }
  | { status: "saved"; edition: Edition }
  | { status: "notSaved" };

export function useSaveEdition(editionsApi: EditionsApi): {
  state: Ref<SaveState>;
  save: (id: string, edition: EditionPreview<string | null>) => Promise<void>;
  reset: () => void;
} {
  const state = ref<SaveState>({ status: "ready" });

  async function save(id: string, edition: EditionPreview<string | null>) {
    state.value = { status: "saving" };
    try {
      const answer = await editionsApi.save(id, detailsOf(edition));
      state.value =
        answer.outcome === "saved"
          ? { status: "saved", edition: answer.edition }
          : { status: "notSaved" };
    } catch {
      state.value = { status: "notSaved" };
    }
  }

  function reset() {
    state.value = { status: "ready" };
  }

  return { state, save, reset };
}

function detailsOf(edition: EditionPreview<string | null>): EditionDetails {
  const details = { ...edition };
  Reflect.deleteProperty(details, "isbn13");
  return details;
}
