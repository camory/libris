import type { Contribution, Kind, SeriesEntry } from "./EditionPreview";

export interface ScannedEdition {
  isbn13: string | null;
  kind: Kind | null;
  title: string | null;
  subtitle: string | null;
  contributions: Contribution[];
  series: SeriesEntry | null;
  collection: string | null;
  publisher: string | null;
  publicationYear: number | null;
  language: string | null;
  summary: string | null;
}

export function saysNothing(scan: ScannedEdition): boolean {
  const { contributions, ...fields } = scan;
  return (
    contributions.length === 0 &&
    Object.values(fields).every((value) => value === null)
  );
}
