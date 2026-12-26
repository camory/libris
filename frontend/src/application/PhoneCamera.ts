import type { InjectionKey } from "vue";

export interface Photo {
  jpeg: Blob;
  preview: string;
}

export interface PhoneCamera {
  takePhoto(): Promise<Photo | null>;
}

export const phoneCameraKey: InjectionKey<PhoneCamera> = Symbol("PhoneCamera");
