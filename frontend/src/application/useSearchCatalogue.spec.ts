import { describe, expect, it } from "vitest";
import {
  asterixEtSesAmis,
  asterixLeGaulois,
  lePetitPrince,
  romanceDawn,
  salon,
} from "../fixture/Editions";
import { FakeSearchApi } from "../fixture/FakeSearchApi";
import { later } from "../fixture/later";
import type { SearchPage } from "./SearchApi";
import { useSearchCatalogue } from "./useSearchCatalogue";

describe("useSearchCatalogue", () => {
  it("holds the editions of the first page", async () => {
    // Given
    const { state, search } = useSearchCatalogue(
      new FakeSearchApi({
        goscinny: [
          {
            editions: [romanceDawn, asterixLeGaulois],
            next: null,
            near: false,
          },
        ],
      }),
    );

    // When
    await search("goscinny");

    // Then
    expect(state.value).toEqual({
      status: "found",
      editions: [romanceDawn, asterixLeGaulois],
      loadingMore: false,
    });
  });

  it("holds the next page's editions after the first's", async () => {
    // Given
    const { state, search, searchMore } = useSearchCatalogue(
      new FakeSearchApi({ goscinny: [firstPage(), lastPage()] }),
    );
    await search("goscinny");

    // When
    await searchMore();

    // Then
    expect(state.value).toEqual({
      status: "found",
      editions: [romanceDawn, asterixLeGaulois],
      loadingMore: false,
    });
  });

  it("asks the next page of the same query after the last page's next", async () => {
    // Given
    const searchApi = new FakeSearchApi({
      goscinny: [firstPage(), lastPage()],
    });
    const { search, searchMore } = useSearchCatalogue(searchApi);
    await search("goscinny");

    // When
    await searchMore();

    // Then
    expect(searchApi.asked).toEqual([
      { query: "goscinny", after: null },
      { query: "goscinny", after: romanceDawn.id },
    ]);
  });

  it("asks both pages of the words searched in a bookshelf there", async () => {
    // Given
    const searchApi = new FakeSearchApi({
      goscinny: [firstPage(), lastPage()],
    });
    const { search, searchMore } = useSearchCatalogue(searchApi);
    await search("goscinny", salon.id);

    // When
    await searchMore();

    // Then
    expect(searchApi.asked).toEqual([
      { query: "goscinny", after: null, bookshelfId: salon.id },
      { query: "goscinny", after: romanceDawn.id, bookshelfId: salon.id },
    ]);
  });

  it("holds the editions shown, loading more, while the next page comes", async () => {
    // Given
    const { state, search, searchMore } = useSearchCatalogue(
      new FakeSearchApi({
        goscinny: [firstPage(), new Promise(() => {})],
      }),
    );
    await search("goscinny");

    // When
    void searchMore();

    // Then
    expect(state.value).toEqual({
      status: "found",
      editions: [romanceDawn],
      loadingMore: true,
    });
  });

  it("holds the nearest of both pages, still said near", async () => {
    // Given
    const { state, search, searchMore } = useSearchCatalogue(
      new FakeSearchApi({ asterik: [firstPage(true), lastPage(true)] }),
    );
    await search("asterik");

    // When
    await searchMore();

    // Then
    expect(state.value).toEqual({
      status: "near",
      query: "asterik",
      editions: [romanceDawn, asterixLeGaulois],
      loadingMore: false,
    });
  });

  it("holds the nearest of both pages with the bookshelf searched", async () => {
    // Given
    const { state, search, searchMore } = useSearchCatalogue(
      new FakeSearchApi({
        asterik: [
          firstPage(true),
          { editions: [asterixEtSesAmis], next: null, near: true },
        ],
      }),
    );
    await search("asterik", salon.id);

    // When
    await searchMore();

    // Then
    expect(state.value).toEqual({
      status: "near",
      query: "asterik",
      bookshelfId: salon.id,
      editions: [romanceDawn, asterixEtSesAmis],
      loadingMore: false,
    });
  });

  it("holds the nearest still said near when the next page holds no edition", async () => {
    // Given
    const { state, search, searchMore } = useSearchCatalogue(
      new FakeSearchApi({
        asterik: [firstPage(true), { editions: [], next: null, near: false }],
      }),
    );
    await search("asterik");

    // When
    await searchMore();

    // Then
    expect(state.value).toEqual({
      status: "near",
      query: "asterik",
      editions: [romanceDawn],
      loadingMore: false,
    });
  });

  it("asks nothing more after a page naming no next", async () => {
    // Given
    const searchApi = new FakeSearchApi({ goscinny: [lastPage()] });
    const { search, searchMore } = useSearchCatalogue(searchApi);
    await search("goscinny");

    // When
    await searchMore();

    // Then
    expect(searchApi.asked).toEqual([{ query: "goscinny", after: null }]);
  });

  it("asks nothing while the next page comes", async () => {
    // Given
    const searchApi = new FakeSearchApi({
      goscinny: [firstPage(), new Promise(() => {})],
    });
    const { search, searchMore } = useSearchCatalogue(searchApi);
    await search("goscinny");
    void searchMore();

    // When
    await searchMore();

    // Then
    expect(searchApi.asked).toHaveLength(2);
  });

  it("holds no match, with the query asked, when the answer holds no edition", async () => {
    // Given
    const { state, search } = useSearchCatalogue(
      new FakeSearchApi({
        gaston: [{ editions: [], next: null, near: false }],
      }),
    );

    // When
    await search(" gaston ");

    // Then
    expect(state.value).toEqual({ status: "nothing", query: "gaston" });
  });

  it("holds no match, with the bookshelf searched, when no edition is there", async () => {
    // Given
    const { state, search } = useSearchCatalogue(
      new FakeSearchApi({
        prince: [{ editions: [lePetitPrince], next: null, near: false }],
      }),
    );

    // When
    await search("prince", salon.id);

    // Then
    expect(state.value).toEqual({
      status: "nothing",
      query: "prince",
      bookshelfId: salon.id,
    });
  });

  it("holds the nearest, with the query asked, when the answer is said near", async () => {
    // Given
    const { state, search } = useSearchCatalogue(
      new FakeSearchApi({
        asterik: [{ editions: [asterixLeGaulois], next: null, near: true }],
      }),
    );

    // When
    await search("asterik");

    // Then
    expect(state.value).toEqual({
      status: "near",
      query: "asterik",
      editions: [asterixLeGaulois],
      loadingMore: false,
    });
  });

  it("asks the words without the spaces at their ends", async () => {
    // Given
    const searchApi = new FakeSearchApi({
      goscinny: [{ editions: [], next: null, near: false }],
    });
    const { search } = useSearchCatalogue(searchApi);

    // When
    await search(" goscinny ");

    // Then
    expect(searchApi.asked).toEqual([{ query: "goscinny", after: null }]);
  });

  it("asks nothing under two characters", async () => {
    // Given
    const searchApi = new FakeSearchApi();
    const { search } = useSearchCatalogue(searchApi);

    // When
    await search(" g ");

    // Then
    expect(searchApi.asked).toEqual([]);
  });

  it("shows the whole catalogue again under two characters", async () => {
    // Given
    const { state, search } = useSearchCatalogue(
      new FakeSearchApi({
        goscinny: [{ editions: [romanceDawn], next: null, near: false }],
      }),
    );
    await search("goscinny");

    // When
    await search("g");

    // Then
    expect(state.value).toEqual({ status: "ready" });
  });

  it("keeps the editions found while the next search is answered", async () => {
    // Given
    const { state, search } = useSearchCatalogue(
      new FakeSearchApi({
        goscinny: [{ editions: [romanceDawn], next: null, near: false }],
        oda: [new Promise(() => {})],
      }),
    );
    await search("goscinny");

    // When
    void search("oda");

    // Then
    expect(state.value).toEqual({
      status: "found",
      editions: [romanceDawn],
      loadingMore: false,
    });
  });

  it("holds Libris unavailable, no edition, when the first page does not come", async () => {
    // Given
    const { state, search } = useSearchCatalogue(
      new FakeSearchApi({ goscinny: [new TypeError("Failed to fetch")] }),
    );

    // When
    await search("goscinny");

    // Then
    expect(state.value).toEqual({
      status: "unavailable",
      query: "goscinny",
      editions: [],
      near: false,
    });
  });

  it("lists no edition of the search shown when the next search does not come", async () => {
    // Given
    const { state, search } = useSearchCatalogue(
      new FakeSearchApi({
        goscinny: [lastPage()],
        oda: [new TypeError("Failed to fetch")],
      }),
    );
    await search("goscinny");

    // When
    await search("oda");

    // Then
    expect(state.value).toEqual({
      status: "unavailable",
      query: "oda",
      editions: [],
      near: false,
    });
  });

  it("keeps the editions listed when the next page does not come", async () => {
    // Given
    const { state, search, searchMore } = useSearchCatalogue(
      new FakeSearchApi({
        goscinny: [firstPage(), new TypeError("Failed to fetch")],
      }),
    );
    await search("goscinny");

    // When
    await searchMore();

    // Then
    expect(state.value).toEqual({
      status: "unavailable",
      query: "goscinny",
      editions: [romanceDawn],
      near: false,
    });
  });

  it("keeps the nearest said near when their next page does not come", async () => {
    // Given
    const { state, search, searchMore } = useSearchCatalogue(
      new FakeSearchApi({
        goscinny: [firstPage(true), new TypeError("Failed to fetch")],
      }),
    );
    await search("goscinny");

    // When
    await searchMore();

    // Then
    expect(state.value).toEqual({
      status: "unavailable",
      query: "goscinny",
      editions: [romanceDawn],
      near: true,
    });
  });

  it("keeps the bookshelf of the nearest when their next page does not come", async () => {
    // Given
    const { state, search, searchMore } = useSearchCatalogue(
      new FakeSearchApi({
        asterik: [firstPage(true), new TypeError("Failed to fetch")],
      }),
    );
    await search("asterik", salon.id);

    // When
    await searchMore();

    // Then
    expect(state.value).toEqual({
      status: "unavailable",
      query: "asterik",
      bookshelfId: salon.id,
      editions: [romanceDawn],
      near: true,
    });
  });

  it("asks nothing more once a next page did not come", async () => {
    // Given
    const searchApi = new FakeSearchApi({
      goscinny: [firstPage(), new TypeError("Failed to fetch")],
    });
    const { search, searchMore } = useSearchCatalogue(searchApi);
    await search("goscinny");
    await searchMore();

    // When
    await searchMore();

    // Then
    expect(searchApi.asked).toHaveLength(2);
  });

  it("holds the latest search's answer when an earlier one arrives after it", async () => {
    // Given
    const goscinny = later<SearchPage>();
    const oda = later<SearchPage>();
    const { state, search } = useSearchCatalogue(
      new FakeSearchApi({ goscinny: [goscinny.answer], oda: [oda.answer] }),
    );
    const earlier = search("goscinny");
    const latest = search("oda");

    // When
    oda.arrives({ editions: [romanceDawn], next: null, near: false });
    await latest;
    goscinny.arrives({ editions: [asterixLeGaulois], next: null, near: false });
    await earlier;

    // Then
    expect(state.value).toEqual({
      status: "found",
      editions: [romanceDawn],
      loadingMore: false,
    });
  });

  it("asks the latest search's next page after an earlier answer arrives late", async () => {
    // Given
    const goscinny = later<SearchPage>();
    const oda = later<SearchPage>();
    const searchApi = new FakeSearchApi({
      goscinny: [goscinny.answer],
      oda: [oda.answer, lastPage()],
    });
    const { search, searchMore } = useSearchCatalogue(searchApi);
    const earlier = search("goscinny");
    const latest = search("oda");
    oda.arrives(firstPage());
    await latest;
    goscinny.arrives({
      editions: [asterixLeGaulois],
      next: asterixLeGaulois.id,
      near: false,
    });
    await earlier;

    // When
    await searchMore();

    // Then
    expect(searchApi.asked.at(-1)).toEqual({
      query: "oda",
      after: romanceDawn.id,
    });
  });

  it("drops a next page of an earlier search arriving after the latest search's answer", async () => {
    // Given
    const nextPage = later<SearchPage>();
    const { state, search, searchMore } = useSearchCatalogue(
      new FakeSearchApi({
        goscinny: [firstPage(), nextPage.answer],
        oda: [{ editions: [lePetitPrince], next: null, near: false }],
      }),
    );
    await search("goscinny");
    const more = searchMore();
    await search("oda");

    // When
    nextPage.arrives(lastPage());
    await more;

    // Then
    expect(state.value).toEqual({
      status: "found",
      editions: [lePetitPrince],
      loadingMore: false,
    });
  });

  it("drops a next page asked while a later search is coming", async () => {
    // Given
    const nextPage = later<SearchPage>();
    const oda = later<SearchPage>();
    const { state, search, searchMore } = useSearchCatalogue(
      new FakeSearchApi({
        goscinny: [firstPage(), nextPage.answer],
        oda: [oda.answer],
      }),
    );
    await search("goscinny");
    const latest = search("oda");
    const more = searchMore();

    // When
    oda.arrives({ editions: [lePetitPrince], next: null, near: false });
    await latest;
    nextPage.arrives(lastPage());
    await more;

    // Then
    expect(state.value).toEqual({
      status: "found",
      editions: [lePetitPrince],
      loadingMore: false,
    });
  });

  it("drops an earlier answer to the same query asked again", async () => {
    // Given
    const first = later<SearchPage>();
    const second = later<SearchPage>();
    const { state, search } = useSearchCatalogue(
      new FakeSearchApi({ goscinny: [first.answer, second.answer] }),
    );
    const earlier = search("goscinny");
    const latest = search("goscinny");

    // When
    second.arrives({ editions: [romanceDawn], next: null, near: false });
    await latest;
    first.arrives({ editions: [asterixLeGaulois], next: null, near: false });
    await earlier;

    // Then
    expect(state.value).toEqual({
      status: "found",
      editions: [romanceDawn],
      loadingMore: false,
    });
  });

  it("drops an earlier search's failure arriving after the latest search's answer", async () => {
    // Given
    const goscinny = later<SearchPage>();
    const { state, search } = useSearchCatalogue(
      new FakeSearchApi({
        goscinny: [goscinny.answer],
        oda: [{ editions: [lePetitPrince], next: null, near: false }],
      }),
    );
    const earlier = search("goscinny");
    await search("oda");

    // When
    goscinny.fails(new TypeError("Failed to fetch"));
    await earlier;

    // Then
    expect(state.value).toEqual({
      status: "found",
      editions: [lePetitPrince],
      loadingMore: false,
    });
  });

  it("drops a failing next page of an earlier search", async () => {
    // Given
    const nextPage = later<SearchPage>();
    const { state, search, searchMore } = useSearchCatalogue(
      new FakeSearchApi({
        goscinny: [firstPage(), nextPage.answer],
        oda: [{ editions: [lePetitPrince], next: null, near: false }],
      }),
    );
    await search("goscinny");
    const more = searchMore();
    await search("oda");

    // When
    nextPage.fails(new TypeError("Failed to fetch"));
    await more;

    // Then
    expect(state.value).toEqual({
      status: "found",
      editions: [lePetitPrince],
      loadingMore: false,
    });
  });

  it("shows the whole catalogue when a search arrives after the box is emptied", async () => {
    // Given
    const goscinny = later<SearchPage>();
    const { state, search } = useSearchCatalogue(
      new FakeSearchApi({ goscinny: [goscinny.answer] }),
    );
    const earlier = search("goscinny");
    await search("");

    // When
    goscinny.arrives({ editions: [romanceDawn], next: null, near: false });
    await earlier;

    // Then
    expect(state.value).toEqual({ status: "ready" });
  });

  function firstPage(near = false): SearchPage {
    return { editions: [romanceDawn], next: romanceDawn.id, near };
  }

  function lastPage(near = false): SearchPage {
    return { editions: [asterixLeGaulois], next: null, near };
  }
});
