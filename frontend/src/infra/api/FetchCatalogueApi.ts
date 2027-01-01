import type {
  CatalogueApi,
  CataloguePage,
  FindEditionAnswer,
} from "../../application/CatalogueApi";
import type { SearchApi, SearchPage } from "../../application/SearchApi";
import type { Edition } from "../../domain/Edition";
import { editionOf, type EditionResponse } from "./editionOf";
import { problemOf, validationOrNotFound } from "./problemOf";
import { readingsOf, type ReadersViewResponse } from "./readingsOf";
import { wishesOf } from "./wishesOf";

interface CataloguePageResponse {
  editions: EditionResponse[];
  next: string | null;
  near: boolean;
}

interface AnnotatedEditionResponse
  extends EditionResponse, ReadersViewResponse {}

export class FetchCatalogueApi implements CatalogueApi, SearchApi {
  constructor(private readonly baseUrl: string) {}

  async browse(
    after: string | null,
    tag?: string,
    bookshelfId?: string,
  ): Promise<CataloguePage> {
    const parameters = new URLSearchParams();
    if (after !== null) parameters.set("after", after);
    if (tag !== undefined) parameters.set("tag", tag);
    if (bookshelfId !== undefined) parameters.set("bookshelf", bookshelfId);
    const query = parameters.size === 0 ? "" : `?${parameters.toString()}`;
    const body = await this.bodyAt<CataloguePageResponse>(
      `${this.baseUrl}/api/v1/editions${query}`,
    );
    return pageOf(body);
  }

  async search(
    query: string,
    after: string | null,
    bookshelfId?: string,
  ): Promise<SearchPage> {
    const parameters = new URLSearchParams({ q: query });
    if (after !== null) parameters.set("after", after);
    if (bookshelfId !== undefined) parameters.set("bookshelf", bookshelfId);
    const body = await this.bodyAt<CataloguePageResponse>(
      `${this.baseUrl}/api/v1/editions?${parameters.toString()}`,
    );
    return { ...pageOf(body), near: body.near };
  }

  async find(id: string): Promise<FindEditionAnswer> {
    const response = await fetch(
      `${this.baseUrl}/api/v1/editions/${encodeURIComponent(id)}`,
      {
        headers: { Accept: "application/json, application/problem+json" },
      },
    );
    if (response.status !== 200)
      return problemOf(response, validationOrNotFound);
    const body = (await response.json()) as AnnotatedEditionResponse;
    return {
      outcome: "found",
      edition: editionOf(body),
      readings: readingsOf(body),
      tags: body.tags,
      wishes: wishesOf(body),
    };
  }

  async latest(): Promise<Edition[]> {
    const body = await this.bodyAt<EditionResponse[]>(
      `${this.baseUrl}/api/v1/me/latest-editions`,
    );
    return body.map(editionOf);
  }

  private async bodyAt<Body>(address: string): Promise<Body> {
    const response = await fetch(address, {
      headers: { Accept: "application/json, application/problem+json" },
    });
    if (response.status !== 200) {
      throw Error(`The catalogue answered ${response.status}`);
    }
    return (await response.json()) as Body;
  }
}

function pageOf(body: CataloguePageResponse): CataloguePage {
  return { editions: body.editions.map(editionOf), next: body.next };
}
