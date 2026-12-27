import type {
  PhotoScanAnswer,
  PhotoScanApi,
} from "../../application/PhotoScanApi";
import type { ContributionRole, Kind } from "../../domain/EditionPreview";

interface PhotoScanResponse {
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
  summary: string | null;
  covers: { source: string; url: string }[];
}

export class FetchPhotoScanApi implements PhotoScanApi {
  constructor(private readonly baseUrl: string) {}

  async scan(photos: Blob[]): Promise<PhotoScanAnswer> {
    const body = new FormData();
    for (const photo of photos) body.append("photos", photo);
    const response = await fetch(`${this.baseUrl}/api/v1/photo-scans`, {
      method: "POST",
      headers: { Accept: "application/json, application/problem+json" },
      body,
    });
    const scanned = (await response.json()) as PhotoScanResponse;
    return {
      outcome: "scanned",
      scan: {
        isbn13: scanned.isbn13,
        kind: scanned.kind,
        title: scanned.title,
        subtitle: scanned.subtitle,
        contributions: scanned.contributions,
        series: scanned.series,
        collection: scanned.collection,
        publisher: scanned.publisher,
        publicationYear: scanned.publicationYear,
        language: scanned.language,
        summary: scanned.summary,
      },
      covers: scanned.covers.map((cover) => ({
        source: cover.source,
        url: cover.url,
      })),
    };
  }
}
