import { describe, expect, it } from "vitest";
import { hasRoomForAPhoto, type Photo } from "./Photo";

describe("hasRoomForAPhoto", () => {
  it("has no room with four photos", () => {
    // When
    const room = hasRoomForAPhoto(photos(4));

    // Then
    expect(room).toBe(false);
  });

  it("has room with three photos", () => {
    // When
    const room = hasRoomForAPhoto(photos(3));

    // Then
    expect(room).toBe(true);
  });
});

function photos(count: number): Photo[] {
  return Array.from({ length: count }, (_, index) => ({
    jpeg: new Blob([`photo ${index + 1}`], { type: "image/jpeg" }),
    preview: `blob:photo-${index + 1}`,
  }));
}
