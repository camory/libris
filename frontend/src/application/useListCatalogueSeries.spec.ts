import { describe, expect, it } from "vitest";
import type { Series } from "../domain/Series";
import { salon } from "../fixture/Editions";
import { FakeSeriesApi } from "../fixture/FakeSeriesApi";
import { later } from "../fixture/later";
import { useListCatalogueSeries } from "./useListCatalogueSeries";

describe("useListCatalogueSeries", () => {
  it("says none when Libris answers no series", async () => {
    // Given
    const { state, list } = useListCatalogueSeries(new FakeSeriesApi([]));
    const before = state.value;

    // When
    await list();

    // Then
    expect(before).toEqual({ status: "loading" });
    expect(state.value).toEqual({ status: "empty" });
  });

  it("lists the series Libris answers", async () => {
    // Given
    const { state, list } = useListCatalogueSeries(
      new FakeSeriesApi([onePiece]),
    );

    // When
    await list();

    // Then
    expect(state.value).toEqual({ status: "listed", series: [onePiece] });
  });

  it("says the bookshelf whose series are listed", async () => {
    // Given
    const { state, list } = useListCatalogueSeries(
      new FakeSeriesApi([onePiece, asterix]).onBookshelf(salon.id, [onePiece]),
    );

    // When
    await list(salon.id);

    // Then
    expect(state.value).toEqual({
      status: "listed",
      series: [onePiece],
      bookshelfId: salon.id,
    });
  });

  it("is empty for the bookshelf with no series", async () => {
    // Given
    const { state, list } = useListCatalogueSeries(
      new FakeSeriesApi([onePiece]),
    );

    // When
    await list(salon.id);

    // Then
    expect(state.value).toEqual({ status: "empty", bookshelfId: salon.id });
  });

  it("keeps the series listed while a bookshelf's answer is coming", async () => {
    // Given
    const seriesApi = new FakeSeriesApi([onePiece, asterix]);
    const { state, list } = useListCatalogueSeries(seriesApi);
    await list();
    seriesApi.owned = () => later<Series[]>().answer;

    // When
    void list(salon.id);

    // Then
    expect(state.value).toEqual({
      status: "listed",
      series: [onePiece, asterix],
    });
  });

  it("drops every series that come after a bookshelf's", async () => {
    // Given
    const everySeries = later<Series[]>();
    const { state, list } = useListCatalogueSeries(
      new FakeSeriesApi(everySeries.answer).onBookshelf(salon.id, [asterix]),
    );
    const everyAnswered = list();
    await list(salon.id);

    // When
    everySeries.arrives([onePiece, asterix]);
    await everyAnswered;

    // Then
    expect(state.value).toEqual({
      status: "listed",
      series: [asterix],
      bookshelfId: salon.id,
    });
  });

  it("drops the failure of every series that comes after a bookshelf's", async () => {
    // Given
    const everySeries = later<Series[]>();
    const { state, list } = useListCatalogueSeries(
      new FakeSeriesApi(everySeries.answer).onBookshelf(salon.id, [asterix]),
    );
    const everyAnswered = list();
    await list(salon.id);

    // When
    everySeries.fails(new TypeError("Failed to fetch"));
    await everyAnswered;

    // Then
    expect(state.value).toEqual({
      status: "listed",
      series: [asterix],
      bookshelfId: salon.id,
    });
  });

  it("is unavailable when Libris does not answer", async () => {
    // Given
    const { state, list } = useListCatalogueSeries(
      new FakeSeriesApi(new TypeError("Failed to fetch")),
    );

    // When
    const listed = list();

    // Then
    await expect(listed).resolves.toBeUndefined();
    expect(state.value).toEqual({ status: "unavailable" });
  });
});

const onePiece: Series = {
  id: "1a2b3c4d-5e6f-4a7b-8c9d-0e1f2a3b4c5d",
  name: "One piece",
  editionCount: 3,
  coverUrl: null,
  kind: "MANGA",
};

const asterix: Series = {
  id: "4d5e6f7a-8b9c-4d0e-9f1a-3b4c5d6e7f80",
  name: "Astérix",
  editionCount: 6,
  coverUrl: null,
  kind: "BD",
};
