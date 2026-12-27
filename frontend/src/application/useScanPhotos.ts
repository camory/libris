import { ref, type Ref } from "vue";
import type { Photo } from "../domain/Photo";
import { saysNothing } from "../domain/ScannedEdition";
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
    const answer = await photoScanApi
      .scan(photos.map((photo) => photo.jpeg))
      .catch(() => null);
    const failure = failureOf(answer);
    if (failure !== null) {
      state.value = { status: "failed", failure };
      return null;
    }
    state.value = { status: "ready" };
    return answer;
  }

  return { state, scan };
}

function failureOf(answer: PhotoScanAnswer | null): ScanFailure | null {
  if (answer === null) return "unavailable";
  if (answer.outcome === "problem")
    return answer.type === "/problems/validation" ? "refused" : "unavailable";
  if (answer.outcome === "scanned" && saysNothing(answer.scan))
    return "nothingRead";
  return null;
}
