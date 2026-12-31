import type { AddAnswer, BookshelfApi } from "../../application/BookshelfApi";
import type { EditionPreview } from "../../domain/EditionPreview";
import { copyOf, type CopyResponse } from "./copyOf";
import { newEditionOf } from "./newEditionOf";
import { problemOf, validationOrNotFound } from "./problemOf";
import { readingsOf, type ReadersViewResponse } from "./readingsOf";
import { wishesOf } from "./wishesOf";

interface AddedCopyResponse extends CopyResponse, ReadersViewResponse {
  editionId: string;
}

export class FetchBookshelfApi implements BookshelfApi {
  constructor(private readonly baseUrl: string) {}

  async add(
    bookshelfId: string,
    edition: EditionPreview<string | null>,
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
        body: JSON.stringify(newEditionOf(edition, coverSource)),
      },
    );
    if (response.status === 201) return addedOf(response);
    return problemOf(response, validationOrNotFound);
  }

  async addHeld(bookshelfId: string, editionId: string): Promise<AddAnswer> {
    const response = await fetch(
      `${this.baseUrl}/api/v1/bookshelves/${bookshelfId}/editions/${encodeURIComponent(editionId)}/copies`,
      {
        method: "POST",
        headers: {
          Accept: "application/json, application/problem+json",
          "X-Requested-With": "XMLHttpRequest",
        },
      },
    );
    if (response.status === 201) return addedOf(response);
    return problemOf(response, validationOrNotFound);
  }
}

async function addedOf(response: Response): Promise<AddAnswer> {
  const body = (await response.json()) as AddedCopyResponse;
  return {
    outcome: "added",
    copy: copyOf(body),
    editionId: body.editionId,
    readings: readingsOf(body),
    tags: body.tags,
    wishes: wishesOf(body),
  };
}
