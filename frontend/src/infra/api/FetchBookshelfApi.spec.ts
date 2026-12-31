import { afterEach, assert, describe, expect, inject, it, vi } from "vitest";
import { onePiece1 } from "../../fixture/EditionPreviews";
import { lea } from "../../fixture/Readers";
import { aReadingOrNull, readerReadings } from "../../fixture/ReadingShapes";
import { someTags } from "../../fixture/TagShapes";
import { aWish, someReaderWishes } from "../../fixture/WishShapes";
import { FetchBookshelfApi } from "./FetchBookshelfApi";

describe("FetchBookshelfApi", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("answers the copy now on the bookshelf", async () => {
    // Given
    const api = new FetchBookshelfApi(inject("mockBaseUrl"));

    // When
    const answer = await api.add(
      lea.defaultBookshelf.id,
      onePiece1,
      "inventaire.io",
    );

    // Then
    assert(answer.outcome === "added", `the answer is a ${answer.outcome}`);
    expect(answer.copy).toEqual({
      id: expect.any(String),
      bookshelf: {
        id: expect.any(String),
        name: expect.any(String),
        role: expect.stringMatching(/^(OWNER|VIEWER)$/),
      },
    });
  });

  it("answers the edition's id, the reader's reading, the other readers' and the tags beside the copy", async () => {
    // Given
    const api = new FetchBookshelfApi(inject("mockBaseUrl"));

    // When
    const answer = await api.add(
      lea.defaultBookshelf.id,
      onePiece1,
      "inventaire.io",
    );

    // Then
    assert(answer.outcome === "added", `the answer is a ${answer.outcome}`);
    expect(answer.editionId).toEqual(expect.any(String));
    expect(answer.readings).toEqual({
      mine: aReadingOrNull,
      others: readerReadings,
    });
    expect(answer.tags).toEqual(someTags);
  });

  it("answers the reader's wish and the other readers' beside the copy", async () => {
    // Given
    const api = new FetchBookshelfApi(inject("mockBaseUrl"));

    // When
    const answer = await api.add(
      lea.defaultBookshelf.id,
      onePiece1,
      "inventaire.io",
    );

    // Then
    assert(answer.outcome === "added", `the answer is a ${answer.outcome}`);
    expect(answer.wishes).toEqual({ mine: aWish, others: someReaderWishes });
  });

  it("answers the copy of an edition without ISBN", async () => {
    // Given
    const api = new FetchBookshelfApi(inject("mockBaseUrl"));

    // When
    const answer = await api.add(
      lea.defaultBookshelf.id,
      { ...onePiece1, isbn13: null },
      null,
    );

    // Then
    expect(answer.outcome).toBe("added");
  });

  it("answers a problem when the API refuses a field", async () => {
    // Given
    const api = new FetchBookshelfApi(inject("mockBaseUrl"));

    // When
    const answer = await api.add(
      lea.defaultBookshelf.id,
      { ...onePiece1, isbn13: "9782723488526" },
      "inventaire.io",
    );

    // Then
    expect(answer).toEqual({
      outcome: "problem",
      type: "/problems/validation",
    });
  });

  it("answers a problem when the reader owns no such bookshelf", async () => {
    // Given
    const api = new FetchBookshelfApi(inject("mockBaseUrl"));

    // When
    const answer = await api.add(
      "9e8d7c6b-5a4f-4e3d-8c2b-1a0f9e8d7c6b",
      onePiece1,
      "inventaire.io",
    );

    // Then
    expect(answer).toEqual({ outcome: "problem", type: "/problems/not-found" });
  });

  it("answers no problem for a 404 without a problem body", async () => {
    // Given
    const api = new FetchBookshelfApi("http://libris.invalid");
    vi.stubGlobal("fetch", () =>
      Promise.resolve(
        new Response("404 page not found", {
          status: 404,
          headers: { "Content-Type": "text/plain" },
        }),
      ),
    );

    // When
    const answer = api.add(lea.defaultBookshelf.id, onePiece1);

    // Then
    await expect(answer).rejects.toThrow();
  });

  it("says the add comes from the application", async () => {
    // Given
    const api = new FetchBookshelfApi("http://libris.invalid");
    const sent: RequestInit[] = [];
    vi.stubGlobal("fetch", (_url: string, init: RequestInit) => {
      sent.push(init);
      return Promise.resolve(
        new Response(
          JSON.stringify({
            id: "5e0c1b2a-3948-4d5e-8a6f-0b1c2d3e4f50",
            bookshelf: lea.defaultBookshelf,
            editionId: "0199c0de-2000-7000-8000-000000000001",
            myReading: null,
            readings: [],
            tags: [],
            myWish: null,
            wishes: [],
          }),
          { status: 201 },
        ),
      );
    });

    // When
    await api.add(lea.defaultBookshelf.id, onePiece1);

    // Then
    expect(sent[0]?.headers).toMatchObject({
      "X-Requested-With": "XMLHttpRequest",
    });
  });

  it("sends no cover source when none is given", async () => {
    // Given
    const api = new FetchBookshelfApi("http://libris.invalid");
    const sent: RequestInit[] = [];
    vi.stubGlobal("fetch", (_url: string, init: RequestInit) => {
      sent.push(init);
      return Promise.resolve(
        new Response(
          JSON.stringify({
            id: "5e0c1b2a-3948-4d5e-8a6f-0b1c2d3e4f50",
            bookshelf: lea.defaultBookshelf,
            editionId: "0199c0de-2000-7000-8000-000000000001",
            myReading: null,
            readings: [],
            tags: [],
            myWish: null,
            wishes: [],
          }),
          { status: 201 },
        ),
      );
    });

    // When
    await api.add(lea.defaultBookshelf.id, onePiece1);

    // Then
    expect(JSON.parse(sent[0]?.body as string)).toMatchObject({
      coverSource: null,
    });
  });

  it("answers the copy of a held edition, its id, the readings, the tags and the wishes", async () => {
    // Given
    const api = new FetchBookshelfApi(inject("mockBaseUrl"));

    // When
    const answer = await api.addHeld(
      lea.defaultBookshelf.id,
      "3c4d5e6f-7a8b-4c9d-8e0f-1a2b3c4d5e6f",
    );

    // Then
    expect(answer).toEqual({
      outcome: "added",
      copy: {
        id: expect.any(String),
        bookshelf: {
          id: expect.any(String),
          name: expect.any(String),
          role: expect.stringMatching(/^(OWNER|VIEWER)$/),
        },
      },
      editionId: expect.any(String),
      readings: { mine: aReadingOrNull, others: readerReadings },
      tags: someTags,
      wishes: { mine: aWish, others: someReaderWishes },
    });
  });

  it("answers a problem when the reader owns no such bookshelf to add a held edition to", async () => {
    // Given
    const api = new FetchBookshelfApi(inject("mockBaseUrl"));

    // When
    const answer = await api.addHeld(
      "9e8d7c6b-5a4f-4e3d-8c2b-1a0f9e8d7c6b",
      "3c4d5e6f-7a8b-4c9d-8e0f-1a2b3c4d5e6f",
    );

    // Then
    expect(answer).toEqual({ outcome: "problem", type: "/problems/not-found" });
  });

  it("answers a problem when Libris holds no such edition to add", async () => {
    // Given
    const api = new FetchBookshelfApi(inject("mockBaseUrl"));

    // When
    const answer = await api.addHeld(
      lea.defaultBookshelf.id,
      "5f6a7b8c-9d0e-4f1a-8b2c-3d4e5f6a7b8c",
    );

    // Then
    expect(answer).toEqual({ outcome: "problem", type: "/problems/not-found" });
  });

  it("answers a problem when the id of the edition to add is not one", async () => {
    // Given
    const api = new FetchBookshelfApi(inject("mockBaseUrl"));

    // When
    const answer = await api.addHeld(lea.defaultBookshelf.id, "not-a-uuid");

    // Then
    expect(answer).toEqual({
      outcome: "problem",
      type: "/problems/validation",
    });
  });

  it("says the add of a held edition comes from the application, sending nothing of it", async () => {
    // Given
    const api = new FetchBookshelfApi("http://libris.invalid");
    const sent: RequestInit[] = [];
    vi.stubGlobal("fetch", (_url: string, init: RequestInit) => {
      sent.push(init);
      return Promise.resolve(
        new Response(
          JSON.stringify({
            id: "5e0c1b2a-3948-4d5e-8a6f-0b1c2d3e4f50",
            bookshelf: lea.defaultBookshelf,
            editionId: "3c4d5e6f-7a8b-4c9d-8e0f-1a2b3c4d5e6f",
            myReading: null,
            readings: [],
            tags: [],
            myWish: null,
            wishes: [],
          }),
          { status: 201 },
        ),
      );
    });

    // When
    await api.addHeld(
      lea.defaultBookshelf.id,
      "3c4d5e6f-7a8b-4c9d-8e0f-1a2b3c4d5e6f",
    );

    // Then
    expect(sent[0]?.headers).toMatchObject({
      "X-Requested-With": "XMLHttpRequest",
    });
    expect(sent[0]?.body).toBeUndefined();
  });
});
