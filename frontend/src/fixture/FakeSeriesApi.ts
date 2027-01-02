import type { FindSeriesAnswer, SeriesApi } from "../application/SeriesApi";
import type { Series, SeriesNameKinds } from "../domain/Series";

const notFound = { outcome: "problem", type: "/problems/not-found" } as const;

export class FakeSeriesApi implements SeriesApi {
  ownedAsked = 0;
  readonly ownedBookshelves: string[] = [];
  private readonly onBookshelves = new Map<string, Series[]>();

  constructor(
    private readonly series: Series[] | Error | Promise<Series[]>,
    private readonly found: FindSeriesAnswer | Error = new Error(
      "no find in this scenario",
    ),
    seriesNames: string[] | Error = [],
    private readonly seriesNameKinds:
      SeriesNameKinds[] | Error = heldUnderEveryKind(seriesNames),
  ) {}

  onBookshelf(bookshelfId: string, series: Series[]): this {
    this.onBookshelves.set(bookshelfId, [...series]);
    return this;
  }

  owned(bookshelfId?: string): Promise<Series[]> {
    this.ownedAsked++;
    if (bookshelfId !== undefined) {
      this.ownedBookshelves.push(bookshelfId);
      return Promise.resolve([...(this.onBookshelves.get(bookshelfId) ?? [])]);
    }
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

  nameKinds(): Promise<SeriesNameKinds[]> {
    return this.seriesNameKinds instanceof Error
      ? Promise.reject(this.seriesNameKinds)
      : Promise.resolve(
          this.seriesNameKinds.map((one) => ({
            ...one,
            kinds: [...one.kinds],
          })),
        );
  }
}

function heldUnderEveryKind(
  names: string[] | Error,
): SeriesNameKinds[] | Error {
  return names instanceof Error
    ? names
    : names.map((name) => ({ name, kinds: ["BOOK", "BD", "MANGA"] }));
}
