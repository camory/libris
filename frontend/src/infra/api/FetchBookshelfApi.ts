import type { AddAnswer, BookshelfApi } from "../../application/BookshelfApi";
import type { EditionPreview } from "../../domain/EditionPreview";
import type { Tag } from "../../domain/Tag";
import { copyOf, type CopyResponse } from "./copyOf";
import { problemOf, validationOrNotFound } from "./problemOf";
import { readingsOf, type ReadingsResponse } from "./readingsOf";

interface AddedCopyResponse extends CopyResponse, ReadingsResponse {
  editionId: string;
  tags: Tag[];
}

export class FetchBookshelfApi implements BookshelfApi {
  constructor(private readonly baseUrl: string) {}

  async add(
    bookshelfId: string,
    edition: EditionPreview,
    coverSource?: string | null,
  ): Promise<AddAnswer> {
    const response = await fetch(
      `${this.baseUrl}/api/v1/bookshelves/${bookshelfId}/copies`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json, application/problem+json",
          "X-Requested-With": "XMLHttpRequest",
        },
        body: JSON.stringify({
          isbn13: edition.isbn13,
          kind: edition.kind,
          title: edition.title,
          subtitle: edition.subtitle,
          contributions: edition.contributions,
          series: edition.series,
          collection: edition.collection,
          publisher: edition.publisher,
          publicationYear: edition.publicationYear,
          language: edition.language,
          pageCount: edition.pageCount,
          summary: edition.summary,
          coverSource: coverSource ?? null,
        }),
      },
    );
    if (response.status === 201) {
      const body = (await response.json()) as AddedCopyResponse;
      return {
        outcome: "added",
        copy: copyOf(body),
        editionId: body.editionId,
        readings: readingsOf(body),
        tags: body.tags,
      };
    }
    return problemOf(response, validationOrNotFound);
  }
}
