import type { FindSeriesAnswer, SeriesApi } from "../../application/SeriesApi";
import type { Kind } from "../../domain/EditionPreview";
import type { Series, SeriesNameKinds } from "../../domain/Series";
import { editionOf, type EditionResponse } from "./editionOf";
import { problemOf, validationOrNotFound } from "./problemOf";

interface SeriesResponse {
  id: string;
  name: string;
  editionCount: number;
  coverUrl: string | null;
  kind: Kind;
  sharesName: boolean;
}

interface SeriesWithEditionsResponse extends SeriesResponse {
  editions: EditionResponse[];
}

interface SeriesNameKindsResponse {
  name: string;
  kinds: Kind[];
}

export class FetchSeriesApi implements SeriesApi {
  constructor(private readonly baseUrl: string) {}

  async owned(bookshelfId?: string): Promise<Series[]> {
    const parameters = new URLSearchParams();
    if (bookshelfId !== undefined) parameters.set("bookshelf", bookshelfId);
    const query = parameters.size === 0 ? "" : `?${parameters.toString()}`;
    const response = await fetch(`${this.baseUrl}/api/v1/series${query}`, {
      headers: { Accept: "application/json, application/problem+json" },
    });
    if (response.status !== 200) {
      throw Error(`The series answered ${response.status}`);
    }
    const body = (await response.json()) as SeriesResponse[];
    return body.map(seriesOf);
  }

  async find(id: string): Promise<FindSeriesAnswer> {
    const response = await fetch(
      `${this.baseUrl}/api/v1/series/${encodeURIComponent(id)}`,
      {
        headers: { Accept: "application/json, application/problem+json" },
      },
    );
    if (response.status !== 200)
      return problemOf(response, validationOrNotFound);
    const body = (await response.json()) as SeriesWithEditionsResponse;
    return {
      outcome: "found",
      series: { ...seriesOf(body), editions: body.editions.map(editionOf) },
    };
  }

  async names(): Promise<string[]> {
    const response = await fetch(`${this.baseUrl}/api/v1/series-names`, {
      headers: { Accept: "application/json, application/problem+json" },
    });
    if (response.status !== 200) {
      throw Error(`The series names answered ${response.status}`);
    }
    return (await response.json()) as string[];
  }

  async nameKinds(): Promise<SeriesNameKinds[]> {
    const response = await fetch(`${this.baseUrl}/api/v1/series-name-kinds`, {
      headers: { Accept: "application/json, application/problem+json" },
    });
    if (response.status !== 200) {
      throw Error(`The series names answered ${response.status}`);
    }
    const body = (await response.json()) as SeriesNameKindsResponse[];
    return body.map(({ name, kinds }) => ({ name, kinds }));
  }
}

function seriesOf(series: SeriesResponse): Series {
  return {
    id: series.id,
    name: series.name,
    editionCount: series.editionCount,
    coverUrl: series.coverUrl,
    kind: series.kind,
    sharesName: series.sharesName,
  };
}
