import type {
  BookPage,
  CatalogueApi,
  FindBookAnswer,
} from "../application/CatalogueApi";
import type { Book } from "../domain/Book";
import { FakeReadingsApi } from "./FakeReadingsApi";
import { FakeTagsApi } from "./FakeTagsApi";

export type FindGiven =
  { outcome: "found"; book: Book } | { outcome: "problem"; type: string };

const notFound = { outcome: "problem", type: "/problems/not-found" } as const;

export class FakeCatalogueApi implements CatalogueApi {
  readonly asked: (string | null)[] = [];
  private readonly finds: (FindGiven | Error)[];

  constructor(
    private readonly pages: (BookPage | Error)[],
    found: FindGiven | Error | (FindGiven | Error)[] = new Error(
      "no find in this scenario",
    ),
    private readonly readings = new FakeReadingsApi(),
    private readonly tags = new FakeTagsApi(),
  ) {
    this.finds = Array.isArray(found) ? [...found] : [found];
  }

  browse(after: string | null, tag?: string): Promise<BookPage> {
    this.asked.push(after);
    if (tag !== undefined)
      return Promise.resolve({ books: this.carrying(tag), next: null });
    const page = this.pages.length > 1 ? this.pages.shift() : this.pages.at(0);
    if (page === undefined) return Promise.reject(Error("No page left"));
    return page instanceof Error ? Promise.reject(page) : Promise.resolve(page);
  }

  private carrying(tag: string): Book[] {
    return this.pages
      .flatMap((page) => (page instanceof Error ? [] : page.books))
      .filter((book) =>
        this.tags.keptOf(book.id).some(({ name }) => name === tag),
      );
  }

  find(id: string): Promise<FindBookAnswer> {
    const found = this.finds.length > 1 ? this.finds.shift() : this.finds.at(0);
    if (found === undefined) return Promise.reject(Error("No find left"));
    if (found instanceof Error) return Promise.reject(found);
    if (found.outcome === "problem") return Promise.resolve(found);
    if (found.book.id !== id) return Promise.resolve(notFound);
    return Promise.resolve({
      outcome: "found",
      book: { ...found.book, copies: [...found.book.copies] },
      readings: this.readings.keptOf(id),
      tags: this.tags.keptOf(id),
    });
  }
}
