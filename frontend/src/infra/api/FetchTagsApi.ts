import type { SetTagsAnswer, TagsApi } from "../../application/TagsApi";
import type { Tag } from "../../domain/Tag";
import { problemOf, validationOrNotFound } from "./problemOf";

export class FetchTagsApi implements TagsApi {
  constructor(private readonly baseUrl: string) {}

  async set(editionId: string, names: string[]): Promise<SetTagsAnswer> {
    const response = await fetch(
      `${this.baseUrl}/api/v1/me/tags/${encodeURIComponent(editionId)}`,
      {
        method: "PUT",
        headers: {
          Accept: "application/json, application/problem+json",
          "Content-Type": "application/json",
          "X-Requested-With": "XMLHttpRequest",
        },
        body: JSON.stringify(names),
      },
    );
    if (response.status !== 200)
      return problemOf(response, validationOrNotFound);
    return { outcome: "set", tags: (await response.json()) as Tag[] };
  }

  async names(): Promise<string[]> {
    const response = await fetch(`${this.baseUrl}/api/v1/tag-names`, {
      headers: { Accept: "application/json, application/problem+json" },
    });
    if (response.status !== 200) {
      throw Error(`The tag names answered ${response.status}`);
    }
    return (await response.json()) as string[];
  }
}
