import { ref, type Ref } from "vue";
import type { Photo } from "../domain/Photo";
import type { PhoneCamera } from "./PhoneCamera";

export function useTakePhotos(phoneCamera: PhoneCamera): {
  photos: Ref<Photo[]>;
  take: () => Promise<void>;
  remove: (photo: Photo) => void;
} {
  const photos = ref<Photo[]>([]);

  async function take() {
    const photo = await phoneCamera.takePhoto();
    if (photo !== null) photos.value = [...photos.value, photo];
  }

  function remove(photo: Photo) {
    photos.value = photos.value.filter((kept) => kept !== photo);
  }

  return { photos, take, remove };
}
