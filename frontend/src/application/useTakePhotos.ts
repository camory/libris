import { ref, type Ref } from "vue";
import type { Photo } from "../domain/Photo";
import type { PhoneCamera } from "./PhoneCamera";

export function useTakePhotos(phoneCamera: PhoneCamera): {
  photos: Ref<Photo[]>;
  take: () => Promise<void>;
  remove: (photo: Photo) => void;
  empty: () => void;
} {
  const photos = ref<Photo[]>([]);

  async function take() {
    const photo = await phoneCamera.takePhoto();
    if (photo !== null) photos.value = [...photos.value, photo];
  }

  function remove(photo: Photo) {
    photos.value = photos.value.filter((kept) => kept !== photo);
    phoneCamera.release(photo);
  }

  function empty() {
    const emptied = photos.value;
    photos.value = [];
    emptied.forEach((photo) => phoneCamera.release(photo));
  }

  return { photos, take, remove, empty };
}
