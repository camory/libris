import { describe, expect, it } from "vitest";
import type { CatalogueApi, CataloguePage } from "./CatalogueApi";
import {
  asterixEtSesAmis,
  asterixLeGaulois,
  bibliothequeDeLea,
  lePetitPrince,
  romanceDawn,
  salon,
} from "../fixture/Editions";
import { FakeCatalogueApi } from "../fixture/FakeCatalogueApi";
import { later } from "../fixture/later";
import { useBrowseCatalogue } from "./useBrowseCatalogue";

describe("useBrowseCatalogue", () => {
  it("is loading until the first page comes", () => {
    // Given
    const { state, browse } = useBrowseCatalogue(
      new FakeCatalogueApi([{ editions: [], next: null }]),
    );

    // When
    void browse();

    // Then
    expect(state.value).toEqual({ status: "loading" });
  });

  it("asks for the first page", async () => {
    // Given
    const catalogueApi = new FakeCatalogueApi([{ editions: [], next: null }]);
    const { browse } = useBrowseCatalogue(catalogueApi);

    // When
    await browse();

    // Then
    expect(catalogueApi.asked).toEqual([null]);
  });

  it("is empty when the first page holds no edition", async () => {
    // Given
    const { state, browse } = useBrowseCatalogue(
      new FakeCatalogueApi([{ editions: [], next: null }]),
    );

    // When
    await browse();

    // Then
    expect(state.value).toEqual({ status: "empty" });
  });

  it("lists the editions of the first page", async () => {
    // Given
    const { state, browse } = useBrowseCatalogue(
      new FakeCatalogueApi([
        { editions: [asterixLeGaulois, romanceDawn], next: null },
      ]),
    );

    // When
    await browse();

    // Then
    expect(state.value).toEqual({
      status: "listed",
      editions: [asterixLeGaulois, romanceDawn],
    });
  });
  it("is unavailable when the first page does not come", async () => {
    // Given
    const { state, browse } = useBrowseCatalogue(
      new FakeCatalogueApi([new TypeError("Failed to fetch")]),
    );

    // When
    await browse();

    // Then
    expect(state.value).toEqual({ status: "unavailable", editions: [] });
  });
  it("is unavailable when the catalogue refuses the page", async () => {
    // Given
    const { state, browse } = useBrowseCatalogue(
      new FakeCatalogueApi([Error("The catalogue answered 503")]),
    );

    // When
    await browse();

    // Then
    expect(state.value).toEqual({ status: "unavailable", editions: [] });
  });

  it("lists the next page after the first", async () => {
    // Given
    const { state, browse } = useBrowseCatalogue(
      new FakeCatalogueApi([firstPage(), lastPage()]),
    );
    await browse();

    // When
    await browse();

    // Then
    expect(state.value).toEqual({
      status: "listed",
      editions: [asterixLeGaulois, asterixEtSesAmis, romanceDawn],
    });
  });

  it("asks the next page with the next of the page received", async () => {
    // Given
    const catalogueApi = new FakeCatalogueApi([firstPage(), lastPage()]);
    const { browse } = useBrowseCatalogue(catalogueApi);
    await browse();

    // When
    await browse();

    // Then
    expect(catalogueApi.asked).toEqual([null, asterixEtSesAmis.id]);
  });

  it("asks no page after the last", async () => {
    // Given
    const catalogueApi = new FakeCatalogueApi([firstPage(), lastPage()]);
    const { state, browse } = useBrowseCatalogue(catalogueApi);
    await browse();
    await browse();

    // When
    await browse();

    // Then
    expect(catalogueApi.asked).toEqual([null, asterixEtSesAmis.id]);
    expect(state.value).toEqual({
      status: "listed",
      editions: [asterixLeGaulois, asterixEtSesAmis, romanceDawn],
    });
  });

  it("is loading more while the next page is coming", async () => {
    // Given
    const { state, browse } = useBrowseCatalogue(
      new FakeCatalogueApi([firstPage(), lastPage()]),
    );
    await browse();

    // When
    void browse();

    // Then
    expect(state.value).toEqual({
      status: "loadingMore",
      editions: [asterixLeGaulois, asterixEtSesAmis],
    });
  });

  it("asks the next page once while it is on its way", async () => {
    // Given
    const catalogueApi = new FakeCatalogueApi([firstPage(), lastPage()]);
    const { browse } = useBrowseCatalogue(catalogueApi);
    await browse();
    void browse();

    // When
    await browse();

    // Then
    expect(catalogueApi.asked).toEqual([null, asterixEtSesAmis.id]);
  });

  it("is unavailable with the rows listed when the next page does not come", async () => {
    // Given
    const { state, browse } = useBrowseCatalogue(
      new FakeCatalogueApi([firstPage(), new TypeError("Failed to fetch")]),
    );
    await browse();

    // When
    await browse();

    // Then
    expect(state.value).toEqual({
      status: "unavailable",
      editions: [asterixLeGaulois, asterixEtSesAmis],
    });
  });

  it("asks nothing more once a page did not come", async () => {
    // Given
    const catalogueApi = new FakeCatalogueApi([
      firstPage(),
      new TypeError("Failed to fetch"),
      lastPage(),
    ]);
    const { state, browse } = useBrowseCatalogue(catalogueApi);
    await browse();
    await browse();

    // When
    await browse();

    // Then
    expect(catalogueApi.asked).toEqual([null, asterixEtSesAmis.id]);
    expect(state.value).toEqual({
      status: "unavailable",
      editions: [asterixLeGaulois, asterixEtSesAmis],
    });
  });

  it("asks each page for the tag", async () => {
    // Given
    const catalogueApi = askedByTag([firstPage(), lastPage()]);
    const { browse } = useBrowseCatalogue(catalogueApi, "manga");
    await browse();

    // When
    await browse();

    // Then
    expect(catalogueApi.asked).toEqual([
      { after: null, tag: "manga" },
      { after: asterixEtSesAmis.id, tag: "manga" },
    ]);
  });

  it("asks each page for the bookshelf chosen, from its first", async () => {
    // Given
    const catalogueApi = askedByBookshelf([
      firstPage(),
      pageOfSalon(),
      lastPage(),
    ]);
    const { browse, narrowTo } = useBrowseCatalogue(catalogueApi);
    await browse();

    // When
    await narrowTo(salon.id);
    await browse();

    // Then
    expect(catalogueApi.asked).toEqual([
      { after: null, bookshelfId: undefined },
      { after: null, bookshelfId: salon.id },
      { after: romanceDawn.id, bookshelfId: salon.id },
    ]);
  });

  it("is empty for the bookshelf whose first page holds no edition", async () => {
    // Given
    const { state, browse, narrowTo } = useBrowseCatalogue(
      askedByBookshelf([firstPage(), { editions: [], next: null }]),
    );
    await browse();

    // When
    await narrowTo(salon.id);

    // Then
    expect(state.value).toEqual({ status: "empty", bookshelfId: salon.id });
  });

  it("keeps the rows listed while a bookshelf's answer is coming", async () => {
    // Given
    const { state, browse, narrowTo } = useBrowseCatalogue(
      askedByBookshelf([
        firstPage(),
        later<CataloguePage>().answer,
        later<CataloguePage>().answer,
      ]),
    );
    await browse();
    void browse();

    // When
    void narrowTo(salon.id);

    // Then
    expect(state.value).toEqual({
      status: "listed",
      editions: [asterixLeGaulois, asterixEtSesAmis],
    });
  });

  it("asks no next page while a bookshelf's answer is coming", async () => {
    // Given
    const catalogueApi = askedByBookshelf([
      firstPage(),
      later<CataloguePage>().answer,
    ]);
    const { browse, narrowTo } = useBrowseCatalogue(catalogueApi);
    await browse();
    void narrowTo(salon.id);

    // When
    void browse();

    // Then
    expect(catalogueApi.asked).toEqual([
      { after: null, bookshelfId: undefined },
      { after: null, bookshelfId: salon.id },
    ]);
  });

  it("drops a bookshelf's page that comes after a later choice's", async () => {
    // Given
    const ofTheSalon = later<CataloguePage>();
    const { state, browse, narrowTo } = useBrowseCatalogue(
      askedByBookshelf([firstPage(), ofTheSalon.answer, pageOfLea()]),
    );
    await browse();
    const salonAnswered = narrowTo(salon.id);
    await narrowTo(bibliothequeDeLea.id);

    // When
    ofTheSalon.arrives(pageOfSalon());
    await salonAnswered;

    // Then
    expect(state.value).toEqual({
      status: "listed",
      editions: [lePetitPrince],
    });
  });

  it("drops a next page that comes after a later choice's answer", async () => {
    // Given
    const nextPage = later<CataloguePage>();
    const { state, browse, narrowTo } = useBrowseCatalogue(
      askedByBookshelf([firstPage(), nextPage.answer, pageOfLea()]),
    );
    await browse();
    const nextAnswered = browse();
    await narrowTo(bibliothequeDeLea.id);

    // When
    nextPage.arrives(lastPage());
    await nextAnswered;

    // Then
    expect(state.value).toEqual({
      status: "listed",
      editions: [lePetitPrince],
    });
  });

  it("drops a bookshelf's failure that comes after a later choice's answer", async () => {
    // Given
    const ofTheSalon = later<CataloguePage>();
    const { state, browse, narrowTo } = useBrowseCatalogue(
      askedByBookshelf([firstPage(), ofTheSalon.answer, pageOfLea()]),
    );
    await browse();
    const salonAnswered = narrowTo(salon.id);
    await narrowTo(bibliothequeDeLea.id);

    // When
    ofTheSalon.fails(new TypeError("Failed to fetch"));
    await salonAnswered;

    // Then
    expect(state.value).toEqual({
      status: "listed",
      editions: [lePetitPrince],
    });
  });

  it("is unavailable with no row when a bookshelf's answer does not come", async () => {
    // Given
    const ofTheSalon = later<CataloguePage>();
    const { state, browse, narrowTo } = useBrowseCatalogue(
      askedByBookshelf([firstPage(), ofTheSalon.answer]),
    );
    await browse();
    const salonAnswered = narrowTo(salon.id);

    // When
    ofTheSalon.fails(new TypeError("Failed to fetch"));
    await salonAnswered;

    // Then
    expect(state.value).toEqual({ status: "unavailable", editions: [] });
  });

  function firstPage() {
    return {
      editions: [asterixLeGaulois, asterixEtSesAmis],
      next: asterixEtSesAmis.id,
    };
  }

  function lastPage() {
    return { editions: [romanceDawn], next: null };
  }

  function askedByTag(pages: CataloguePage[]) {
    const asked: { after: string | null; tag?: string }[] = [];
    return {
      asked,
      browse(after: string | null, tag?: string): Promise<CataloguePage> {
        asked.push({ after, tag });
        return Promise.resolve(pages[asked.length - 1]!);
      },
      find: () => Promise.reject(Error("no find in this case")),
      latest: () => Promise.reject(Error("no latest in this case")),
    } satisfies CatalogueApi & { asked: unknown };
  }

  function askedByBookshelf(
    answers: (CataloguePage | Promise<CataloguePage>)[],
  ) {
    const asked: { after: string | null; bookshelfId?: string }[] = [];
    return {
      asked,
      browse(
        after: string | null,
        _tag?: string,
        bookshelfId?: string,
      ): Promise<CataloguePage> {
        asked.push({ after, bookshelfId });
        return Promise.resolve(answers[asked.length - 1]!);
      },
      find: () => Promise.reject(Error("no find in this case")),
      latest: () => Promise.reject(Error("no latest in this case")),
    } satisfies CatalogueApi & { asked: unknown };
  }

  function pageOfSalon() {
    return {
      editions: [asterixEtSesAmis, romanceDawn],
      next: romanceDawn.id,
    };
  }

  function pageOfLea() {
    return { editions: [lePetitPrince], next: null };
  }
});
