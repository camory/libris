import type { PhoneCamera } from "../application/PhoneCamera";
import type { Photo } from "../domain/Photo";

export class FakePhoneCamera implements PhoneCamera {
  taken = 0;
  released: string[] = [];

  takePhoto(): Promise<Photo | null> {
    this.taken += 1;
    return Promise.resolve({
      jpeg: new Blob([`photo ${this.taken}`], { type: "image/jpeg" }),
      preview: `blob:photo-${this.taken}`,
    });
  }

  release(photo: Photo): void {
    this.released.push(photo.preview);
  }
}
