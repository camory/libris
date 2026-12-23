import { describe, expect, it } from "vitest";
import { onePiece2 } from "../fixture/EditionPreviews";
import { asterixLeGaulois } from "../fixture/Editions";
import { FakeEditionsApi } from "../fixture/FakeEditionsApi";
import type { EditionsApi, SaveAnswer } from "./EditionsApi";
import { useSaveEdition } from "./useSaveEdition";

const id = "4d5e6f7a-8b9c-4d0e-9f1a-2b3c4d5e6f7a";

describe("useSaveEdition", () => {
  it("saves the edition under its id, without its ISBN", async () => {
    // Given
    const editionsApi = new FakeEditionsApi({
      outcome: "saved",
      edition: asterixLeGaulois,
    });
    const { save } = useSaveEdition(editionsApi);

    // When
    await save(id, onePiece2);

    // Then
    expect(editionsApi.asked).toEqual([
      {
        id,
        edition: {
          kind: "MANGA",
          title: "Aux prises avec Baggy et ses hommes",
          subtitle: null,
          contributions: [
            { name: "Eiichirō Oda", role: "WRITER" },
            { name: "Eiichirō Oda", role: "ARTIST" },
          ],
          series: { name: "One piece", volumeNumber: 2 },
          collection: "Shonen manga",
          publisher: "Glénat",
          publicationYear: 2013,
          language: "fr",
          pageCount: 208,
          summary: null,
        },
      },
    ]);
  });

  it("is saving while Libris has not answered", () => {
    // Given
    const { state, save } = useSaveEdition(new LibrisNotSaving());

    // When
    void save(id, onePiece2);

    // Then
    expect(state.value).toEqual({ status: "saving" });
  });

  it("is saved with the edition Libris answered", async () => {
    // Given
    const { state, save } = useSaveEdition(
      new FakeEditionsApi({ outcome: "saved", edition: asterixLeGaulois }),
    );

    // When
    await save(id, onePiece2);

    // Then
    expect(state.value).toEqual({ status: "saved", edition: asterixLeGaulois });
  });

  it("is not saved when Libris refuses the save", async () => {
    // Given
    const { state, save } = useSaveEdition(
      new FakeEditionsApi({ outcome: "problem", type: "/problems/validation" }),
    );

    // When
    await save(id, onePiece2);

    // Then
    expect(state.value).toEqual({ status: "notSaved" });
  });

  it("is not saved when Libris does not answer", async () => {
    // Given
    const { state, save } = useSaveEdition(
      new FakeEditionsApi(new TypeError("Failed to fetch")),
    );

    // When
    await save(id, onePiece2);

    // Then
    expect(state.value).toEqual({ status: "notSaved" });
  });

  it("is ready again once reset", async () => {
    // Given
    const { state, save, reset } = useSaveEdition(
      new FakeEditionsApi({ outcome: "problem", type: "/problems/validation" }),
    );
    await save(id, onePiece2);

    // When
    reset();

    // Then
    expect(state.value).toEqual({ status: "ready" });
  });
});

class LibrisNotSaving implements EditionsApi {
  save(): Promise<SaveAnswer> {
    return new Promise(() => {});
  }
}
