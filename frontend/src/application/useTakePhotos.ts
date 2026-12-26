import { ref, type Ref } from "vue";
import type { Photo } from "../domain/Photo";
import type { PhoneCamera } from "./PhoneCamera";

export function useTakePhotos(phoneCamera: PhoneCamera): {
  photos: Ref<Photo[]>;
  take: () => Promise<void>;
} {
  const photos = ref<Photo[]>([]);

  async function take() {
    const photo = await phoneCamera.takePhoto();
    if (photo !== null) photos.value = [...photos.value, photo];
  }

  return { photos, take };
}
