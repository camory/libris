import type { InjectionKey } from "vue";
import type { Copy } from "../domain/Copy";
import type { CoverCandidate } from "../domain/Cover";
import type {
  Contribution,
  EditionPreview,
  Kind,
  SeriesEntry,
} from "../domain/EditionPreview";
import type { EditionReadings } from "../domain/Reading";
import type { Tag } from "../domain/Tag";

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

export type PhotoScanAnswer =
  | {
      outcome: "held";
      id: string;
      edition: EditionPreview;
      copies: Copy[];
      covers: CoverCandidate[];
      readings: EditionReadings;
      tags: Tag[];
    }
  | { outcome: "scanned"; scan: ScannedEdition; covers: CoverCandidate[] }
  | { outcome: "problem"; type: string };

export interface PhotoScanApi {
  scan(photos: Blob[]): Promise<PhotoScanAnswer>;
}

export const photoScanApiKey: InjectionKey<PhotoScanApi> =
  Symbol("PhotoScanApi");
