import { ref, type Ref } from "vue";
import type { Photo } from "../domain/Photo";
import type { PhotoScanAnswer, PhotoScanApi } from "./PhotoScanApi";

export type ScanState = { status: "ready" };

export function useScanPhotos(photoScanApi: PhotoScanApi): {
  state: Ref<ScanState>;
  scan: (photos: Photo[]) => Promise<PhotoScanAnswer>;
} {
  const state = ref<ScanState>({ status: "ready" });

  function scan(photos: Photo[]) {
    return photoScanApi.scan(photos.map((photo) => photo.jpeg));
  }

  return { state, scan };
}
