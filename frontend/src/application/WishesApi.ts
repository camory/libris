import type { InjectionKey } from "vue";
import type { EditionPreview } from "../domain/EditionPreview";
import type { EditionWishes, Wish, Wishes } from "../domain/Wish";

export type WishAnswer =
  { outcome: "wished"; wish: Wish } | { outcome: "problem"; type: string };

export type WishEditionAnswer =
  | { outcome: "wished"; editionId: string; wishes: EditionWishes }
  | { outcome: "problem"; type: string };

export interface WishesApi {
  wish(editionId: string): Promise<WishAnswer>;
  wishEdition(
    edition: EditionPreview<string | null>,
    coverSource?: string | null,
  ): Promise<WishEditionAnswer>;
  takeBack(editionId: string): Promise<void>;
  wishes(): Promise<Wishes>;
}

export const wishesApiKey: InjectionKey<WishesApi> = Symbol("WishesApi");
