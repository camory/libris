import type { Copy } from "./Copy";
import {
  authorsInOrder,
  type Contribution,
  type Kind,
  type SeriesEntry,
} from "./EditionPreview";
import { nameOrder } from "./nameOrder";
import { runsOf, type Run } from "./Run";

export interface Edition {
  id: string;
  isbn13: string | null;
  kind: Kind;
  title: string;
  subtitle: string | null;
  authors: Contribution[];
  series: SeriesEntry | null;
  collection: string | null;
  publisher: string | null;
  publicationYear: number | null;
  language: string | null;
  pageCount: number | null;
  summary: string | null;
  coverUrl: string | null;
  copies: Copy[];
}

export function booksInOrder(books: Edition[], locale: string): Edition[] {
  const byTitle = nameOrder(locale);
  return [...books].sort((a, b) => byTome(a, b) || byTitle(a.title, b.title));
}

export type BookOrGap = { book: Edition } | { gap: Run };

export function booksAndGapsInOrder(
  books: Edition[],
  locale: string,
): BookOrGap[] {
  const gapBefore = new Map(
    runsOf(books).missing.map((gap) => [gap.last + 1, gap]),
  );
  return booksInOrder(books, locale).flatMap((book) => {
    const gap = gapBefore.get(tomeOf(book));
    gapBefore.delete(tomeOf(book));
    return gap === undefined ? [{ book }] : [{ gap }, { book }];
  });
}

export function publishersOf(books: Edition[], locale: string): string[] {
  const byName = nameOrder(locale);
  const spelled = firstSpelling(byName);
  const publishers = booksInOrder(books, locale)
    .map(({ publisher }) => publisher)
    .filter((publisher) => publisher !== null)
    .map(spelled);
  return [...new Set(publishers)].sort(byName);
}

export function authorsOf(books: Edition[], locale: string): string[] {
  const spelled = firstSpelling(nameOrder(locale));
  return authorsInOrder(
    booksInOrder(books, locale)
      .flatMap(({ authors }) => authors)
      .map(({ name, role }) => ({ name: spelled(name), role })),
    locale,
  )
    .filter(({ roles }) => roles.some((role) => role !== "TRANSLATOR"))
    .map(({ name }) => name);
}

function firstSpelling(
  byName: (a: string, b: string) => number,
): (name: string) => string {
  const spellings: string[] = [];
  return (name) => {
    const spelling = spellings.find((each) => byName(each, name) === 0);
    if (spelling !== undefined) {
      return spelling;
    }
    spellings.push(name);
    return name;
  };
}

function byTome(a: Edition, b: Edition): number {
  if (tomeOf(a) === tomeOf(b)) {
    return 0;
  }
  return tomeOf(a) - tomeOf(b);
}

function tomeOf(book: Edition): number {
  return book.series?.volumeNumber ?? Infinity;
}
