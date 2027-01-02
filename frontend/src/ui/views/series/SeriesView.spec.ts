import { BookOpen, CircleAlert } from "@lucide/vue";
import { fireEvent, within } from "@testing-library/dom";
import { flushPromises, mount } from "@vue/test-utils";
import { afterEach, describe, expect, it } from "vitest";
import type { Router } from "vue-router";
import {
  bookshelvesApiKey,
  type BookshelvesApi,
} from "../../../application/BookshelvesApi";
import { meApiKey } from "../../../application/MeApi";
import { seriesApiKey, type SeriesApi } from "../../../application/SeriesApi";
import type { Series } from "../../../domain/Series";
import { bibliothequeDeLea, salon } from "../../../fixture/Editions";
import { FakeBookshelvesApi } from "../../../fixture/FakeBookshelvesApi";
import { FakeMeApi } from "../../../fixture/FakeMeApi";
import { FakeSeriesApi } from "../../../fixture/FakeSeriesApi";
import { later } from "../../../fixture/later";
import { lea } from "../../../fixture/Readers";
import SeriesRowSkeleton from "../../components/SeriesRowSkeleton.vue";
import { createLibrisI18n } from "../../i18n";
import { createLibrisRouter } from "../../router";
import SeriesView from "./SeriesView.vue";

