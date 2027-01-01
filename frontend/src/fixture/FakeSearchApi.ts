import type { SearchApi, SearchPage } from "../application/SearchApi";

type SearchAnswer = SearchPage | Error | Promise<SearchPage>;

export class FakeSearchApi implements SearchApi {
  readonly asked: {
    query: string;
    after: string | null;
    bookshelfId?: string;
  }[] = [];
  private readonly answers: Map<string, SearchAnswer[]>;

  constructor(answers: Record<string, SearchAnswer[]> = {}) {
    this.answers = new Map(
      Object.entries(answers).map(([query, pages]) => [query, [...pages]]),
    );
  }

  search(
    query: string,
    after: string | null,
    bookshelfId?: string,
  ): Promise<SearchPage> {
    this.asked.push(
      bookshelfId === undefined
        ? { query, after }
        : { query, after, bookshelfId },
    );
    const answer = this.answers.get(query)?.shift();
    if (answer === undefined)
      return Promise.reject(Error(`No answer left to ${query}`));
    if (bookshelfId !== undefined && !(answer instanceof Error))
      return Promise.resolve(answer).then((page) => ({
        ...page,
        editions: page.editions.filter((edition) =>
          edition.copies.some(({ bookshelf }) => bookshelf.id === bookshelfId),
        ),
      }));
    return answer instanceof Error
      ? Promise.reject(answer)
      : Promise.resolve(answer);
  }
}
