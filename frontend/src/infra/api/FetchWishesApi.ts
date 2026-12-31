import type {
  WishAnswer,
  WishEditionAnswer,
} from "../../application/WishesApi";
import type { EditionPreview } from "../../domain/EditionPreview";
import { newEditionOf } from "./newEditionOf";
import { problemOf, validationOrNotFound } from "./problemOf";
import {
  wishesOf,
  wishOf,
  type WishesResponse,
  type WishResponse,
} from "./wishesOf";

export class FetchWishesApi {
  constructor(private readonly baseUrl: string) {}

  async wish(editionId: string): Promise<WishAnswer> {
    const response = await fetch(
      `${this.baseUrl}/api/v1/me/wishes/${encodeURIComponent(editionId)}`,
      {
        method: "PUT",
        headers: {
          Accept: "application/json, application/problem+json",
          "X-Requested-With": "XMLHttpRequest",
        },
      },
    );
    if (response.status !== 200)
      return problemOf(response, validationOrNotFound);
    const body = (await response.json()) as WishResponse;
    return { outcome: "wished", wish: wishOf(body) };
  }

  async wishEdition(
    edition: EditionPreview<string | null>,
    coverSource?: string | null,
  ): Promise<WishEditionAnswer> {
    const response = await fetch(`${this.baseUrl}/api/v1/me/wishes`, {
      method: "POST",
      headers: {
        Accept: "application/json, application/problem+json",
        "Content-Type": "application/json",
        "X-Requested-With": "XMLHttpRequest",
      },
      body: JSON.stringify(newEditionOf(edition, coverSource)),
    });
    if (response.status !== 201)
      return problemOf(response, validationOrNotFound);
    const body = (await response.json()) as WishedEditionResponse;
    return {
      outcome: "wished",
      editionId: body.editionId,
      wishes: wishesOf(body),
    };
  }

  async takeBack(editionId: string): Promise<void> {
    const response = await fetch(
      `${this.baseUrl}/api/v1/me/wishes/${encodeURIComponent(editionId)}`,
      {
        method: "DELETE",
        headers: {
          Accept: "application/json, application/problem+json",
          "X-Requested-With": "XMLHttpRequest",
        },
      },
    );
    if (response.status !== 204) {
      throw Error(`The wish taken back answered ${response.status}`);
    }
  }
}

interface WishedEditionResponse extends WishesResponse {
  editionId: string;
}
