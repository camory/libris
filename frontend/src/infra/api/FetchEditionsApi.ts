import type {
  EditionDetails,
  EditionsApi,
  SaveAnswer,
} from "../../application/EditionsApi";
import { editionOf, type EditionResponse } from "./editionOf";
import { problemOf, validationOrNotFound } from "./problemOf";

export class FetchEditionsApi implements EditionsApi {
  constructor(private readonly baseUrl: string) {}

  async save(id: string, edition: EditionDetails): Promise<SaveAnswer> {
    const response = await fetch(
      `${this.baseUrl}/api/v1/editions/${encodeURIComponent(id)}`,
      {
        method: "PUT",
        headers: {
          Accept: "application/json, application/problem+json",
          "Content-Type": "application/json",
          "X-Requested-With": "XMLHttpRequest",
        },
        body: JSON.stringify(edition),
      },
    );
    if (response.status !== 200)
      return problemOf(response, validationOrNotFound);
    const body = (await response.json()) as EditionResponse;
    return { outcome: "saved", edition: editionOf(body) };
  }
}
