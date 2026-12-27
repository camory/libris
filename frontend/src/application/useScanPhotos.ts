import type { Photo } from "../domain/Photo";
import type { PhotoScanAnswer, PhotoScanApi } from "./PhotoScanApi";

export function useScanPhotos(photoScanApi: PhotoScanApi): {
  scan: (photos: Photo[]) => Promise<PhotoScanAnswer>;
} {
  function scan(photos: Photo[]) {
    return photoScanApi.scan(photos.map((photo) => photo.jpeg));
  }

  return { scan };
}
