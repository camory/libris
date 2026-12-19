import type { InjectionKey } from "vue";

export interface BarcodeScanner {
  isAvailable(): Promise<boolean>;
  read(into: HTMLVideoElement): Promise<ReadAnswer>;
  stop(): void;
}

export type ReadAnswer =
  | { outcome: "read"; isbn13: string }
  | { outcome: "nothing" }
  | { outcome: "refused" };

export const barcodeScannerKey: InjectionKey<BarcodeScanner> =
  Symbol("BarcodeScanner");
