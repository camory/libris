import { afterEach, describe, expect, inject, it, vi } from "vitest";
import { onePiece1 } from "../../fixture/EditionPreviews";
import { anEdition } from "../../fixture/EditionShapes";
import { aWish, someReaderWishes } from "../../fixture/WishShapes";
import { FetchWishesApi } from "./FetchWishesApi";

describe("FetchWishesApi", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("answers the wish made by the edition's id", async () => {
    // Given
    const api = new FetchWishesApi(inject("mockBaseUrl"));

    // When
    const answer = await api.wish("3c4d5e6f-7a8b-4c9d-8e0f-1a2b3c4d5e6f");

    // Then
    expect(answer).toEqual({ outcome: "wished", wish: aWish });
  });

  it("answers a problem when Libris holds no such edition", async () => {
    // Given
    const api = new FetchWishesApi(inject("mockBaseUrl"));

    // When
    const answer = await api.wish("5f6a7b8c-9d0e-4f1a-8b2c-3d4e5f6a7b8c");

    // Then
    expect(answer).toEqual({ outcome: "problem", type: "/problems/not-found" });
  });

  it("answers a problem when the id of the edition wished is not one", async () => {
    // Given
    const api = new FetchWishesApi(inject("mockBaseUrl"));

    // When
    const answer = await api.wish("not-a-uuid");

    // Then
    expect(answer).toEqual({
      outcome: "problem",
      type: "/problems/validation",
    });
  });

  it("says the wish by the id comes from the application", async () => {
    // Given
    const api = new FetchWishesApi("http://libris.invalid");
    const sent: RequestInit[] = [];
    vi.stubGlobal("fetch", (_url: string, init: RequestInit) => {
      sent.push(init);
      return Promise.resolve(
        Response.json({ wishedAt: "2026-12-29T18:30:00Z" }, { status: 200 }),
      );
    });

    // When
    await api.wish("3c4d5e6f-7a8b-4c9d-8e0f-1a2b3c4d5e6f");

    // Then
    expect(sent[0]).toMatchObject({
      method: "PUT",
      headers: { "X-Requested-With": "XMLHttpRequest" },
    });
  });

  it("answers the edition wished whole, its id and who wishes it", async () => {
    // Given
    const api = new FetchWishesApi(inject("mockBaseUrl"));

    // When
    const answer = await api.wishEdition(onePiece1, "inventaire.io");

    // Then
    expect(answer).toEqual({
      outcome: "wished",
      editionId: expect.any(String),
      wishes: { mine: aWish, others: someReaderWishes },
    });
  });

  it("answers a problem when Libris refuses a field of the edition", async () => {
    // Given
    const api = new FetchWishesApi(inject("mockBaseUrl"));

    // When
    const answer = await api.wishEdition(
      { ...onePiece1, isbn13: "9782723488526" },
      "inventaire.io",
    );

    // Then
    expect(answer).toEqual({
      outcome: "problem",
      type: "/problems/validation",
    });
  });

  it("says the wish of an edition whole comes from the application", async () => {
    // Given
    const api = new FetchWishesApi("http://libris.invalid");
    const sent: RequestInit[] = [];
    vi.stubGlobal("fetch", (_url: string, init: RequestInit) => {
      sent.push(init);
      return Promise.resolve(
        Response.json(
          {
            editionId: "0199c0de-2000-7000-8000-000000000001",
            myWish: { wishedAt: "2026-12-29T18:30:00Z" },
            wishes: [],
          },
          { status: 201 },
        ),
      );
    });

    // When
    await api.wishEdition(onePiece1);

    // Then
    expect(sent[0]).toMatchObject({
      method: "POST",
      headers: { "X-Requested-With": "XMLHttpRequest" },
    });
  });

  it("takes a wish back", async () => {
    // Given
    const api = new FetchWishesApi(inject("mockBaseUrl"));

    // When
    const takenBack = api.takeBack("3c4d5e6f-7a8b-4c9d-8e0f-1a2b3c4d5e6f");

    // Then
    await expect(takenBack).resolves.toBeUndefined();
  });

  it("fails when Libris refuses the wish taken back", async () => {
    // Given
    const api = new FetchWishesApi(inject("mockBaseUrl"));

    // When
    const takenBack = api.takeBack("not-a-uuid");

    // Then
    await expect(takenBack).rejects.toThrow("400");
  });

  it("says the wish taken back comes from the application", async () => {
    // Given
    const api = new FetchWishesApi("http://libris.invalid");
    const sent: RequestInit[] = [];
    vi.stubGlobal("fetch", (_url: string, init: RequestInit) => {
      sent.push(init);
      return Promise.resolve(new Response(null, { status: 204 }));
    });

    // When
    await api.takeBack("3c4d5e6f-7a8b-4c9d-8e0f-1a2b3c4d5e6f");

    // Then
    expect(sent[0]).toMatchObject({
      method: "DELETE",
      headers: { "X-Requested-With": "XMLHttpRequest" },
    });
  });

  it("answers the readers who share and every edition wished", async () => {
    // Given
    const api = new FetchWishesApi(inject("mockBaseUrl"));

    // When
    const wishes = await api.wishes();

    // Then
    expect(wishes.readers.length).toBeGreaterThan(0);
    for (const reader of wishes.readers) {
      expect(reader).toEqual({
        id: expect.any(String),
        displayName: expect.any(String),
      });
    }
    expect(wishes.editions.length).toBeGreaterThan(0);
    for (const wished of wishes.editions) {
      expect(wished).toEqual({ edition: anEdition, wishes: someReaderWishes });
    }
  });

  it("fails when Libris does not answer the wishes", async () => {
    // Given
    const api = new FetchWishesApi("http://libris.invalid");
    vi.stubGlobal("fetch", () =>
      Promise.resolve(new Response("Internal Server Error", { status: 500 })),
    );

    // When
    const wishes = api.wishes();

    // Then
    await expect(wishes).rejects.toThrow("500");
  });
});
