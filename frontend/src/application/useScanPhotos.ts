import { ref, type Ref } from "vue";
import type { Photo } from "../domain/Photo";
import type { PhotoScanAnswer, PhotoScanApi } from "./PhotoScanApi";

export type ScanState =
  | { status: "ready" }
  | { status: "scanning" }
  | { status: "failed"; failure: ScanFailure };

export type ScanFailure = "unavailable" | "refused" | "nothingRead";

export function useScanPhotos(photoScanApi: PhotoScanApi): {
  state: Ref<ScanState>;
  scan: (photos: Photo[]) => Promise<PhotoScanAnswer | null>;
} {
  const state = ref<ScanState>({ status: "ready" });

  async function scan(photos: Photo[]) {
    state.value = { status: "scanning" };
    try {
      const answer = await photoScanApi.scan(photos.map((photo) => photo.jpeg));
      if (answer.outcome === "problem") {
        state.value = { status: "failed", failure: failureOf(answer.type) };
        return null;
      }
      state.value = { status: "ready" };
      return answer;
    } catch {
      state.value = { status: "failed", failure: "unavailable" };
      return null;
    }
  }

  return { state, scan };
}

function failureOf(type: string): ScanFailure {
  return type === "/problems/validation" ? "refused" : "unavailable";
}
