import type { InjectionKey } from "vue";
import type { Copy } from "../domain/Copy";
import type { CoverCandidate } from "../domain/Cover";
import type { EditionPreview } from "../domain/EditionPreview";
import type { EditionReadings } from "../domain/Reading";
import type { ScannedEdition } from "../domain/ScannedEdition";
import type { Tag } from "../domain/Tag";
import type { EditionWishes } from "../domain/Wish";

export type { ScannedEdition };

export type PhotoScanAnswer =
  | {
      outcome: "held";
      id: string;
      edition: EditionPreview;
      copies: Copy[];
      covers: CoverCandidate[];
      readings: EditionReadings;
      tags: Tag[];
      wishes?: EditionWishes;
    }
  | { outcome: "scanned"; scan: ScannedEdition; covers: CoverCandidate[] }
  | { outcome: "problem"; type: string };

export interface PhotoScanApi {
  scan(photos: Blob[]): Promise<PhotoScanAnswer>;
}

export const photoScanApiKey: InjectionKey<PhotoScanApi> =
  Symbol("PhotoScanApi");
