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
  contributions: Contribution[];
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

export function editionsInOrder(
  editions: Edition[],
  locale: string,
): Edition[] {
  const byTitle = nameOrder(locale);
  return [...editions].sort(
    (a, b) => byTome(a, b) || byTitle(a.title, b.title),
  );
}

export type EditionOrGap = { edition: Edition } | { gap: Run };

export function editionsAndGapsInOrder(
  editions: Edition[],
  locale: string,
): EditionOrGap[] {
  const gapBefore = new Map(
    runsOf(editions).missing.map((gap) => [gap.last + 1, gap]),
  );
  return editionsInOrder(editions, locale).flatMap((edition) => {
    const gap = gapBefore.get(tomeOf(edition));
    gapBefore.delete(tomeOf(edition));
    return gap === undefined ? [{ edition }] : [{ gap }, { edition }];
  });
}

export function publishersOf(editions: Edition[], locale: string): string[] {
  const byName = nameOrder(locale);
  const spelled = firstSpelling(byName);
  const publishers = editionsInOrder(editions, locale)
    .map(({ publisher }) => publisher)
    .filter((publisher) => publisher !== null)
    .map(spelled);
  return [...new Set(publishers)].sort(byName);
}

export function authorsOf(editions: Edition[], locale: string): string[] {
  const spelled = firstSpelling(nameOrder(locale));
  return authorsInOrder(
    editionsInOrder(editions, locale)
      .flatMap(({ contributions }) => contributions)
      .map(({ name, role }) => ({ name: spelled(name), role })),
    locale,
  )
    .filter(({ roles }) => roles.some((role) => role !== "TRANSLATOR"))
    .map(({ name }) => name);
}

export function isTitledAsItsSeries(edition: Edition, locale: string): boolean {
  const series = edition.series;
  return series !== null && nameOrder(locale)(series.name, edition.title) === 0;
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

function tomeOf(edition: Edition): number {
  return edition.series?.volumeNumber ?? Infinity;
}
