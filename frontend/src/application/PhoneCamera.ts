import type { InjectionKey } from "vue";
import type { Photo } from "../domain/Photo";

export interface PhoneCamera {
  takePhoto(): Promise<Photo | null>;
}

export const phoneCameraKey: InjectionKey<PhoneCamera> = Symbol("PhoneCamera");
