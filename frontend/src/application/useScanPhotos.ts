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
    const answer = await photoScanApi.scan(photos.map((photo) => photo.jpeg));
    state.value = { status: "ready" };
    return answer;
  }

  return { state, scan };
}
