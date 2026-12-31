import type { EditionPreview } from "../../domain/EditionPreview";

export function newEditionOf(
  edition: EditionPreview<string | null>,
  coverSource?: string | null,
) {
  return {
    isbn13: edition.isbn13,
    kind: edition.kind,
    title: edition.title,
    subtitle: edition.subtitle,
    contributions: edition.contributions,
    series: edition.series,
    collection: edition.collection,
    publisher: edition.publisher,
    publicationYear: edition.publicationYear,
    language: edition.language,
    pageCount: edition.pageCount,
    summary: edition.summary,
    coverSource: coverSource ?? null,
  };
}
