import type { PhoneCamera } from "../../application/PhoneCamera";
import type { Photo } from "../../domain/Photo";

type FileInput = {
  type: string;
  accept: string;
  capture: string;
  readonly files: ArrayLike<Blob> | null;
  addEventListener(type: "change" | "cancel", listener: () => void): void;
  click(): void;
};

type Picture = { readonly width: number; readonly height: number };

type Canvas = {
  width: number;
  height: number;
  getContext(type: "2d"): {
    drawImage(
      picture: Picture,
      x: number,
      y: number,
      width: number,
      height: number,
    ): void;
  } | null;
  toBlob(written: (blob: Blob | null) => void, type: string): void;
};

type Page = {
  createElement(tag: "input"): FileInput;
  createElement(tag: "canvas"): Canvas;
};

export class FileInputPhoneCamera implements PhoneCamera {
  constructor(
    private readonly page: () => Page,
    private readonly decode: (file: Blob) => Promise<Picture>,
    private readonly objectUrl: (blob: Blob) => string,
  ) {}

  takePhoto(): Promise<Photo | null> {
    const input = this.page().createElement("input");
    input.type = "file";
    input.accept = "image/*";
    input.capture = "environment";
    input.click();
    return Promise.resolve(null);
  }
}
