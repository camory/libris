import type {
  PhotoScanAnswer,
  PhotoScanApi,
} from "../application/PhotoScanApi";

export class FakePhotoScanApi implements PhotoScanApi {
  readonly asked: Blob[][] = [];

  constructor(
    private readonly answer: PhotoScanAnswer | Promise<PhotoScanAnswer> | Error,
  ) {}

  scan(photos: Blob[]): Promise<PhotoScanAnswer> {
    this.asked.push([...photos]);
    return this.answer instanceof Error
      ? Promise.reject(this.answer)
      : Promise.resolve(this.answer);
  }
}
