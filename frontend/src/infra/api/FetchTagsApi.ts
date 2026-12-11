import type { SetTagsAnswer, TagsApi } from "../../application/TagsApi";
import type { Tag } from "../../domain/Tag";

export class FetchTagsApi implements TagsApi {
  constructor(private readonly baseUrl: string) {}

  async set(bookId: string, names: string[]): Promise<SetTagsAnswer> {
    const response = await fetch(
      `${this.baseUrl}/api/v1/me/tags/${encodeURIComponent(bookId)}`,
      {
        method: "PUT",
        headers: {
          Accept: "application/json, application/problem+json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify(names),
      },
    );
    return { outcome: "set", tags: (await response.json()) as Tag[] };
  }

  names(): Promise<string[]> {
    return Promise.resolve([]);
  }
}
