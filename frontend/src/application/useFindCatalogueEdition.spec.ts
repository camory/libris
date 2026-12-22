import { describe, expect, it } from "vitest";
import { asterixLeGaulois } from "../fixture/Editions";
import type { HouseholdReading, Reading } from "../domain/Reading";
import { FakeCatalogueApi } from "../fixture/FakeCatalogueApi";
import { FakeReadingsApi } from "../fixture/FakeReadingsApi";
import { FakeTagsApi } from "../fixture/FakeTagsApi";
import { chloe } from "../fixture/Readers";
import { useFindCatalogueEdition } from "./useFindCatalogueEdition";

describe("useFindCatalogueEdition", () => {
  it("answers the ouvrage Libris found", async () => {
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
      readings: { mine: null, household: [] },
      tags: [],
    });
  });

  it("answers the readings of the ouvrage found", async () => {
    // Given
    const reading: Reading = { state: "READING", rating: null };
    const chloes: HouseholdReading = {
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
          .householdHasSet([chloes], asterixLeGaulois),
      ),
    );

    // When
    await find(asterixLeGaulois.id);

    // Then
    expect(state.value).toMatchObject({
      readings: { mine: reading, household: [chloes] },
    });
  });

  it("holds the ouvrage's tags once found", async () => {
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

  it("says there is no such ouvrage when Libris answers none", async () => {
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

  it("says there is no such ouvrage when the id is not one", async () => {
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

  it("keeps the ouvrage found on screen while it is asked again", async () => {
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

  it("shows the ouvrage it is given with the readings found, asking nothing", async () => {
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
      readings: { mine: reading, household: [] },
      tags: [],
    });
  });

  it("shows nothing it is given before an ouvrage is found", () => {
    // Given
    const { state, show } = useFindCatalogueEdition(new FakeCatalogueApi([]));

    // When
    show(asterixLeGaulois);

    // Then
    expect(state.value).toEqual({ status: "loading" });
  });
});
