import { describe, expect, it } from "vitest";
import { asterixLeGaulois } from "../fixture/Editions";
import type {
  EditionReadings,
  ReaderReading,
  Reading,
} from "../domain/Reading";
import { FakeCatalogueApi } from "../fixture/FakeCatalogueApi";
import { FakeReadingsApi } from "../fixture/FakeReadingsApi";
import { FakeTagsApi } from "../fixture/FakeTagsApi";
import { FakeWishesApi } from "../fixture/FakeWishesApi";
import { chloe, lea } from "../fixture/Readers";
import { useFindCatalogueEdition } from "./useFindCatalogueEdition";

describe("useFindCatalogueEdition", () => {
  it("answers the edition Libris found", async () => {
    // Given
    const { state, find } = useFindCatalogueEdition(
      new FakeCatalogueApi([], { outcome: "found", edition: asterixLeGaulois }),
    );

    // When
    await find(asterixLeGaulois.id);

    // Then
    expect(state.value).toEqual({
      status: "found",
      edition: asterixLeGaulois,
      readings: { mine: null, others: [] },
      tags: [],
    });
  });

  it("answers the readings of the edition found", async () => {
    // Given
    const reading: Reading = { state: "READING", rating: null };
    const chloes: ReaderReading = {
      reader: { id: chloe.id, displayName: chloe.displayName },
      state: "FINISHED",
      rating: 4,
    };
    const { state, find } = useFindCatalogueEdition(
      new FakeCatalogueApi(
        [],
        { outcome: "found", edition: asterixLeGaulois },
        new FakeReadingsApi()
          .readerHasSet(reading, asterixLeGaulois)
          .anotherReaderHasSet([chloes], asterixLeGaulois),
      ),
    );

    // When
    await find(asterixLeGaulois.id);

    // Then
    expect(state.value).toMatchObject({
      readings: { mine: reading, others: [chloes] },
    });
  });

  it("holds the edition's tags once found", async () => {
    // Given
    const { state, find } = useFindCatalogueEdition(
      new FakeCatalogueApi(
        [],
        { outcome: "found", edition: asterixLeGaulois },
        new FakeReadingsApi(),
        new FakeTagsApi().readerHasPut(["manga"], asterixLeGaulois),
      ),
    );

    // When
    await find(asterixLeGaulois.id);

    // Then
    expect(state.value).toMatchObject({
      tags: [{ name: "manga", mine: true }],
    });
  });

  it("holds the edition's wishes once found", async () => {
    // Given
    const chloesWish = {
      reader: { id: chloe.id, displayName: chloe.displayName },
      wishedAt: new Date(2026, 11, 28),
    };
    const { state, find } = useFindCatalogueEdition(
      new FakeCatalogueApi(
        [],
        { outcome: "found", edition: asterixLeGaulois },
        new FakeReadingsApi(),
        new FakeTagsApi(),
        new FakeWishesApi(lea)
          .readerHasWished(asterixLeGaulois, new Date(2026, 11, 30))
          .anotherReaderHasWished(asterixLeGaulois, [chloesWish]),
      ),
    );

    // When
    await find(asterixLeGaulois.id);

    // Then
    expect(state.value).toMatchObject({
      wishes: {
        mine: { wishedAt: new Date(2026, 11, 30) },
        others: [chloesWish],
      },
    });
  });

  it("says there is no such edition when Libris answers none", async () => {
    // Given
    const { state, find } = useFindCatalogueEdition(
      new FakeCatalogueApi([], {
        outcome: "problem",
        type: "/problems/not-found",
      }),
    );
    const before = state.value;

    // When
    await find(asterixLeGaulois.id);

    // Then
    expect([before, state.value]).toEqual([
      { status: "loading" },
      { status: "notFound" },
    ]);
  });

  it("says there is no such edition when the id is not one", async () => {
    // Given
    const { state, find } = useFindCatalogueEdition(
      new FakeCatalogueApi([], {
        outcome: "problem",
        type: "/problems/validation",
      }),
    );

    // When
    await find("asterix");

    // Then
    expect(state.value).toEqual({ status: "notFound" });
  });

  it("is unavailable when Libris does not answer", async () => {
    // Given
    const { state, find } = useFindCatalogueEdition(
      new FakeCatalogueApi([], new TypeError("Failed to fetch")),
    );

    // When
    await find(asterixLeGaulois.id);

    // Then
    expect(state.value).toEqual({ status: "unavailable" });
  });

  it("keeps the edition found on screen while it is asked again", async () => {
    // Given
    const fewerCopies = {
      ...asterixLeGaulois,
      copies: asterixLeGaulois.copies.slice(1),
    };
    const { state, find, refresh } = useFindCatalogueEdition(
      new FakeCatalogueApi(
        [],
        [
          { outcome: "found", edition: asterixLeGaulois },
          { outcome: "found", edition: fewerCopies },
        ],
      ),
    );
    await find(asterixLeGaulois.id);

    // When
    const asking = refresh(asterixLeGaulois.id);
    const during = state.value;
    await asking;

    // Then
    expect([during, state.value]).toMatchObject([
      { status: "found", edition: asterixLeGaulois },
      { status: "found", edition: fewerCopies },
    ]);
  });

  it("reads another problem as no answer", async () => {
    // Given
    const { state, find } = useFindCatalogueEdition(
      new FakeCatalogueApi([], {
        outcome: "problem",
        type: "/problems/conflict",
      }),
    );

    // When
    await find(asterixLeGaulois.id);

    // Then
    expect(state.value).toEqual({ status: "unavailable" });
  });

  it("shows the edition it is given with the readings found, asking nothing", async () => {
    // Given
    const reading: Reading = { state: "READING", rating: null };
    const catalogueApi = new FakeCatalogueApi(
      [],
      [
        { outcome: "found", edition: asterixLeGaulois },
        new Error("asked again"),
      ],
      new FakeReadingsApi().readerHasSet(reading, asterixLeGaulois),
    );
    const { state, find, show } = useFindCatalogueEdition(catalogueApi);
    await find(asterixLeGaulois.id);
    const renamed = { ...asterixLeGaulois, title: "Astérix chez les Bretons" };

    // When
    show(renamed);

    // Then
    expect(state.value).toEqual({
      status: "found",
      edition: renamed,
      readings: { mine: reading, others: [] },
      tags: [],
    });
  });

  it("shows the edition with the readings, the tags and the wishes it is given, asking nothing", async () => {
    // Given
    const catalogueApi = new FakeCatalogueApi(
      [],
      [
        { outcome: "found", edition: asterixLeGaulois },
        new Error("asked again"),
      ],
    );
    const { state, find, show } = useFindCatalogueEdition(catalogueApi);
    await find(asterixLeGaulois.id);
    const chloeAsReader = { id: chloe.id, displayName: chloe.displayName };
    const readings: EditionReadings = {
      mine: { state: "READING", rating: null },
      others: [{ reader: chloeAsReader, state: "FINISHED", rating: 4 }],
    };
    const tags = [{ name: "manga", mine: true }];
    const wishes = {
      mine: null,
      others: [{ reader: chloeAsReader, wishedAt: new Date(2026, 11, 28) }],
    };

    // When
    show(asterixLeGaulois, { readings, tags, wishes });

    // Then
    expect(state.value).toEqual({
      status: "found",
      edition: asterixLeGaulois,
      readings,
      tags,
      wishes,
    });
  });

  it("shows nothing it is given before an edition is found", () => {
    // Given
    const { state, show } = useFindCatalogueEdition(new FakeCatalogueApi([]));

    // When
    show(asterixLeGaulois);

    // Then
    expect(state.value).toEqual({ status: "loading" });
  });
});