describe("SeriesView", () => {
  afterEach(() => {
    window.history.replaceState(null, "", "/");
  });

  it("shows the catalogue's title and hint", () => {
    // When
    const { screen } = open(new FakeSeriesApi([]));

    // Then
    expect(
      screen.getByRole("heading", { name: "Parcourir le catalogue" }),
    ).toBeDefined();
    expect(
      screen.getByText("Les ouvrages de vos bibliothèques."),
    ).toBeDefined();
  });

  it("shows the switch between the title and the series", async () => {
    // Given
    const { screen } = open(new FakeSeriesApi([onePiece]));

    // When
    await flushPromises();

    // Then
    const title = screen.getByRole("heading", {
      name: "Parcourir le catalogue",
    });
    const viewSwitch = screen.getByRole("navigation", {
      name: "Vue du catalogue",
    });
    expect(under(title, viewSwitch)).toBe(true);
    expect(under(viewSwitch, screen.getByRole("list"))).toBe(true);
  });

  it("shows the bookshelf selector between the title and the switch", async () => {
    // Given
    const { screen } = open(new FakeSeriesApi([onePiece]), {
      bookshelvesApi: salonAndLeas(),
    });

    // When
    await flushPromises();

    // Then
    const title = screen.getByRole("heading", {
      name: "Parcourir le catalogue",
    });
    const viewSwitch = screen.getByRole("navigation", {
      name: "Vue du catalogue",
    });
    expect(under(title, selector(screen))).toBe(true);
    expect(under(selector(screen), viewSwitch)).toBe(true);
  });

  it("shows the search box between the switch and the series", async () => {
    // Given
    const { screen } = open(new FakeSeriesApi([onePiece]));

    // When
    await flushPromises();

    // Then
    const box = screen.getByRole("searchbox", {
      name: "Rechercher dans les séries",
    });
    expect(
      under(screen.getByRole("navigation", { name: "Vue du catalogue" }), box),
    ).toBe(true);
    expect(under(box, screen.getByRole("list"))).toBe(true);
  });

  it("shows the series' placeholder in its box", async () => {
    // Given
    const { screen } = open(new FakeSeriesApi([onePiece]));

    // When
    await flushPromises();

    // Then
    expect(screen.getByRole("searchbox").getAttribute("placeholder")).toBe(
      "Nom de la série",
    );
  });

  it("shows five skeleton rows while the series are coming", () => {
    // When
    const { wrapper } = open(new FakeSeriesApi([]));

    // Then
    expect(wrapper.findAllComponents(SeriesRowSkeleton)).toHaveLength(5);
  });

  it("shows the search box over the skeleton rows while the series are coming", () => {
    // When
    const { wrapper, screen } = open(new FakeSeriesApi([]));

    // Then
    const box = screen.getByRole("searchbox", {
      name: "Rechercher dans les séries",
    });
    expect(
      under(screen.getByRole("navigation", { name: "Vue du catalogue" }), box),
    ).toBe(true);
    expect(
      under(box, wrapper.findAllComponents(SeriesRowSkeleton)[0]!.element),
    ).toBe(true);
  });

  it("shows no skeleton row once the series have come", async () => {
    // Given
    const { wrapper } = open(new FakeSeriesApi([]));

    // When
    await flushPromises();

    // Then
    expect(wrapper.findAllComponents(SeriesRowSkeleton)).toHaveLength(0);
  });

  it("says what will fill the series when there are none", async () => {
    // Given
    const { wrapper, screen } = open(new FakeSeriesApi([]));

    // When
    await flushPromises();

    // Then
    expect(
      screen.getByText("Les séries de vos bibliothèques apparaîtront ici."),
    ).toBeDefined();
    expect(wrapper.findAllComponents(BookOpen)).toHaveLength(1);
  });

  it("shows no search box when the reader has no series", async () => {
    // Given
    const { screen } = open(new FakeSeriesApi([]));

    // When
    await flushPromises();

    // Then
    expect(screen.queryByRole("searchbox")).toBeNull();
  });

  it("shows the search box over the sentence of a bookshelf with no series", async () => {
    // Given
    const { screen } = open(new FakeSeriesApi([onePiece]), {
      bookshelfId: salon.id,
      bookshelvesApi: salonAndLeas(),
    });

    // When
    await flushPromises();

    // Then
    expect(
      under(
        screen.getByRole("searchbox", { name: "Rechercher dans les séries" }),
        screen.getByText("Les séries de Salon apparaîtront ici."),
      ),
    ).toBe(true);
  });

  it("names the empty bookshelf until the next choice is answered", async () => {
    // Given
    const seriesApi = new FakeSeriesApi([onePiece]);
    const { wrapper, screen } = open(seriesApi, {
      bookshelvesApi: salonAndLeas(),
    });
    await flushPromises();
    await choose(screen, "Salon");
    seriesApi.owned = () => later<Series[]>().answer;

    // When
    await choose(screen, "Bibliothèque de Léa");

    // Then
    expect(selector(screen).textContent).toBe("Bibliothèque de Léa");
    expect(
      screen.getByText("Les séries de Salon apparaîtront ici."),
    ).toBeDefined();
    wrapper.unmount();
  });

  it("says what will fill the empty bookshelf whatever the words", async () => {
    // Given
    const { screen } = open(new FakeSeriesApi([onePiece]), {
      query: "gaston",
      bookshelfId: salon.id,
      bookshelvesApi: salonAndLeas(),
    });

    // When
    await flushPromises();

    // Then
    expect(
      screen.getByText("Les séries de Salon apparaîtront ici."),
    ).toBeDefined();
    expect(screen.queryByText(/Aucune série ne correspond/)).toBeNull();
  });

  it("says what will fill the series at the address of the reader's only bookshelf", async () => {
    // Given
    const { screen } = open(new FakeSeriesApi([]), {
      bookshelfId: salon.id,
      bookshelvesApi: new FakeBookshelvesApi({
        readerBookshelves: [{ ...salon, role: "OWNER" }],
      }),
    });

    // When
    await flushPromises();

    // Then
    expect(
      screen.getByText("Les séries de vos bibliothèques apparaîtront ici."),
    ).toBeDefined();
    expect(screen.queryByRole("searchbox")).toBeNull();
  });

  it("asks the series on each arrival", async () => {
    // Given
    let asks = 0;
    const seriesApi: SeriesApi = {
      owned: () => {
        asks += 1;
        return Promise.resolve([]);
      },
      find: () => Promise.reject(new Error("no find in this case")),
      nameKinds: () => Promise.resolve([]),
    };
    open(seriesApi).wrapper.unmount();
    await flushPromises();

    // When
    open(seriesApi);
    await flushPromises();

    // Then
    expect(asks).toBe(2);
  });

  it("lists one row per series Libris answers", async () => {
    // Given
    const { screen } = open(new FakeSeriesApi([onePiece, asterix]));

    // When
    await flushPromises();

    // Then
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
  });

  it("lists the series by name whatever the order of the answer", async () => {
    // Given
    const { screen } = open(new FakeSeriesApi([onePiece, asterix]));

    // When
    await flushPromises();

    // Then
    const [first, second] = screen.getAllByRole("listitem");
    expect(within(first!).getByText("Astérix")).toBeDefined();
    expect(within(second!).getByText("One piece")).toBeDefined();
  });

  it("draws no list when the words find no series", async () => {
    // Given
    const { wrapper, screen } = open(new FakeSeriesApi([onePiece, asterix]));
    await flushPromises();

    // When
    await type(screen, "gaston");

    // Then
    expect(screen.queryByRole("list")).toBeNull();
    wrapper.unmount();
  });

  it("says no series matches the words typed", async () => {
    // Given
    const { wrapper, screen } = open(new FakeSeriesApi([onePiece, asterix]));
    await flushPromises();

    // When
    await type(screen, "gaston");

    // Then
    expect(noMatchSentence(screen, "gaston")).toBeDefined();
    wrapper.unmount();
  });

  it("quotes the words without the spaces at their ends", async () => {
    // Given
    const { wrapper, screen } = open(new FakeSeriesApi([onePiece, asterix]));
    await flushPromises();

    // When
    await type(screen, "  gaston ");

    // Then
    expect(noMatchSentence(screen, "gaston")).toBeDefined();
    wrapper.unmount();
  });

  it("quotes the words in the case typed", async () => {
    // Given
    const { wrapper, screen } = open(new FakeSeriesApi([onePiece, asterix]));
    await flushPromises();

    // When
    await type(screen, "Gaston");

    // Then
    expect(noMatchSentence(screen, "Gaston")).toBeDefined();
    wrapper.unmount();
  });

  it("says nothing of a match when the words find a series", async () => {
    // Given
    const { wrapper, screen } = open(new FakeSeriesApi([onePiece, asterix]));
    await flushPromises();

    // When
    await type(screen, "one");

    // Then
    expect(screen.queryByText(/Aucune série ne correspond/)).toBeNull();
    expect(screen.getByText("One piece")).toBeDefined();
    wrapper.unmount();
  });

  it("lists each series of one name once when the words find them", async () => {
    // Given
    const { wrapper, screen } = open(
      new FakeSeriesApi([
        onePiece,
        asterix,
        dragonQuestInManga,
        dragonQuestInLivres,
      ]),
    );
    await flushPromises();

    // When
    await type(screen, "dragon");

    // Then
    expect(
      within(screen.getByRole("list"))
        .getAllByRole("link")
        .map((link) => link.getAttribute("href")),
    ).toEqual([
      `/catalogue/series/${dragonQuestInLivres.id}`,
      `/catalogue/series/${dragonQuestInManga.id}`,
    ]);
    wrapper.unmount();
  });

  it("writes the words typed in the address", async () => {
    // Given
    const { wrapper, screen } = await listedAtTheSeriesAddress();

    // When
    await type(screen, "one");

    // Then
    expect(address()).toBe("/catalogue/series?q=one");
    wrapper.unmount();
  });

  it("writes the words without the spaces at their ends", async () => {
    // Given
    const { wrapper, screen } = await listedAtTheSeriesAddress();

    // When
    await type(screen, " one ");

    // Then
    expect(address()).toBe("/catalogue/series?q=one");
    wrapper.unmount();
  });

  it("writes no words for a blank box", async () => {
    // Given
    const { wrapper, screen } = await listedAtTheSeriesAddress();

    // When
    await type(screen, "one");
    await type(screen, "  ");

    // Then
    expect(address()).toBe("/catalogue/series");
    wrapper.unmount();
  });

  it("writes the bookshelf chosen beside the words, in place of its entry", async () => {
    // Given
    const { wrapper, screen } = await listedAtTheSeriesAddress();
    await type(screen, "one");
    const entries = window.history.length;

    // When
    await choose(screen, "Salon");

    // Then
    expect(address()).toBe(`/catalogue/series?q=one&bibliotheque=${salon.id}`);
    expect(window.history.length).toBe(entries);
    wrapper.unmount();
  });

  it("keeps the bookshelf in the address as words are typed", async () => {
    // Given
    const { wrapper, screen } = await listedAtTheSeriesAddress();
    await choose(screen, "Salon");

    // When
    await type(screen, "one");

    // Then
    expect(address()).toBe(`/catalogue/series?q=one&bibliotheque=${salon.id}`);
    wrapper.unmount();
  });

  it("opens with the words of its address", async () => {
    // When
    const { screen } = open(new FakeSeriesApi([onePiece, asterix]), {
      query: "one",
    });
    await flushPromises();

    // Then
    expect(screen.getByRole<HTMLInputElement>("searchbox").value).toBe("one");
    expect(
      screen.getAllByRole("listitem").map((row) => row.textContent),
    ).toEqual([expect.stringContaining("One piece")]);
  });

  it("holds the words of its address while the series are coming", () => {
    // When
    const { screen } = open(new FakeSeriesApi([onePiece, asterix]), {
      query: "one",
    });

    // Then
    expect(screen.getByRole<HTMLInputElement>("searchbox").value).toBe("one");
  });

  it("narrows the series that come by the words typed while they were coming", async () => {
    // Given
    const series = later<Series[]>();
    const { wrapper, screen } = open(new FakeSeriesApi(series.answer));
    await type(screen, "one");

    // When
    series.arrives([onePiece, asterix]);
    await flushPromises();

    // Then
    expect(
      screen.getAllByRole("listitem").map((row) => row.textContent),
    ).toEqual([expect.stringContaining("One piece")]);
    wrapper.unmount();
  });

  it("empties the box and lists every series when the address loses its words", async () => {
    // Given
    const { wrapper, screen } = open(new FakeSeriesApi([onePiece, asterix]), {
      query: "one",
    });
    await flushPromises();

    // When
    await wrapper.setProps({ query: "" });

    // Then
    expect(screen.getByRole<HTMLInputElement>("searchbox").value).toBe("");
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
  });

  it("keeps the box as typed when the address takes its words", async () => {
    // Given
    const { wrapper, screen } = open(new FakeSeriesApi([onePiece, asterix]));
    await flushPromises();
    await type(screen, "one ");

    // When
    await wrapper.setProps({ query: "one" });

    // Then
    expect(screen.getByRole<HTMLInputElement>("searchbox").value).toBe("one ");
    wrapper.unmount();
  });

  it("lists the series of the bookshelf chosen", async () => {
    // Given
    const { wrapper, screen } = open(onePieceOnSalon(), {
      bookshelvesApi: salonAndLeas(),
    });
    await flushPromises();

    // When
    await choose(screen, "Salon");

    // Then
    expect(selector(screen).textContent).toBe("Salon");
    expect(
      screen.getAllByRole("listitem").map((row) => row.textContent),
    ).toEqual([expect.stringContaining("One piece")]);
    wrapper.unmount();
  });

  it("narrows to the bookshelf the address takes", async () => {
    // Given
    const { wrapper, screen } = open(onePieceOnSalon(), {
      bookshelvesApi: salonAndLeas(),
    });
    await flushPromises();

    // When
    await wrapper.setProps({ bookshelfId: salon.id });
    await flushPromises();

    // Then
    expect(selector(screen).textContent).toBe("Salon");
    expect(
      screen.getAllByRole("listitem").map((row) => row.textContent),
    ).toEqual([expect.stringContaining("One piece")]);
  });

  it("lists every series at an address whose bookshelf is not the reader's", async () => {
    // Given
    const seriesApi = onePieceOnSalon();
    const { screen } = open(seriesApi, {
      bookshelfId: notLeas,
      bookshelvesApi: salonAndLeas(),
    });

    // When
    await flushPromises();

    // Then
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
    expect(selector(screen).textContent).toBe("Toutes les bibliothèques");
    expect(seriesApi.ownedBookshelves).toEqual([]);
  });

  it("lists every series with no selector while the bookshelves are coming", async () => {
    // Given
    const bookshelvesApi = salonAndLeas();
    bookshelvesApi.readerBookshelves = () => new Promise(() => {});
    const { screen } = open(onePieceOnSalon(), {
      bookshelfId: salon.id,
      bookshelvesApi,
    });

    // When
    await flushPromises();

    // Then
    expect(screen.queryByRole("button", { name: "Bibliothèque" })).toBeNull();
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
  });

  it("names the bookshelf whose series the words do not find until the next choice is answered", async () => {
    // Given
    const seriesApi = onePieceOnSalon();
    const { wrapper, screen } = open(seriesApi, {
      bookshelvesApi: salonAndLeas(),
    });
    await flushPromises();
    await choose(screen, "Salon");
    await type(screen, "gaston");
    seriesApi.owned = () => later<Series[]>().answer;

    // When
    await choose(screen, "Bibliothèque de Léa");

    // Then
    expect(selector(screen).textContent).toBe("Bibliothèque de Léa");
    expect(noMatchSentenceIn(screen, "gaston", "Salon")).toBeDefined();
    wrapper.unmount();
  });

  it("names no bookshelf when the words find none of every bookshelf's series", async () => {
    // Given
    const { wrapper, screen } = open(onePieceOnSalon(), {
      bookshelvesApi: salonAndLeas(),
    });
    await flushPromises();

    // When
    await type(screen, "gaston");

    // Then
    expect(selector(screen).textContent).toBe("Toutes les bibliothèques");
    expect(noMatchSentence(screen, "gaston")).toBeDefined();
    wrapper.unmount();
  });

  it("names no bookshelf when the words find no series of the reader's only one", async () => {
    // Given
    const seriesApi = onePieceOnSalon();
    const { screen } = open(seriesApi, {
      query: "gaston",
      bookshelfId: salon.id,
      bookshelvesApi: new FakeBookshelvesApi({
        readerBookshelves: [{ ...salon, role: "OWNER" }],
      }),
    });

    // When
    await flushPromises();

    // Then
    expect(seriesApi.ownedBookshelves).toEqual([salon.id]);
    expect(noMatchSentence(screen, "gaston")).toBeDefined();
  });

  it("leads to the ouvrages of the bookshelf without the words, the bookshelves not come yet", async () => {
    // Given
    const bookshelvesApi = salonAndLeas();
    bookshelvesApi.readerBookshelves = () => new Promise(() => {});
    const { screen } = open(onePieceOnSalon(), {
      query: "one",
      bookshelfId: salon.id,
      bookshelvesApi,
    });

    // When
    await flushPromises();

    // Then
    expect(
      screen.getByRole("link", { name: "Ouvrages" }).getAttribute("href"),
    ).toBe(`/catalogue?bibliotheque=${salon.id}`);
  });

  it("says to try again later when the series do not come", async () => {
    // Given
    const { wrapper, screen } = open(
      new FakeSeriesApi(new TypeError("Failed to fetch")),
    );

    // When
    await flushPromises();

    // Then
    expect(
      screen.getByText(
        "Erreur lors du chargement, veuillez réessayer plus tard.",
      ),
    ).toBeDefined();
    expect(wrapper.findAllComponents(CircleAlert)).toHaveLength(1);
  });

  it("shows the search box over the sentence when the series do not come", async () => {
    // Given
    const { screen } = open(
      new FakeSeriesApi(new TypeError("Failed to fetch")),
    );

    // When
    await flushPromises();

    // Then
    expect(
      under(
        screen.getByRole("searchbox", { name: "Rechercher dans les séries" }),
        screen.getByText(
          "Erreur lors du chargement, veuillez réessayer plus tard.",
        ),
      ),
    ).toBe(true);
  });

  it("lists nothing when the series do not come", async () => {
    // Given
    const { wrapper, screen } = open(
      new FakeSeriesApi(new TypeError("Failed to fetch")),
    );

    // When
    await flushPromises();

    // Then
    expect(wrapper.findAllComponents(SeriesRowSkeleton)).toHaveLength(0);
    expect(screen.queryAllByRole("listitem")).toEqual([]);
    expect(screen.queryByRole("list")).toBeNull();
    expect(
      screen.queryByText("Les séries de vos bibliothèques apparaîtront ici."),
    ).toBeNull();
  });

  function open(
    seriesApi: SeriesApi,
    {
      router = createLibrisRouter(),
      query,
      bookshelfId,
      bookshelvesApi = new FakeBookshelvesApi({ readerBookshelves: [] }),
    }: OpenOptions = {},
  ) {
    const wrapper = mount(SeriesView, {
      props: { query, bookshelfId },
      global: {
        plugins: [createLibrisI18n(), router],
        provide: {
          [seriesApiKey]: seriesApi,
          [meApiKey]: new FakeMeApi(lea),
          [bookshelvesApiKey]: bookshelvesApi,
        },
      },
    });
    return { wrapper, screen: within(wrapper.element as HTMLElement) };
  }

  function salonAndLeas() {
    return new FakeBookshelvesApi({
      readerBookshelves: [
        { ...salon, role: "OWNER" },
        { ...bibliothequeDeLea, role: "OWNER" },
      ],
    });
  }

  function selector(screen: ReturnType<typeof within>) {
    return screen.getByRole("button", { name: "Bibliothèque" });
  }

  async function choose(
    screen: ReturnType<typeof within>,
    bookshelfName: string,
  ) {
    await fireEvent.click(selector(screen));
    await fireEvent.click(screen.getByRole("radio", { name: bookshelfName }));
    await flushPromises();
  }

  async function type(screen: ReturnType<typeof within>, text: string) {
    await fireEvent.input(
      screen.getByRole("searchbox", { name: "Rechercher dans les séries" }),
      { target: { value: text } },
    );
    await flushPromises();
  }

  function under(above: Element, below: Element) {
    return (
      (above.compareDocumentPosition(below) &
        Node.DOCUMENT_POSITION_FOLLOWING) !==
      0
    );
  }

  function noMatchSentence(screen: ReturnType<typeof within>, words: string) {
    return screen.getByText(
      `Aucune série ne correspond à «\u00A0${words}\u00A0».`,
      { normalizer: (text: string) => text },
    );
  }

  async function listedAtTheSeriesAddress() {
    const router = await routerAt("/catalogue/series");
    const opened = open(onePieceOnSalon(), {
      router,
      bookshelvesApi: salonAndLeas(),
    });
    await flushPromises();
    return opened;
  }

  async function routerAt(path: string) {
    const router = createLibrisRouter();
    await router.push(path);
    await router.isReady();
    return router;
  }

  function onePieceOnSalon() {
    return new FakeSeriesApi([onePiece, asterix]).onBookshelf(salon.id, [
      onePiece,
    ]);
  }

  function address() {
    return window.location.pathname + window.location.search;
  }

  function noMatchSentenceIn(
    screen: ReturnType<typeof within>,
    words: string,
    bookshelfName: string,
  ) {
    return screen.getByText(
      `Aucune série ne correspond à «\u00A0${words}\u00A0» dans ${bookshelfName}.`,
      { normalizer: (text: string) => text },
    );
  }
});

interface OpenOptions {
  router?: Router;
  query?: string;
  bookshelfId?: string;
  bookshelvesApi?: BookshelvesApi;
}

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

const dragonQuestInManga: Series = {
  id: "3c4d5e6f-7a8b-4c9d-8e0f-2a3b4c5d6e7f",
  name: "Dragon quest",
  editionCount: 2,
  coverUrl: null,
  kind: "MANGA",
};

const dragonQuestInLivres: Series = {
  id: "5c6d7e8f-90a1-4cb3-8ec5-e6f708192a3b",
  name: "Dragon quest",
  editionCount: 1,
  coverUrl: null,
  kind: "BOOK",
};

const notLeas = "5f6a7b8c-9d0e-4f1a-8b2c-3d4e5f6a7b8c";
