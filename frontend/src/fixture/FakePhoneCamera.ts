import type { PhoneCamera, Photo } from "../application/PhoneCamera";

export class FakePhoneCamera implements PhoneCamera {
  taken = 0;

  takePhoto(): Promise<Photo | null> {
    this.taken += 1;
    return Promise.resolve({
      jpeg: new Blob([`photo ${this.taken}`], { type: "image/jpeg" }),
      preview: `blob:photo-${this.taken}`,
    });
  }
}
