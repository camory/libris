import type { BarcodeScanner, ReadAnswer } from "../application/BarcodeScanner";

export class FakeBarcodeScanner implements BarcodeScanner {
  readonly readsInto: HTMLVideoElement[] = [];
  stops = 0;
  private pending?: (answer: ReadAnswer) => void;

  constructor(
    private readonly available: boolean,
    private readonly code: string | null | Promise<string | null> = null,
  ) {}

  isAvailable(): Promise<boolean> {
    return Promise.resolve(this.available);
  }

  read(into: HTMLVideoElement): Promise<ReadAnswer> {
    this.readsInto.push(into);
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
