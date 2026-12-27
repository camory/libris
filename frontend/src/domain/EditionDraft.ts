import type {
  Contribution,
  EditionAuthor,
  EditionPreview,
  Kind,
} from "./EditionPreview";
import { languageCode } from "./Language";
import { nameOrder } from "./nameOrder";

export interface EditionDraft {
  kind: Kind;
  title: string;
  subtitle: string;
  series: string;
  volumeNumber: string;
  collection: string;
  publisher: string;
  publicationYear: string;
  language: string;
  pageCount: string;
  summary: string;
  authors: EditionAuthor[];
}

export function editionOf(
  isbn13: string | null,
  draft: EditionDraft,
  locale: string,
): EditionPreview<string | null> {
  const language = text(draft.language);
  const series = text(draft.series);
  return {
    isbn13,
    kind: draft.kind,
    title: draft.title.trim(),
    subtitle: text(draft.subtitle),
    contributions: contributionsOf(draft.authors),
    series:
      series === null
        ? null
        : { name: series, volumeNumber: number(draft.volumeNumber) },
    collection: text(draft.collection),
    publisher: text(draft.publisher),
    publicationYear: number(draft.publicationYear),
    language: language === null ? null : languageCode(language, locale),
    pageCount: number(draft.pageCount),
    summary: text(draft.summary),
  };
}

function contributionsOf(authors: EditionAuthor[]): Contribution[] {
  return authors.flatMap(({ name, roles }) => {
    const trimmed = text(name);
    return trimmed === null
      ? []
      : roles.map((role) => ({ name: trimmed, role }));
  });
}

export type Refusal =
  "missing" | "invalidNumber" | "unknownLanguage" | "withoutSeries";

export type Refusals = Partial<
  Record<Exclude<keyof EditionDraft, "kind" | "summary" | "authors">, Refusal>
>;

export function refusalsOf(draft: EditionDraft, locale: string): Refusals {
  const refusals: Refusals = {};
  if (text(draft.title) === null) refusals.title = "missing";
  if (text(draft.volumeNumber) !== null && text(draft.series) === null) {
    refusals.volumeNumber = "withoutSeries";
  }
  for (const field of [
    "volumeNumber",
    "publicationYear",
    "pageCount",
  ] as const) {
    const digits = text(draft[field]);
    if (digits !== null && !isWholeNumber(digits)) {
      refusals[field] = "invalidNumber";
    }
  }
  const language = text(draft.language);
  if (language !== null && languageCode(language, locale) === null) {
    refusals.language = "unknownLanguage";
  }
  return refusals;
}

export type AuthorRefusal = "twice" | "missingRole";

export function authorRefusalsOf(
  authors: EditionAuthor[],
  locale: string,
): (AuthorRefusal | null)[] {
  const byName = nameOrder(locale);
  return authors.map(({ name, roles }, index) => {
    const trimmed = text(name);
    if (trimmed === null) return null;
    const before = authors.slice(0, index);
    if (before.some((each) => byName(each.name.trim(), trimmed) === 0)) {
      return "twice";
    }
    return roles.length === 0 ? "missingRole" : null;
  });
}

function isWholeNumber(value: string) {
  return /^\d+$/.test(value) && Number(value) >= 1;
}

function text(value: string) {
  const trimmed = value.trim();
  return trimmed === "" ? null : trimmed;
}

function number(value: string) {
  const digits = text(value);
  return digits === null ? null : Number(digits);
}
