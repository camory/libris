import type { FindSeriesAnswer, SeriesApi } from "../application/SeriesApi";
import type { Series } from "../domain/Series";

const notFound = { outcome: "problem", type: "/problems/not-found" } as const;

export class FakeSeriesApi implements SeriesApi {
  ownedAsked = 0;

  constructor(
    private readonly series: Series[] | Error | Promise<Series[]>,
    private readonly found: FindSeriesAnswer | Error = new Error(
      "no find in this scenario",
    ),
    private readonly seriesNames: string[] | Error = [],
  ) {}

  owned(): Promise<Series[]> {
    this.ownedAsked++;
    if (this.series instanceof Error) return Promise.reject(this.series);
    if (this.series instanceof Promise) return this.series;
    return Promise.resolve([...this.series]);
  }

  find(id: string): Promise<FindSeriesAnswer> {
    if (this.found instanceof Error) return Promise.reject(this.found);
    if (this.found.outcome === "problem") return Promise.resolve(this.found);
    if (this.found.series.id !== id) return Promise.resolve(notFound);
    return Promise.resolve({
      outcome: "found",
      series: {
        ...this.found.series,
        editions: [...this.found.series.editions],
      },
    });
  }

  names(): Promise<string[]> {
    return this.seriesNames instanceof Error
      ? Promise.reject(this.seriesNames)
      : Promise.resolve([...this.seriesNames]);
  }
}
