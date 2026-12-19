import type { BarcodeScanner, ReadAnswer } from "../application/BarcodeScanner";

export class FakeBarcodeScanner implements BarcodeScanner {
  readonly readsInto: HTMLVideoElement[] = [];
  stops = 0;
  private pending?: (answer: ReadAnswer) => void;
  private refused = false;

  constructor(
    private readonly available: boolean,
    private readonly code: string | null | Promise<string | null> = null,
  ) {}

  cameraRefused(): this {
    this.refused = true;
    return this;
  }

  cameraAllowed(): this {
    this.refused = false;
    return this;
  }

  isAvailable(): Promise<boolean> {
    return Promise.resolve(this.available);
  }

  read(into: HTMLVideoElement): Promise<ReadAnswer> {
    this.readsInto.push(into);
    if (this.refused) {
      return Promise.resolve({ outcome: "refused" });
    }
    return Promise.race([
      Promise.resolve(this.code).then(answerOf),
      new Promise<ReadAnswer>((resolve) => {
        this.pending = resolve;
      }),
    ]);
  }

  stop(): void {
    this.stops += 1;
    const resolve = this.pending;
    this.pending = undefined;
    resolve?.({ outcome: "nothing" });
  }
}

function answerOf(code: string | null): ReadAnswer {
  return code === null
    ? { outcome: "nothing" }
    : { outcome: "read", isbn13: code };
}
