import { describe, expect, it } from "vitest";
import type { Photo } from "../domain/Photo";
import { FakePhotoScanApi } from "../fixture/FakePhotoScanApi";
import { later } from "../fixture/later";
import type { PhotoScanAnswer, ScannedEdition } from "./PhotoScanApi";
import { useScanPhotos } from "./useScanPhotos";

describe("useScanPhotos", () => {
  it("sends the photos' JPEGs in their order and answers what Libris answers", async () => {
    // Given
    const [cover, titlePage] = [photo("cover"), photo("title page")];
    const photoScanApi = new FakePhotoScanApi(scanned);
    const { scan } = useScanPhotos(photoScanApi);

    // When
    const answer = await scan([cover, titlePage]);

    // Then
    expect(photoScanApi.asked).toHaveLength(1);
    const [sentCover, sentTitlePage] = photoScanApi.asked[0]!;
    expect(sentCover).toBe(cover.jpeg);
    expect(sentTitlePage).toBe(titlePage.jpeg);
    expect(answer).toEqual(scanned);
  });

  it("is ready before any scan", () => {
    // When
    const { state } = useScanPhotos(new FakePhotoScanApi(scanned));

    // Then
    expect(state.value).toEqual({ status: "ready" });
  });

  it("is scanning while Libris has not answered", () => {
    // Given
    const { state, scan } = useScanPhotos(
      new FakePhotoScanApi(later<PhotoScanAnswer>().answer),
    );

    // When
    void scan([photo("cover")]);

    // Then
    expect(state.value).toEqual({ status: "scanning" });
  });

  it("is scanning again after a failure", async () => {
    // Given
    const answers: Promise<PhotoScanAnswer>[] = [
      Promise.resolve({ outcome: "problem", type: "/problems/validation" }),
      later<PhotoScanAnswer>().answer,
    ];
    const { state, scan } = useScanPhotos({ scan: () => answers.shift()! });
    await scan([photo("cover")]);

    // When
    void scan([photo("cover")]);

    // Then
    expect(state.value).toEqual({ status: "scanning" });
  });

  it("is ready again once Libris answers", async () => {
    // Given
    const libris = later<PhotoScanAnswer>();
    const { state, scan } = useScanPhotos(new FakePhotoScanApi(libris.answer));
    const scanning = scan([photo("cover")]);

    // When
    libris.arrives(scanned);
    await scanning;

    // Then
    expect(state.value).toEqual({ status: "ready" });
  });

  it("is failed and unavailable when Libris does not answer", async () => {
    // Given
    const { state, scan } = useScanPhotos(
      new FakePhotoScanApi(new TypeError("Failed to fetch")),
    );

    // When
    const answer = await scan([photo("cover")]);

    // Then
    expect(answer).toBeNull();
    expect(state.value).toEqual({ status: "failed", failure: "unavailable" });
  });

  it("is failed and unavailable when the photo scan is unavailable", async () => {
    // Given
    const { state, scan } = useScanPhotos(
      new FakePhotoScanApi({
        outcome: "problem",
        type: "/problems/photo-scan-unavailable",
      }),
    );

    // When
    const answer = await scan([photo("cover")]);

    // Then
    expect(answer).toBeNull();
    expect(state.value).toEqual({ status: "failed", failure: "unavailable" });
  });

  it("is failed and refused when Libris refuses the photos", async () => {
    // Given
    const { state, scan } = useScanPhotos(
      new FakePhotoScanApi({
        outcome: "problem",
        type: "/problems/validation",
      }),
    );

    // When
    const answer = await scan([photo("cover")]);

    // Then
    expect(answer).toBeNull();
    expect(state.value).toEqual({ status: "failed", failure: "refused" });
  });

  it("is failed and unavailable on a problem it does not know", async () => {
    // Given
    const { state, scan } = useScanPhotos(
      new FakePhotoScanApi({ outcome: "problem", type: "/problems/not-found" }),
    );

    // When
    const answer = await scan([photo("cover")]);

    // Then
    expect(answer).toBeNull();
    expect(state.value).toEqual({ status: "failed", failure: "unavailable" });
  });

  it("is failed and has read nothing when the scan says nothing", async () => {
    // Given
    const { state, scan } = useScanPhotos(
      new FakePhotoScanApi({ outcome: "scanned", scan: nothing, covers: [] }),
    );

    // When
    const answer = await scan([photo("cover")]);

    // Then
    expect(answer).toBeNull();
    expect(state.value).toEqual({ status: "failed", failure: "nothingRead" });
  });
});

function photo(name: string): Photo {
  return {
    jpeg: new Blob([name], { type: "image/jpeg" }),
    preview: `blob:${name}`,
  };
}

const scanned: PhotoScanAnswer = {
  outcome: "scanned",
  scan: {
    isbn13: "9782505145516",
    kind: null,
    title: "À l'ombre de Mithra",
    subtitle: null,
    contributions: [],
    series: null,
    collection: null,
    publisher: null,
    publicationYear: null,
    language: null,
    summary: null,
  },
  covers: [],
};

const nothing: ScannedEdition = {
  isbn13: null,
  kind: null,
  title: null,
  subtitle: null,
  contributions: [],
  series: null,
  collection: null,
  publisher: null,
  publicationYear: null,
  language: null,
  summary: null,
};
