import type { InjectionKey } from "vue";
import type { CurrentReader } from "../domain/CurrentReader";

export interface MeApi {
  currentReader(): Promise<CurrentReader>;
}

export const meApiKey: InjectionKey<MeApi> = Symbol("MeApi");
