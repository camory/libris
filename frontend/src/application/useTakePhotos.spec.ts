import { describe, expect, it } from "vitest";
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
});
