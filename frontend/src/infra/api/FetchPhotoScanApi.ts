import type {
  PhotoScanAnswer,
  PhotoScanApi,
} from "../../application/PhotoScanApi";
import type { ContributionRole, Kind } from "../../domain/EditionPreview";
import { copyOf, type CopyResponse } from "./copyOf";
import { problemOf } from "./problemOf";
import { readingsOf, type ReadersViewResponse } from "./readingsOf";
import { wishesOf } from "./wishesOf";

interface PhotoScanResponse extends ReadersViewResponse {
  id: string | null;
  isbn13: string | null;
  kind: Kind | null;
  title: string | null;
  subtitle: string | null;
  contributions: { name: string; role: ContributionRole }[];
  series: { name: string; volumeNumber: number | null } | null;
  collection: string | null;
  publisher: string | null;
  publicationYear: number | null;
  language: string | null;
  pageCount: number | null;
  summary: string | null;
  copies: CopyResponse[];
  covers: { source: string; url: string }[];
}

const problems = new Map([
  [400, "/problems/validation"],
  [404, "/problems/not-found"],
  [503, "/problems/photo-scan-unavailable"],
]);

export class FetchPhotoScanApi implements PhotoScanApi {
  constructor(private readonly baseUrl: string) {}

  async scan(photos: Blob[]): Promise<PhotoScanAnswer> {
    const giveUp = new AbortController();
    const timer = setTimeout(() => giveUp.abort(), longestWait);
    try {
      return await this.answerTo(photos, giveUp.signal);
    } finally {
      clearTimeout(timer);
    }
  }

  private async answerTo(
    photos: Blob[],
    signal: AbortSignal,
  ): Promise<PhotoScanAnswer> {
    const body = new FormData();
    for (const photo of photos) body.append("photos", photo);
    const response = await fetch(`${this.baseUrl}/api/v1/photo-scans`, {
      method: "POST",
      headers: {
        Accept: "application/json, application/problem+json",
        "X-Requested-With": "XMLHttpRequest",
      },
      body,
      signal,
    });
    if (response.status !== 200) return problemOf(response, problems);
    const scanned = (await response.json()) as PhotoScanResponse;
    return scanned.id === null
      ? scannedOf(scanned)
      : heldOf(scanned.id, scanned);
  }
}

const longestWait = 25_000;

function scannedOf(body: PhotoScanResponse): PhotoScanAnswer {
  return {
    outcome: "scanned",
    scan: {
      isbn13: body.isbn13,
      kind: body.kind,
      title: body.title,
      subtitle: body.subtitle,
      contributions: body.contributions,
      series: body.series,
      collection: body.collection,
      publisher: body.publisher,
      publicationYear: body.publicationYear,
      language: body.language,
      summary: body.summary,
    },
    covers: coversOf(body),
  };
}

function heldOf(id: string, body: PhotoScanResponse): PhotoScanAnswer {
  return {
    outcome: "held",
    id,
    edition: {
      isbn13: body.isbn13!,
      kind: body.kind!,
      title: body.title!,
      subtitle: body.subtitle,
      contributions: body.contributions,
      series: body.series,
      collection: body.collection,
      publisher: body.publisher,
      publicationYear: body.publicationYear,
      language: body.language,
      pageCount: body.pageCount,
      summary: body.summary,
    },
    copies: body.copies.map(copyOf),
    covers: coversOf(body),
    readings: readingsOf(body),
    tags: body.tags,
    wishes: wishesOf(body),
  };
}

function coversOf(body: PhotoScanResponse) {
  return body.covers.map((cover) => ({ source: cover.source, url: cover.url }));
}
