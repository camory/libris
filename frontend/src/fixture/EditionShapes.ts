import { expect } from "vitest";

export const aStringOrNull = expect.toSatisfy(
  (value: unknown) => value === null || typeof value === "string",
  "a string or null",
);

export const aNumberOrNull = expect.toSatisfy(
  (value: unknown) => value === null || typeof value === "number",
  "a number or null",
);

export const aKind = expect.toSatisfy(
  (value: unknown) => ["BOOK", "BD", "MANGA"].includes(value as string),
  "one of the kinds the API answers",
);

export const aKindOrNull = expect.toSatisfy(
  (value: unknown) =>
    value === null || ["BOOK", "BD", "MANGA"].includes(value as string),
  "one of the kinds the API answers or null",
);

export const contributionsWithNameAndRole = expect.toSatisfy(
  (value: unknown) =>
    Array.isArray(value) &&
    value.every(
      (contribution) =>
        typeof contribution.name === "string" &&
        ["WRITER", "ARTIST", "COLOURIST", "TRANSLATOR"].includes(
          contribution.role,
        ),
    ),
  "contributions with a name and a role",
);

export const candidatesWithSourceAndUrl = expect.toSatisfy(
  (value: unknown) =>
    Array.isArray(value) &&
    value.every(
      (candidate) =>
        typeof candidate.source === "string" &&
        typeof candidate.url === "string",
    ),
  "cover candidates with a source and a url",
);

export const aSeriesOrNull = expect.toSatisfy((value: unknown) => {
  if (value === null) {
    return true;
  }
  const series = value as { name: unknown; volumeNumber: unknown };
  return (
    typeof series.name === "string" &&
    (series.volumeNumber === null || typeof series.volumeNumber === "number")
  );
}, "a series or null");

export const copiesWithIdAndReaderBookshelf = expect.toSatisfy(
  (value: unknown) =>
    Array.isArray(value) &&
    value.every(
      (copy) =>
        Object.keys(copy).sort().join() === "bookshelf,id" &&
        typeof copy.id === "string" &&
        Object.keys(copy.bookshelf).sort().join() === "id,name,role" &&
        typeof copy.bookshelf.id === "string" &&
        typeof copy.bookshelf.name === "string" &&
        ["OWNER", "VIEWER"].includes(copy.bookshelf.role),
    ),
  "copies with an id and a bookshelf with the reader's role",
);

export const anEdition = {
  id: expect.any(String),
  isbn13: aStringOrNull,
  kind: aKind,
  title: expect.any(String),
  subtitle: aStringOrNull,
  contributions: contributionsWithNameAndRole,
  series: aSeriesOrNull,
  collection: aStringOrNull,
  publisher: aStringOrNull,
  publicationYear: aNumberOrNull,
  language: aStringOrNull,
  pageCount: aNumberOrNull,
  summary: aStringOrNull,
  coverUrl: aStringOrNull,
  copies: copiesWithIdAndReaderBookshelf,
};
