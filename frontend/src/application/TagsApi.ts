import type { InjectionKey } from "vue";
import type { Tag } from "../domain/Tag";

export type SetTagsAnswer =
  { outcome: "set"; tags: Tag[] } | { outcome: "problem"; type: string };

export interface TagsApi {
  set(editionId: string, names: string[]): Promise<SetTagsAnswer>;
  names(): Promise<string[]>;
}

export const tagsApiKey: InjectionKey<TagsApi> = Symbol("TagsApi");
