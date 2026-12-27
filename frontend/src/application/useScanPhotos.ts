import { ref, type Ref } from "vue";
import type { Photo } from "../domain/Photo";
import type { PhotoScanAnswer, PhotoScanApi } from "./PhotoScanApi";

export type ScanState = { status: "ready" } | { status: "scanning" };

export function useScanPhotos(photoScanApi: PhotoScanApi): {
  state: Ref<ScanState>;
  scan: (photos: Photo[]) => Promise<PhotoScanAnswer>;
} {
  const state = ref<ScanState>({ status: "ready" });

  async function scan(photos: Photo[]) {
    state.value = { status: "scanning" };
    try {
      return await photoScanApi.scan(photos.map((photo) => photo.jpeg));
    } finally {
      state.value = { status: "ready" };
    }
  }

  return { state, scan };
}
