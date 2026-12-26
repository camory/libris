export interface Photo {
  jpeg: Blob;
  preview: string;
}

export function hasRoomForAPhoto(photos: Photo[]): boolean {
  return photos.length < mostPhotos;
}

const mostPhotos = 4;
