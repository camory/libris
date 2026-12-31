import { ref, type Ref } from "vue";
import type { Copy } from "../domain/Copy";
import type { EditionPreview } from "../domain/EditionPreview";
import type { EditionReadings } from "../domain/Reading";
import type { Tag } from "../domain/Tag";
import type { EditionWishes } from "../domain/Wish";
import type { AddAnswer, BookshelfApi } from "./BookshelfApi";
import type { MeApi } from "./MeApi";

export type AddState =
  | { status: "ready" }
  | { status: "adding" }
  | {
      status: "added";
      copy: Copy;
      editionId: string;
      readings: EditionReadings;
      tags: Tag[];
      wishes?: EditionWishes;
    }
  | { status: "notAdded" };

export function useAddCopyToBookshelf(
  meApi: MeApi,
  bookshelfApi: BookshelfApi,
): {
  state: Ref<AddState>;
  add: (
    edition: EditionPreview<string | null>,
    coverSource: string | null,
  ) => Promise<void>;
} {
  const state = ref<AddState>({ status: "ready" });

  async function add(
    edition: EditionPreview<string | null>,
    coverSource: string | null,
  ) {
    state.value = { status: "adding" };
    try {
      const reader = await meApi.currentReader();
      state.value = addStateOf(
        await bookshelfApi.add(
          reader.defaultBookshelf.id,
          edition,
          coverSource,
        ),
      );
    } catch {
      state.value = { status: "notAdded" };
    }
  }

  return { state, add };
}

export function addStateOf(answer: AddAnswer): AddState {
  if (answer.outcome !== "added") return { status: "notAdded" };
  return {
    status: "added",
    copy: answer.copy,
    editionId: answer.editionId,
    readings: answer.readings,
    tags: answer.tags,
    wishes: answer.wishes,
  };
}
