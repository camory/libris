import type { Edition } from "../../domain/Edition";
import type { ContributionRole, Kind } from "../../domain/EditionPreview";
import { copyOf, type CopyResponse } from "./copyOf";

export interface EditionResponse {
  id: string;
  isbn13: string | null;
  kind: Kind;
  title: string;
  subtitle: string | null;
  contributions: { name: string; role: ContributionRole }[];
  series: { name: string; volumeNumber: number | null } | null;
  collection: string | null;
  publisher: string | null;
  publicationYear: number | null;
  language: string | null;
  pageCount: number | null;
  summary: string | null;
  coverUrl: string | null;
  copies: CopyResponse[];
}

export function editionOf(edition: EditionResponse): Edition {
  return {
    id: edition.id,
    isbn13: edition.isbn13,
    kind: edition.kind,
    title: edition.title,
    subtitle: edition.subtitle,
    contributions: edition.contributions.map((contribution) => ({
      name: contribution.name,
      role: contribution.role,
    })),
    series: edition.series,
    collection: edition.collection,
    publisher: edition.publisher,
    publicationYear: edition.publicationYear,
    language: edition.language,
    pageCount: edition.pageCount,
    summary: edition.summary,
    coverUrl: edition.coverUrl,
    copies: edition.copies.map(copyOf),
  };
}
