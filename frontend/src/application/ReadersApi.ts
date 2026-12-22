import type { InjectionKey } from "vue";
import type { Reader } from "../domain/Reader";

export interface ReadersApi {
  known(): Promise<Reader[]>;
}

export const readersApiKey: InjectionKey<ReadersApi> = Symbol("ReadersApi");
