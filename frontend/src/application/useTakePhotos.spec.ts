import { describe, expect, it } from "vitest";
import type { Photo } from "../domain/Photo";
import { FakePhoneCamera } from "../fixture/FakePhoneCamera";
import { useTakePhotos } from "./useTakePhotos";

describe("useTakePhotos", () => {
  it("holds the photo the camera took", async () => {
    // Given
    const phoneCamera = new FakePhoneCamera();
    const { photos, take } = useTakePhotos(phoneCamera);

    // When
    await take();

    // Then
    expect(photos.value.map((photo) => photo.preview)).toEqual([
      "blob:photo-1",
    ]);
    expect(phoneCamera.taken).toBe(1);
  });

  it("holds the photos in the order taken", async () => {
    // Given
    const { photos, take } = useTakePhotos(new FakePhoneCamera());
    await take();

    // When
    await take();

    // Then
    expect(photos.value.map((photo) => photo.preview)).toEqual([
      "blob:photo-1",
      "blob:photo-2",
    ]);
  });

  it("holds nothing when no photo is taken", async () => {
    // Given
    const { photos, take } = useTakePhotos(new CameraTakingNothing());

    // When
    await take();

    // Then
    expect(photos.value).toEqual([]);
  });

  it("lets a photo go", async () => {
    // Given
    const { photos, take, remove } = useTakePhotos(new FakePhoneCamera());
    await take();
    await take();

    // When
    remove(photos.value[0]);

    // Then
    expect(photos.value.map((photo) => photo.preview)).toEqual([
      "blob:photo-2",
    ]);
  });

  it("releases the photo let go", async () => {
    // Given
    const phoneCamera = new FakePhoneCamera();
    const { photos, take, remove } = useTakePhotos(phoneCamera);
    await take();
    await take();

    // When
    remove(photos.value[0]);

    // Then
    expect(phoneCamera.released).toEqual(["blob:photo-1"]);
  });

  it("lets every photo go and releases each", async () => {
    // Given
    const phoneCamera = new FakePhoneCamera();
    const { photos, take, empty } = useTakePhotos(phoneCamera);
    await take();
    await take();

    // When
    empty();

    // Then
    expect(photos.value).toEqual([]);
    expect(phoneCamera.released).toEqual(["blob:photo-1", "blob:photo-2"]);
  });
});

class CameraTakingNothing extends FakePhoneCamera {
  override takePhoto(): Promise<Photo | null> {
    this.taken += 1;
    return Promise.resolve(null);
  }
}
