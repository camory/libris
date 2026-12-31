import type {
  WishAnswer,
  WishEditionAnswer,
  WishesApi,
} from "../../application/WishesApi";
import type { EditionPreview } from "../../domain/EditionPreview";
import type { WishedEdition, Wishes } from "../../domain/Wish";
import { editionOf, type EditionResponse } from "./editionOf";
import { newEditionOf } from "./newEditionOf";
import { problemOf, validationOrNotFound } from "./problemOf";
import {
  readerWishOf,
  wishesOf,
  wishOf,
  type ReaderWishResponse,
  type WishesResponse,
  type WishResponse,
} from "./wishesOf";

export class FetchWishesApi implements WishesApi {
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

  async wishes(): Promise<Wishes> {
    const response = await fetch(`${this.baseUrl}/api/v1/wishes`, {
      headers: { Accept: "application/json, application/problem+json" },
    });
    if (response.status !== 200) {
      throw Error(`The wishes answered ${response.status}`);
    }
    const body = (await response.json()) as EveryWishResponse;
    return {
      readers: body.readers.map(({ id, displayName }) => ({ id, displayName })),
      editions: body.editions.map(wishedEditionOf),
    };
  }
}

interface WishedEditionResponse extends WishesResponse {
  editionId: string;
}

interface EveryWishResponse {
  readers: { id: string; displayName: string }[];
  editions: WishedByResponse[];
}

interface WishedByResponse extends EditionResponse {
  wishes: ReaderWishResponse[];
}

function wishedEditionOf(edition: WishedByResponse): WishedEdition {
  return {
    edition: editionOf(edition),
    wishes: edition.wishes.map(readerWishOf),
  };
}
