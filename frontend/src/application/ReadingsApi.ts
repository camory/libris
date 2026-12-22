import type { InjectionKey } from "vue";
import type { Edition } from "../domain/Edition";
import type { Reading } from "../domain/Reading";

export type SetReadingAnswer =
  | { outcome: "set"; reading: Reading | null }
  | { outcome: "problem"; type: string };

export interface ReadingsApi {
  set(editionId: string, reading: Reading): Promise<SetReadingAnswer>;
  list(state: "READING" | "TO_READ"): Promise<Edition[]>;
}

export const readingsApiKey: InjectionKey<ReadingsApi> = Symbol("ReadingsApi");
