import { describe, expect, it } from "vitest";
import { FileInputPhoneCamera } from "./FileInputPhoneCamera";

describe("FileInputPhoneCamera", () => {
  it("opens the phone's camera through a file input", () => {
    // Given
    const browser = browserPhotos();
    const phoneCamera = browser.phoneCamera();

    // When
    void phoneCamera.takePhoto();

    // Then
    expect(browser.input.clicks).toBe(1);
    expect(browser.input.type).toBe("file");
    expect(browser.input.accept).toBe("image/*");
    expect(browser.input.capture).toBe("environment");
  });

  it("shrinks a wide photo to 2000 on its width and writes it as a JPEG", async () => {
    // Given
    const browser = browserPhotos();
    const taking = browser.phoneCamera().takePhoto();

    // When
    browser.input.choose(browser.fileOf({ width: 4000, height: 3000 }));
    const photo = await taking;

    // Then
    expect(browser.canvas.drawn).toEqual([
      { picture: browser.pictures[0], x: 0, y: 0, width: 2000, height: 1500 },
    ]);
    expect([browser.canvas.width, browser.canvas.height]).toEqual([2000, 1500]);
    expect(browser.canvas.askedType).toBe("image/jpeg");
    expect(photo?.jpeg).toBe(browser.canvas.jpeg);
    expect(photo?.preview).toBe("blob:libris/jpeg");
  });

  it("shrinks a tall photo to 2000 on its height", async () => {
    // Given
    const browser = browserPhotos();
    const taking = browser.phoneCamera().takePhoto();

    // When
    browser.input.choose(browser.fileOf({ width: 3000, height: 4000 }));
    await taking;

    // Then
    expect(browser.canvas.drawn).toEqual([
      { picture: browser.pictures[0], x: 0, y: 0, width: 1500, height: 2000 },
    ]);
    expect([browser.canvas.width, browser.canvas.height]).toEqual([1500, 2000]);
  });

  it("never enlarges a small photo and still writes it as a JPEG", async () => {
    // Given
    const browser = browserPhotos();
    const taking = browser.phoneCamera().takePhoto();

    // When
    browser.input.choose(browser.fileOf({ width: 1600, height: 1200 }));
    const photo = await taking;

    // Then
    expect(browser.canvas.drawn).toEqual([
      { picture: browser.pictures[0], x: 0, y: 0, width: 1600, height: 1200 },
    ]);
    expect([browser.canvas.width, browser.canvas.height]).toEqual([1600, 1200]);
    expect(browser.canvas.askedType).toBe("image/jpeg");
    expect(photo?.jpeg).toBe(browser.canvas.jpeg);
  });

  it("answers no photo when the reader cancels", async () => {
    // Given
    const browser = browserPhotos();
    const taking = browser.phoneCamera().takePhoto();

    // When
    browser.input.dispatchEvent(new Event("cancel"));

    // Then
    expect(await taking).toBeNull();
  });

  it("answers no photo for a file it cannot read", async () => {
    // Given
    const browser = browserPhotos();
    const taking = browser.phoneCamera().takePhoto();

    // When
    browser.input.choose(browser.unreadableFile());

    // Then
    await expect(taking).resolves.toBeNull();
  });
  it("releases the picture once it is drawn", async () => {
    // Given
    const browser = browserPhotos();
    const taking = browser.phoneCamera().takePhoto();

    // When
    browser.input.choose(browser.fileOf({ width: 4000, height: 3000 }));
    await taking;

    // Then
    expect(browser.pictures.map((picture) => picture.closed)).toEqual([true]);
  });

  it("answers no photo when the browser gives no drawing surface", async () => {
    // Given
    const browser = browserPhotos();
    browser.canvas.surface = false;
    const taking = browser.phoneCamera().takePhoto();

    // When
    browser.input.choose(browser.fileOf({ width: 4000, height: 3000 }));
    const photo = await taking;

    // Then
    expect(photo).toBeNull();
    expect(browser.pictures.map((picture) => picture.closed)).toEqual([true]);
  });

  it("frees the preview of a photo it releases", async () => {
    // Given
    const browser = browserPhotos();
    const phoneCamera = browser.phoneCamera();
    const taking = phoneCamera.takePhoto();
    browser.input.choose(browser.fileOf({ width: 4000, height: 3000 }));
    const photo = await taking;

    // When
    phoneCamera.release(photo!);

    // Then
    expect(browser.freed).toEqual(["blob:libris/jpeg"]);
  });
});

function browserPhotos() {
  const input = new StandInInput();
  const canvas = new StandInCanvas();
  const page = new StandInPage(input, canvas);
  const sizes = new Map<Blob, { width: number; height: number }>();
  const pictures: StandInPicture[] = [];
  const freed: string[] = [];
  return {
    input,
    canvas,
    pictures,
    freed,
    fileOf(size: { width: number; height: number }) {
      const file = new Blob(["camera"], { type: "image/jpeg" });
      sizes.set(file, size);
      return file;
    },
    unreadableFile() {
      return new Blob(["not an image"], { type: "text/plain" });
    },
    phoneCamera() {
      return new FileInputPhoneCamera(
        () => page,
        (file) => {
          const size = sizes.get(file);
          if (size === undefined) {
            return Promise.reject(new DOMException("unreadable"));
          }
          const picture = new StandInPicture(size.width, size.height);
          pictures.push(picture);
          return Promise.resolve(picture);
        },
        (blob) =>
          blob === canvas.jpeg ? "blob:libris/jpeg" : "blob:libris/other",
        (preview) => freed.push(preview),
      );
    },
  };
}

class StandInPicture {
  closed = false;

  constructor(
    readonly width: number,
    readonly height: number,
  ) {}

  close() {
    this.closed = true;
  }
}

class StandInInput extends EventTarget {
  type = "";
  accept = "";
  capture = "";
  files: Blob[] | null = null;
  clicks = 0;

  click() {
    this.clicks += 1;
  }

  choose(file: Blob) {
    this.files = [file];
    this.dispatchEvent(new Event("change"));
  }
}

class StandInCanvas {
  width = 0;
  height = 0;
  drawn: unknown[] = [];
  askedType: string | null = null;
  surface = true;
  readonly jpeg = new Blob(["jpeg"], { type: "image/jpeg" });

  getContext() {
    if (!this.surface) return null;
    return {
      drawImage: (
        picture: object,
        x: number,
        y: number,
        width: number,
        height: number,
      ) => this.drawn.push({ picture, x, y, width, height }),
    };
  }

  toBlob(written: (blob: Blob | null) => void, type: string) {
    this.askedType = type;
    written(this.jpeg);
  }
}

class StandInPage {
  constructor(
    private readonly input: StandInInput,
    private readonly canvas: StandInCanvas,
  ) {}

  createElement(tag: "input"): StandInInput;
  createElement(tag: "canvas"): StandInCanvas;
  createElement(tag: string): StandInInput | StandInCanvas {
    return tag === "input" ? this.input : this.canvas;
  }
}
