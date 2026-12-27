import type { PhoneCamera } from "../../application/PhoneCamera";
import type { Photo } from "../../domain/Photo";

export class FileInputPhoneCamera implements PhoneCamera {
  constructor(
    private readonly page: () => Page,
    private readonly decode: (file: Blob) => Promise<Picture>,
    private readonly objectUrl: (blob: Blob) => string,
    private readonly free: (preview: string) => void,
  ) {}

  takePhoto(): Promise<Photo | null> {
    const input = this.page().createElement("input");
    input.type = "file";
    input.accept = "image/*";
    input.capture = "environment";
    const chosen = new Promise<Blob | null>((resolve) => {
      input.addEventListener("change", () => resolve(input.files?.[0] ?? null));
      input.addEventListener("cancel", () => resolve(null));
    });
    input.click();
    return chosen
      .then((file) => (file === null ? null : this.rewrite(file)))
      .catch(() => null);
  }

  release(photo: Photo): void {
    this.free(photo.preview);
  }

  private async rewrite(file: Blob): Promise<Photo | null> {
    const picture = await this.decode(file);
    const canvas = this.drawn(picture);
    picture.close();
    if (canvas === null) return null;
    const jpeg = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/jpeg"),
    );
    return jpeg === null ? null : { jpeg, preview: this.objectUrl(jpeg) };
  }

  private drawn(picture: Picture): Canvas | null {
    const scale = Math.min(
      1,
      longest / Math.max(picture.width, picture.height),
    );
    const canvas = this.page().createElement("canvas");
    canvas.width = Math.round(picture.width * scale);
    canvas.height = Math.round(picture.height * scale);
    const surface = canvas.getContext("2d");
    if (surface === null) return null;
    surface.drawImage(picture, 0, 0, canvas.width, canvas.height);
    return canvas;
  }
}

type Page = {
  createElement(tag: "input"): FileInput;
  createElement(tag: "canvas"): Canvas;
};

type FileInput = {
  type: string;
  accept: string;
  capture: string;
  readonly files: ArrayLike<Blob> | null;
  addEventListener(type: "change" | "cancel", listener: () => void): void;
  click(): void;
};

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

type Picture = {
  readonly width: number;
  readonly height: number;
  close(): void;
};

const longest = 2000;
