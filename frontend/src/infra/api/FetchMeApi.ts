import type { MeApi } from "../../application/MeApi";
import type { CurrentReader } from "../../domain/CurrentReader";

interface CurrentReaderResponse {
  id: string;
  username: string;
  displayName: string;
  email: string;
  role: "READER" | "ADMIN";
  defaultBookshelf: { id: string; name: string };
  photoScanEnabled: boolean;
}

export class FetchMeApi implements MeApi {
  constructor(
    private readonly baseUrl: string,
    private readonly onUnauthenticated: () => void,
  ) {}

  async currentReader(): Promise<CurrentReader> {
    const response = await fetch(`${this.baseUrl}/api/v1/me`, {
      headers: { Accept: "application/json, application/problem+json" },
    });
    if (response.status === 401) {
      this.onUnauthenticated();
      throw new Error("The session has expired");
    }
    const body = (await response.json()) as CurrentReaderResponse;
    return {
      id: body.id,
      username: body.username,
      displayName: body.displayName,
      email: body.email,
      role: body.role,
      defaultBookshelf: {
        id: body.defaultBookshelf.id,
        name: body.defaultBookshelf.name,
      },
      photoScanEnabled: body.photoScanEnabled,
    };
  }
}
