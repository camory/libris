import type { IsbnApi, IsbnAnswer } from "../../application/IsbnApi";
import type { ContributionRole, Kind } from "../../domain/EditionPreview";
import { copyOf, type CopyResponse } from "./copyOf";
import { problemOf } from "./problemOf";
import { readingsOf, type ReadersViewResponse } from "./readingsOf";
import { wishesOf } from "./wishesOf";

interface IsbnLookupResponse extends ReadersViewResponse {
  id: string | null;
  isbn13: string;
  kind: Kind;
  title: string;
  subtitle: string | null;
  contributions: { name: string; role: ContributionRole }[];
  series: { name: string; volumeNumber: number | null } | null;
  collection: string | null;
  publisher: string | null;
  publicationYear: number | null;
  language: string | null;
  pageCount: number | null;
  summary: string | null;
  copies: CopyResponse[];
  covers: { source: string; url: string }[];
}

const problems = new Map([
  [400, "/problems/validation"],
  [404, "/problems/not-found"],
  [503, "/problems/sources-unavailable"],
]);

export class FetchIsbnApi implements IsbnApi {
  constructor(
    private readonly baseUrl: string,
    private readonly onUnauthenticated: () => void,
  ) {}

  async lookUp(isbn13: string): Promise<IsbnAnswer> {
    const response = await fetch(`${this.baseUrl}/api/v1/isbn/${isbn13}`, {
      headers: { Accept: "application/json, application/problem+json" },
    });
    if (response.status === 401) {
      this.onUnauthenticated();
      throw new Error("The session has expired");
    }
    if (response.status === 200) {
      const body = (await response.json()) as IsbnLookupResponse;
      return {
        outcome: "found",
        id: body.id,
        edition: {
          isbn13: body.isbn13,
          kind: body.kind,
          title: body.title,
          subtitle: body.subtitle,
          contributions: body.contributions,
          series: body.series,
          collection: body.collection,
          publisher: body.publisher,
          publicationYear: body.publicationYear,
          language: body.language,
          pageCount: body.pageCount,
          summary: body.summary,
        },
        copies: body.copies.map(copyOf),
        covers: body.covers.map((cover) => ({
          source: cover.source,
          url: cover.url,
        })),
        readings: readingsOf(body),
        tags: body.tags,
        wishes: wishesOf(body),
      };
    }
    return problemOf(response, problems);
  }
}
