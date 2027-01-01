import type {
  CatalogueApi,
  CataloguePage,
  FindEditionAnswer,
} from "../application/CatalogueApi";
import type { Edition } from "../domain/Edition";
import { FakeReadingsApi } from "./FakeReadingsApi";
import { FakeTagsApi } from "./FakeTagsApi";
import type { FakeWishesApi } from "./FakeWishesApi";

export type FindGiven =
  { outcome: "found"; edition: Edition } | { outcome: "problem"; type: string };

const notFound = { outcome: "problem", type: "/problems/not-found" } as const;

export class FakeCatalogueApi implements CatalogueApi {
  readonly asked: (string | null)[] = [];
  readonly askedBookshelves: string[] = [];
  private readonly later = new Map<string, Promise<CataloguePage>>();
  private readonly finds: (FindGiven | Error)[];
  private readonly foundTimes = new Map<string, number>();
  private latestEditions: Edition[] = [];
  private latestAnswer = true;

  constructor(
    private readonly pages: (CataloguePage | Error)[],
    found: FindGiven | Error | (FindGiven | Error)[] = new Error(
      "no find in this scenario",
    ),
    private readonly readings = new FakeReadingsApi(),
    private readonly tags = new FakeTagsApi(),
    private readonly wishes?: FakeWishesApi,
  ) {
    this.finds = Array.isArray(found) ? [...found] : [found];
  }

  latestAre(editions: Edition[]): this {
    this.latestEditions = [...editions];
    return this;
  }

  latestDoNotAnswer(): this {
    this.latestAnswer = false;
    return this;
  }

  bookshelfAnswers(bookshelfId: string, page: Promise<CataloguePage>): this {
    this.later.set(bookshelfId, page);
    return this;
  }

  browse(
    after: string | null,
    tag?: string,
    bookshelfId?: string,
  ): Promise<CataloguePage> {
    this.asked.push(after);
    if (bookshelfId !== undefined) {
      this.askedBookshelves.push(bookshelfId);
      return (
        this.later.get(bookshelfId) ??
        Promise.resolve({ editions: this.heldOn(bookshelfId), next: null })
      );
    }
    if (tag !== undefined)
      return Promise.resolve({ editions: this.carrying(tag), next: null });
    const page = this.pages.length > 1 ? this.pages.shift() : this.pages.at(0);
    if (page === undefined) return Promise.reject(Error("No page left"));
    return page instanceof Error ? Promise.reject(page) : Promise.resolve(page);
  }

  private heldOn(bookshelfId: string): Edition[] {
    return this.pages
      .flatMap((page) => (page instanceof Error ? [] : page.editions))
      .filter((edition) =>
        edition.copies.some(({ bookshelf }) => bookshelf.id === bookshelfId),
      );
  }

  private carrying(tag: string): Edition[] {
    return this.pages
      .flatMap((page) => (page instanceof Error ? [] : page.editions))
      .filter((edition) =>
        this.tags.keptOf(edition.id).some(({ name }) => name === tag),
      );
  }

  find(id: string): Promise<FindEditionAnswer> {
    const found = this.nextFindOf(id);
    if (found === undefined) return Promise.resolve(notFound);
    if (found instanceof Error) return Promise.reject(found);
    if (found.outcome === "problem") return Promise.resolve(found);
    return Promise.resolve({
      outcome: "found",
      edition: { ...found.edition, copies: [...found.edition.copies] },
      readings: this.readings.keptOf(id),
      tags: this.tags.keptOf(id),
      ...(this.wishes && { wishes: this.wishes.keptOf(id) }),
    });
  }

  latest(): Promise<Edition[]> {
    if (!this.latestAnswer)
      return Promise.reject(new TypeError("Failed to fetch"));
    return Promise.resolve([...this.latestEditions]);
  }

  private nextFindOf(id: string): FindGiven | Error | undefined {
    const concerning = this.finds.filter(
      (found) =>
        found instanceof Error ||
        found.outcome === "problem" ||
        found.edition.id === id,
    );
    const times = this.foundTimes.get(id) ?? 0;
    this.foundTimes.set(id, times + 1);
    return concerning.at(Math.min(times, concerning.length - 1));
  }
}
