import { BookOpen, CircleAlert, X } from "@lucide/vue";
import {
  fireEvent,
  queries,
  within,
  type BoundFunctions,
} from "@testing-library/dom";
import { flushPromises, mount } from "@vue/test-utils";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Router } from "vue-router";
import {
  bookshelvesApiKey,
  type BookshelvesApi,
} from "../../../application/BookshelvesApi";
import {
  catalogueApiKey,
  type CatalogueApi,
  type CataloguePage,
} from "../../../application/CatalogueApi";
import { meApiKey, type MeApi } from "../../../application/MeApi";
import {
  searchApiKey,
  type SearchApi,
  type SearchPage,
} from "../../../application/SearchApi";
import type { ReaderBookshelf } from "../../../domain/ReaderBookshelf";
import {
  asterixEtSesAmis,
  asterixLeGaulois,
  bibliothequeDeLea,
  romanceDawn,
  salon,
} from "../../../fixture/Editions";
import { FakeBookshelvesApi } from "../../../fixture/FakeBookshelvesApi";
import { FakeCatalogueApi } from "../../../fixture/FakeCatalogueApi";
import { FakeMeApi } from "../../../fixture/FakeMeApi";
import { FakeSearchApi } from "../../../fixture/FakeSearchApi";
import { FakeTagsApi } from "../../../fixture/FakeTagsApi";
import { later } from "../../../fixture/later";
import { lea } from "../../../fixture/Readers";
import CatalogueRowSkeleton from "../../components/CatalogueRowSkeleton.vue";
import { createLibrisI18n } from "../../i18n";
import { createLibrisRouter } from "../../router";
import CatalogueView from "./CatalogueView.vue";

interface OpenOptions {
  router?: Router;
  query?: string;
  tag?: string;
  bookshelfId?: string;
  meApi?: MeApi;
  bookshelvesApi?: BookshelvesApi;
}

describe("CatalogueView", () => {
  let watched: {
    callback: IntersectionObserverCallback;
    targets: Element[];
  }[] = [];

  beforeEach(() => {
    watched = [];
    vi.stubGlobal(
      "IntersectionObserver",
      class {
        private readonly targets: Element[] = [];
        constructor(callback: IntersectionObserverCallback) {
          watched.push({ callback, targets: this.targets });
        }
        observe(target: Element) {
          this.targets.push(target);
        }
        unobserve(target: Element) {
          const at = this.targets.indexOf(target);
          if (at >= 0) this.targets.splice(at, 1);
        }
        disconnect() {
          this.targets.length = 0;
        }
      },
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    window.history.replaceState(null, "", "/");
  });

  it("shows the title and the hint", () => {
    // When
    const { screen } = open(
      new FakeCatalogueApi([{ editions: [], next: null }]),
    );

    // Then
    expect(
      screen.getByRole("heading", { name: "Parcourir le catalogue" }),
    ).toBeDefined();
    expect(
      screen.getByText("Les ouvrages de vos bibliothèques."),
    ).toBeDefined();
  });

  it("shows the switch between the title and the editions", async () => {
    // Given
    const { screen } = open(
      new FakeCatalogueApi([{ editions: [asterixLeGaulois], next: null }]),
    );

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
    const { screen } = open(new FakeCatalogueApi([lastPage()]), undefined, {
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

  it("offers the default bookshelf second, whatever its name", async () => {
    // Given
    const meApi = new FakeMeApi(lea);
    meApi.defaultIs(salon);
    const { screen } = open(new FakeCatalogueApi([lastPage()]), undefined, {
      meApi,
      bookshelvesApi: salonAndLeas(),
    });
    await flushPromises();

    // When
    await fireEvent.click(selector(screen));

    // Then
    expect(choices(screen).map(({ textContent }) => textContent)).toEqual([
      "Toutes les bibliothèques",
      "Salon",
      "Bibliothèque de Léa",
    ]);
  });

  it("reads the bookshelf tapped on its line and checks it alone", async () => {
    // Given
    const { screen } = open(new FakeCatalogueApi([lastPage()]), undefined, {
      bookshelvesApi: salonAndLeas(),
    });
    await flushPromises();
    await fireEvent.click(selector(screen));

    // When
    await fireEvent.click(screen.getByRole("radio", { name: "Salon" }));

    // Then
    expect(selector(screen).textContent).toBe("Salon");
    await fireEvent.click(selector(screen));
    const checked = choices(screen).filter(
      (choice) => choice.getAttribute("aria-checked") === "true",
    );
    expect(checked.map(({ textContent }) => textContent)).toEqual(["Salon"]);
  });

  it("asks nothing when the bookshelf already chosen is tapped again", async () => {
    // Given
    const catalogueApi = new FakeCatalogueApi([firstPage()]);
    const { screen } = open(catalogueApi, undefined, {
      bookshelvesApi: salonAndLeas(),
    });
    await flushPromises();
    await fireEvent.click(selector(screen));
    await fireEvent.click(screen.getByRole("radio", { name: "Salon" }));
    await flushPromises();
    await fireEvent.click(selector(screen));

    // When
    await fireEvent.click(screen.getByRole("radio", { name: "Salon" }));
    await flushPromises();

    // Then
    expect(catalogueApi.askedBookshelves).toEqual([salon.id]);
  });

  it("shows no bookshelf selector while the bookshelves are coming", async () => {
    // Given
    const bookshelvesApi = salonAndLeas();
    bookshelvesApi.readerBookshelves = () => new Promise(() => {});

    // When
    const { screen } = open(new FakeCatalogueApi([lastPage()]), undefined, {
      bookshelvesApi,
    });
    await flushPromises();

    // Then
    expect(screen.getAllByRole("listitem")).toHaveLength(1);
    expect(screen.queryByRole("button", { name: "Bibliothèque" })).toBeNull();
  });

  it("shows the whole catalogue until the bookshelves come, the address naming one", async () => {
    // Given
    const bookshelves = later<ReaderBookshelf[]>();
    const bookshelvesApi = salonAndLeas();
    bookshelvesApi.readerBookshelves = () => bookshelves.answer;
    const { screen } = open(new FakeCatalogueApi([firstPage()]), undefined, {
      bookshelfId: salon.id,
      bookshelvesApi,
    });
    await flushPromises();
    expect(screen.getAllByRole("listitem")).toHaveLength(2);

    // When
    bookshelves.arrives([
      { ...salon, role: "OWNER" },
      { ...bibliothequeDeLea, role: "OWNER" },
    ]);
    await flushPromises();

    // Then
    expect(
      screen.getAllByRole("listitem").map((row) => row.textContent),
    ).toEqual([expect.stringContaining("Astérix et ses amis")]);
  });

  it("shows the search box under the switch, over the loading rows", () => {
    // When
    const { wrapper, screen } = open({
      browse: () => new Promise<CataloguePage>(() => {}),
      find: () => Promise.reject(Error("no find in this case")),
      latest: () => Promise.reject(Error("no latest in this case")),
    });

    // Then
    const box = screen.getByRole("searchbox", {
      name: "Rechercher dans le catalogue",
    });
    expect(
      under(screen.getByRole("navigation", { name: "Vue du catalogue" }), box),
    ).toBe(true);
    expect(
      under(box, wrapper.findAllComponents(CatalogueRowSkeleton)[0]!.element),
    ).toBe(true);
  });

  it("shows the catalogue's placeholder in its box", () => {
    // When
    const { screen } = open(new FakeCatalogueApi([firstPage()]));

    // Then
    expect(screen.getByRole("searchbox").getAttribute("placeholder")).toBe(
      "Titre, série, auteur, ISBN",
    );
  });

  it("shows five skeleton rows while the first page is coming", () => {
    // When
    const { wrapper } = open(
      new FakeCatalogueApi([{ editions: [], next: null }]),
    );

    // Then
    expect(wrapper.findAllComponents(CatalogueRowSkeleton)).toHaveLength(5);
  });

  it("shows no skeleton row once the first page has come", async () => {
    // Given
    const { wrapper } = open(
      new FakeCatalogueApi([{ editions: [], next: null }]),
    );

    // When
    await flushPromises();

    // Then
    expect(wrapper.findAllComponents(CatalogueRowSkeleton)).toHaveLength(0);
  });

  it("says what will fill the catalogue when it is empty", async () => {
    // Given
    const { wrapper, screen } = open(
      new FakeCatalogueApi([{ editions: [], next: null }]),
    );

    // When
    await flushPromises();

    // Then
    expect(
      screen.getByText("Les ouvrages de vos bibliothèques apparaîtront ici."),
    ).toBeDefined();
    expect(wrapper.findAllComponents(BookOpen)).toHaveLength(1);
  });

  it("shows no search box over an empty catalogue", async () => {
    // Given
    const { screen } = open(
      new FakeCatalogueApi([{ editions: [], next: null }]),
    );

    // When
    await flushPromises();

    // Then
    expect(screen.queryByRole("searchbox")).toBeNull();
  });

  it("keeps the switch and the search box over a bookshelf with no copy", async () => {
    // Given
    const { screen } = open(noCopyOnSalon(), undefined, {
      bookshelvesApi: salonAndLeas(),
    });
    await flushPromises();

    // When
    await choose(screen, "Salon");

    // Then
    const viewSwitch = screen.getByRole("navigation", {
      name: "Vue du catalogue",
    });
    const box = screen.getByRole("searchbox");
    const sentence = screen.getByText(
      "Les ouvrages de Salon apparaîtront ici.",
    );
    expect(under(viewSwitch, box)).toBe(true);
    expect(under(box, sentence)).toBe(true);
  });

  it("names the empty bookshelf until the next choice is answered", async () => {
    // Given
    const catalogueApi = noCopyOnSalon().bookshelfAnswers(
      bibliothequeDeLea.id,
      later<CataloguePage>().answer,
    );
    const { screen } = open(catalogueApi, undefined, {
      bookshelvesApi: salonAndLeas(),
    });
    await flushPromises();
    await choose(screen, "Salon");

    // When
    await choose(screen, "Bibliothèque de Léa");

    // Then
    expect(selector(screen).textContent).toBe("Bibliothèque de Léa");
    expect(
      screen.getByText("Les ouvrages de Salon apparaîtront ici."),
    ).toBeDefined();
  });

  it("says that no edition matches in place of an empty bookshelf's sentence", async () => {
    // Given
    const { screen } = open(
      noCopyOnSalon(),
      new FakeSearchApi({ goscinny: [lastSearchPage()] }),
      { bookshelvesApi: salonAndLeas() },
    );
    await flushPromises();
    await choose(screen, "Salon");

    // When
    await searchFor(screen, "goscinny");

    // Then
    expect(noMatchSentenceIn(screen, "goscinny", "Salon")).toBeDefined();
    expect(
      screen.queryByText("Les ouvrages de Salon apparaîtront ici."),
    ).toBeNull();
  });

  it("says what will fill the catalogue at the address of the reader's only bookshelf", async () => {
    // Given
    const { screen } = open(
      new FakeCatalogueApi([{ editions: [], next: null }]),
      undefined,
      {
        bookshelfId: salon.id,
        bookshelvesApi: new FakeBookshelvesApi({
          readerBookshelves: [{ ...salon, role: "OWNER" }],
        }),
      },
    );

    // When
    await flushPromises();

    // Then
    expect(
      screen.getByText("Les ouvrages de vos bibliothèques apparaîtront ici."),
    ).toBeDefined();
    expect(screen.queryByRole("searchbox")).toBeNull();
  });

  it("lists one row per edition of the first page", async () => {
    // Given
    const { wrapper, screen } = open(
      new FakeCatalogueApi([
        {
          editions: [asterixLeGaulois, asterixEtSesAmis, romanceDawn],
          next: null,
        },
      ]),
    );

    // When
    await flushPromises();

    // Then
    expect(screen.getAllByRole("listitem")).toHaveLength(3);
    expect(wrapper.findAllComponents(CatalogueRowSkeleton)).toHaveLength(0);
    expect(
      screen.queryByText("Les ouvrages de vos bibliothèques apparaîtront ici."),
    ).toBeNull();
  });

  it("keeps the order of the answer", async () => {
    // Given
    const { screen } = open(
      new FakeCatalogueApi([
        { editions: [romanceDawn, asterixLeGaulois], next: null },
      ]),
    );

    // When
    await flushPromises();

    // Then
    const [first, second] = screen.getAllByRole("listitem");
    expect(within(first!).getByText("Romance dawn")).toBeDefined();
    expect(within(second!).getByText("Astérix le Gaulois")).toBeDefined();
  });

  it("lists the search's rows in place of the catalogue's", async () => {
    // Given
    const { screen } = open(
      new FakeCatalogueApi([
        { editions: [asterixLeGaulois, asterixEtSesAmis], next: null },
      ]),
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
    await flushPromises();

    // When
    await searchFor(screen, "goscinny");

    // Then
    const items = screen.getAllByRole("listitem");
    expect(items).toHaveLength(2);
    expect(within(items[0]!).getByText("Romance dawn")).toBeDefined();
    expect(within(items[1]!).getByText("Astérix le Gaulois")).toBeDefined();
  });

  it("says that no edition matches the query asked", async () => {
    // Given
    const { screen } = open(
      new FakeCatalogueApi([
        { editions: [asterixLeGaulois, asterixEtSesAmis], next: null },
      ]),
      new FakeSearchApi({
        gaston: [{ editions: [], next: null, near: false }],
      }),
    );
    await flushPromises();

    // When
    await searchFor(screen, "gaston");

    // Then
    expect(noMatchSentence(screen, "gaston")).toBeDefined();
  });

  it("lists no row when no edition matches", async () => {
    // Given
    const { screen } = open(
      new FakeCatalogueApi([
        { editions: [asterixLeGaulois, asterixEtSesAmis], next: null },
      ]),
      new FakeSearchApi({
        gaston: [{ editions: [], next: null, near: false }],
      }),
    );
    await flushPromises();

    // When
    await searchFor(screen, "gaston");

    // Then
    expect(screen.queryAllByRole("listitem")).toEqual([]);
  });

  it("says that no edition matches when Libris answers the nearest", async () => {
    // Given
    const { screen } = open(
      new FakeCatalogueApi([
        { editions: [asterixLeGaulois, asterixEtSesAmis], next: null },
      ]),
      new FakeSearchApi({
        asterik: [
          { editions: [romanceDawn, asterixLeGaulois], next: null, near: true },
        ],
      }),
    );
    await flushPromises();

    // When
    await searchFor(screen, "asterik");

    // Then
    expect(noMatchSentence(screen, "asterik")).toBeDefined();
  });

  it("labels the nearest under the sentence", async () => {
    // Given
    const { screen } = open(
      new FakeCatalogueApi([
        { editions: [asterixLeGaulois, asterixEtSesAmis], next: null },
      ]),
      new FakeSearchApi({
        asterik: [
          { editions: [romanceDawn, asterixLeGaulois], next: null, near: true },
        ],
      }),
    );
    await flushPromises();

    // When
    await searchFor(screen, "asterik");

    // Then
    const label = screen.getByText("Les plus proches\u00A0:", {
      normalizer: (text) => text,
    });
    expect(under(noMatchSentence(screen, "asterik"), label)).toBe(true);
  });

  it("lists the nearest in a list named after its label", async () => {
    // Given
    const { screen } = open(
      new FakeCatalogueApi([
        { editions: [asterixLeGaulois, asterixEtSesAmis], next: null },
      ]),
      new FakeSearchApi({
        asterik: [
          { editions: [romanceDawn, asterixLeGaulois], next: null, near: true },
        ],
      }),
    );
    await flushPromises();

    // When
    await searchFor(screen, "asterik");

    // Then
    const list = screen.getByRole("list", { name: "Les plus proches\u00A0:" });
    const items = within(list).getAllByRole("listitem");
    expect(items).toHaveLength(2);
    expect(within(items[0]!).getByText("Romance dawn")).toBeDefined();
    expect(within(items[1]!).getByText("Astérix le Gaulois")).toBeDefined();
    expect(under(screen.getByText("Les plus proches :"), list)).toBe(true);
  });

  it("names the bookshelf searched over the nearest there", async () => {
    // Given
    const { screen } = open(
      new FakeCatalogueApi([firstPage()]),
      new FakeSearchApi({ asterik: [{ ...firstSearchPage(), near: true }] }),
      { bookshelvesApi: salonAndLeas() },
    );
    await flushPromises();
    await choose(screen, "Salon");

    // When
    await searchFor(screen, "asterik");

    // Then
    const list = screen.getByRole("list", { name: "Les plus proches\u00A0:" });
    expect(under(noMatchSentenceIn(screen, "asterik", "Salon"), list)).toBe(
      true,
    );
  });

  it("names the bookshelf searched until the next choice is answered", async () => {
    // Given
    const { screen } = open(
      new FakeCatalogueApi([firstPage()]),
      new FakeSearchApi({
        goscinny: [lastSearchPage(), later<SearchPage>().answer],
      }),
      { bookshelvesApi: salonAndLeas() },
    );
    await flushPromises();
    await choose(screen, "Salon");
    await searchFor(screen, "goscinny");

    // When
    await choose(screen, "Bibliothèque de Léa");

    // Then
    expect(selector(screen).textContent).toBe("Bibliothèque de Léa");
    expect(noMatchSentenceIn(screen, "goscinny", "Salon")).toBeDefined();
  });

  it("names no bookshelf in the sentence when every bookshelf is chosen", async () => {
    // Given
    const { screen } = open(
      new FakeCatalogueApi([firstPage()]),
      new FakeSearchApi({
        gaston: [{ editions: [], next: null, near: false }],
      }),
      { bookshelvesApi: salonAndLeas() },
    );
    await flushPromises();

    // When
    await searchFor(screen, "gaston");

    // Then
    expect(selector(screen).textContent).toBe("Toutes les bibliothèques");
    expect(noMatchSentence(screen, "gaston")).toBeDefined();
  });

  it("names no bookshelf in the sentence at the address of the reader's only bookshelf", async () => {
    // Given
    const { screen } = open(
      new FakeCatalogueApi([firstPage()]),
      new FakeSearchApi({ goscinny: [lastSearchPage(), lastSearchPage()] }),
      {
        query: "goscinny",
        bookshelfId: salon.id,
        bookshelvesApi: new FakeBookshelvesApi({
          readerBookshelves: [{ ...salon, role: "OWNER" }],
        }),
      },
    );

    // When
    await flushPromises();

    // Then
    expect(noMatchSentence(screen, "goscinny")).toBeDefined();
  });

  it("says nothing of no match when the words find editions", async () => {
    // Given
    const { screen } = open(
      new FakeCatalogueApi([
        { editions: [asterixLeGaulois, asterixEtSesAmis], next: null },
      ]),
      new FakeSearchApi({
        goscinny: [{ editions: [romanceDawn], next: null, near: false }],
      }),
    );
    await flushPromises();

    // When
    await searchFor(screen, "goscinny");

    // Then
    expect(screen.queryByText(/Aucun ouvrage/)).toBeNull();
    expect(screen.queryByText("Les plus proches :")).toBeNull();
    expect(
      screen.queryByRole("list", { name: "Les plus proches\u00A0:" }),
    ).toBeNull();
  });

  it("asks nothing while the reader types", async () => {
    // Given
    const searchApi = new FakeSearchApi({
      goscinny: [{ editions: [romanceDawn], next: null, near: false }],
    });
    const { screen } = open(
      new FakeCatalogueApi([{ editions: [asterixLeGaulois], next: null }]),
      searchApi,
    );
    await flushPromises();

    // When
    await fireEvent.input(screen.getByRole("searchbox"), {
      target: { value: "goscinny" },
    });
    await flushPromises();

    // Then
    expect(searchApi.asked).toEqual([]);
  });

  it("offers each row as one link, and no button", async () => {
    // Given
    const { screen } = open(
      new FakeCatalogueApi([
        { editions: [asterixLeGaulois, romanceDawn], next: null },
      ]),
    );

    // When
    await flushPromises();

    // Then
    const list = within(screen.getByRole("list"));
    expect(
      list.queryAllByRole("link").map((link) => link.getAttribute("href")),
    ).toEqual([
      `/catalogue/editions/${asterixLeGaulois.id}`,
      `/catalogue/editions/${romanceDawn.id}`,
    ]);
    expect(list.queryAllByRole("button")).toEqual([]);
  });

  it("says to try again later when the first page does not come", async () => {
    // Given
    const { wrapper, screen } = open(
      new FakeCatalogueApi([new TypeError("Failed to fetch")]),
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

  it("lists nothing when the first page does not come", async () => {
    // Given
    const { wrapper, screen } = open(
      new FakeCatalogueApi([new TypeError("Failed to fetch")]),
    );

    // When
    await flushPromises();

    // Then
    expect(wrapper.findAllComponents(CatalogueRowSkeleton)).toHaveLength(0);
    expect(screen.queryAllByRole("listitem")).toEqual([]);
    expect(screen.queryByRole("list")).toBeNull();
    expect(
      screen.queryByText("Les ouvrages de vos bibliothèques apparaîtront ici."),
    ).toBeNull();
  });

  it("keeps the search box when the first page does not come", async () => {
    // Given
    const { screen } = open(
      new FakeCatalogueApi([new TypeError("Failed to fetch")]),
    );

    // When
    await flushPromises();

    // Then
    expect(screen.getAllByRole("searchbox")).toHaveLength(1);
  });

  it("asks for the first page on each arrival", async () => {
    // Given
    const catalogueApi = new FakeCatalogueApi([
      { editions: [], next: null },
      { editions: [], next: null },
    ]);
    open(catalogueApi).wrapper.unmount();
    await flushPromises();

    // When
    open(catalogueApi);
    await flushPromises();

    // Then
    expect(catalogueApi.asked).toEqual([null, null]);
  });

  it("shows two skeleton rows under the rows while the next page is coming", async () => {
    // Given
    const { wrapper, screen } = open({
      browse: (after) =>
        after === null
          ? Promise.resolve(firstPage())
          : new Promise<CataloguePage>(() => {}),
      find: () => Promise.reject(Error("no find in this case")),
      latest: () => Promise.reject(Error("no latest in this case")),
    });
    await flushPromises();

    // When
    theLastRowComes(true);
    await flushPromises();

    // Then
    const skeletons = wrapper.findAllComponents(CatalogueRowSkeleton);
    expect(skeletons).toHaveLength(2);
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
    expect(under(screen.getByRole("list"), skeletons[0]!.element)).toBe(true);
  });

  it("asks nothing while the last row is out of view", async () => {
    // Given
    const catalogueApi = new FakeCatalogueApi([firstPage(), lastPage()]);
    const { wrapper } = open(catalogueApi);
    await flushPromises();

    // When
    theLastRowComes(false);
    await flushPromises();

    // Then
    expect(wrapper.findAllComponents(CatalogueRowSkeleton)).toHaveLength(0);
    expect(catalogueApi.asked).toEqual([null]);
  });

  it("watches the last row alone", async () => {
    // Given
    open(
      new FakeCatalogueApi([
        { editions: [asterixLeGaulois], next: asterixLeGaulois.id },
        { editions: [asterixEtSesAmis], next: asterixEtSesAmis.id },
        { editions: [romanceDawn], next: null },
      ]),
    );
    await flushPromises();
    theLastRowComes(true);
    await flushPromises();

    // When
    theLastRowComes(true);
    await flushPromises();

    // Then
    const targets = watchedTargets();
    expect(targets).toHaveLength(1);
    expect(
      within(targets[0] as HTMLElement).getByText("Romance dawn"),
    ).toBeDefined();
  });

  it("watches nothing once the page is left", async () => {
    // Given
    const { wrapper } = open(new FakeCatalogueApi([firstPage()]));
    await flushPromises();

    // When
    wrapper.unmount();

    // Then
    expect(watchedTargets()).toEqual([]);
  });

  it("says to try again later under the rows when the next page does not come", async () => {
    // Given
    const { wrapper, screen } = open(
      new FakeCatalogueApi([firstPage(), new TypeError("Failed to fetch")]),
    );
    await flushPromises();

    // When
    theLastRowComes(true);
    await flushPromises();

    // Then
    const message = screen.getByText(
      "Erreur lors du chargement, veuillez réessayer plus tard.",
    );
    expect(wrapper.findAllComponents(CircleAlert)).toHaveLength(1);
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
    expect(wrapper.findAllComponents(CatalogueRowSkeleton)).toHaveLength(0);
    expect(under(screen.getByRole("list"), message)).toBe(true);
  });

  it("lists the search's next page under its first when its last row comes into view", async () => {
    // Given
    const { screen } = open(
      new FakeCatalogueApi([{ editions: [asterixEtSesAmis], next: null }]),
      new FakeSearchApi({
        goscinny: [firstSearchPage(), lastSearchPage()],
      }),
    );
    await flushPromises();
    await searchFor(screen, "goscinny");

    // When
    theLastRowComes(true);
    await flushPromises();

    // Then
    const items = screen.getAllByRole("listitem");
    expect(items).toHaveLength(2);
    expect(within(items[0]!).getByText("Romance dawn")).toBeDefined();
    expect(within(items[1]!).getByText("Astérix le Gaulois")).toBeDefined();
  });

  it("watches the search's last row alone", async () => {
    // Given
    const { screen } = open(
      new FakeCatalogueApi([firstPage()]),
      new FakeSearchApi({ goscinny: [firstSearchPage()] }),
    );
    await flushPromises();

    // When
    await searchFor(screen, "goscinny");

    // Then
    const targets = watchedTargets();
    expect(targets).toHaveLength(1);
    expect(
      within(targets[0] as HTMLElement).getByText("Romance dawn"),
    ).toBeDefined();
  });

  it("shows two skeleton rows under the search's rows while its next page is coming", async () => {
    // Given
    const { wrapper, screen } = open(
      new FakeCatalogueApi([{ editions: [asterixEtSesAmis], next: null }]),
      new FakeSearchApi({
        goscinny: [firstSearchPage(), new Promise(() => {})],
      }),
    );
    await flushPromises();
    await searchFor(screen, "goscinny");

    // When
    theLastRowComes(true);
    await flushPromises();

    // Then
    const skeletons = wrapper.findAllComponents(CatalogueRowSkeleton);
    expect(skeletons).toHaveLength(2);
    expect(screen.getAllByRole("listitem")).toHaveLength(1);
    expect(under(screen.getByRole("list"), skeletons[0]!.element)).toBe(true);
  });

  it("asks the catalogue no next page while a search is shown", async () => {
    // Given
    const catalogueApi = new FakeCatalogueApi([firstPage(), lastPage()]);
    const { screen } = open(
      catalogueApi,
      new FakeSearchApi({ goscinny: [lastSearchPage()] }),
    );
    await flushPromises();
    await searchFor(screen, "goscinny");

    // When
    theLastRowComes(true);
    await flushPromises();

    // Then
    expect(catalogueApi.asked).toEqual([null]);
  });

  it("shows no catalogue skeleton under the search's rows", async () => {
    // Given
    const { wrapper, screen } = open(
      {
        browse: (after) =>
          after === null
            ? Promise.resolve(firstPage())
            : new Promise<CataloguePage>(() => {}),
        find: () => Promise.reject(Error("no find in this case")),
        latest: () => Promise.reject(Error("no latest in this case")),
      },
      new FakeSearchApi({
        goscinny: [{ editions: [romanceDawn], next: null, near: false }],
      }),
    );
    await flushPromises();
    theLastRowComes(true);
    await flushPromises();

    // When
    await searchFor(screen, "goscinny");

    // Then
    expect(wrapper.findAllComponents(CatalogueRowSkeleton)).toHaveLength(0);
  });

  it("says to try again later when the search does not come", async () => {
    // Given
    const { wrapper, screen } = open(
      new FakeCatalogueApi([firstPage()]),
      new FakeSearchApi({ goscinny: [new TypeError("Failed to fetch")] }),
    );
    await flushPromises();

    // When
    await searchFor(screen, "goscinny");

    // Then
    expect(
      screen.getByText(
        "Erreur lors de la recherche, veuillez réessayer plus tard.",
      ),
    ).toBeDefined();
    expect(wrapper.findAllComponents(CircleAlert)).toHaveLength(1);
  });

  it("lists no row when the search does not come", async () => {
    // Given
    const { wrapper, screen } = open(
      new FakeCatalogueApi([firstPage()]),
      new FakeSearchApi({ goscinny: [new TypeError("Failed to fetch")] }),
    );
    await flushPromises();

    // When
    await searchFor(screen, "goscinny");

    // Then
    expect(screen.queryAllByRole("listitem")).toEqual([]);
    expect(screen.queryByRole("list")).toBeNull();
    expect(wrapper.findAllComponents(CatalogueRowSkeleton)).toHaveLength(0);
  });

  it("says to try again later under the search's rows when its next page does not come", async () => {
    // Given
    const { wrapper, screen } = open(
      new FakeCatalogueApi([firstPage()]),
      new FakeSearchApi({
        goscinny: [firstSearchPage(), new TypeError("Failed to fetch")],
      }),
    );
    await flushPromises();
    await searchFor(screen, "goscinny");

    // When
    theLastRowComes(true);
    await flushPromises();

    // Then
    const message = screen.getByText(
      "Erreur lors de la recherche, veuillez réessayer plus tard.",
    );
    expect(under(screen.getByRole("list"), message)).toBe(true);
    expect(screen.getAllByRole("listitem")).toHaveLength(1);
    expect(wrapper.findAllComponents(CircleAlert)).toHaveLength(1);
    expect(wrapper.findAllComponents(CatalogueRowSkeleton)).toHaveLength(0);
  });

  it("keeps the nearest's sentence and label when their next page does not come", async () => {
    // Given
    const { screen } = open(
      new FakeCatalogueApi([firstPage()]),
      new FakeSearchApi({
        goscinny: [
          { ...firstSearchPage(), near: true },
          new TypeError("Failed to fetch"),
        ],
      }),
    );
    await flushPromises();
    await searchFor(screen, "goscinny");

    // When
    theLastRowComes(true);
    await flushPromises();

    // Then
    expect(noMatchSentence(screen, "goscinny")).toBeDefined();
    expect(
      screen.getByRole("list", { name: "Les plus proches\u00A0:" }),
    ).toBeDefined();
    expect(
      screen.getByText(
        "Erreur lors de la recherche, veuillez réessayer plus tard.",
      ),
    ).toBeDefined();
  });

  it("names the bookshelf of the nearest when their next page does not come", async () => {
    // Given
    const { screen } = open(
      new FakeCatalogueApi([firstPage()]),
      new FakeSearchApi({
        asterik: [
          { ...firstSearchPage(), near: true },
          new TypeError("Failed to fetch"),
        ],
      }),
      { bookshelvesApi: salonAndLeas() },
    );
    await flushPromises();
    await choose(screen, "Salon");
    await searchFor(screen, "asterik");

    // When
    theLastRowComes(true);
    await flushPromises();

    // Then
    expect(
      screen.getByText(
        "Erreur lors de la recherche, veuillez réessayer plus tard.",
      ),
    ).toBeDefined();
    expect(noMatchSentenceIn(screen, "asterik", "Salon")).toBeDefined();
  });

  it("shows the catalogue's error no more once a search is shown", async () => {
    // Given
    const { screen } = open(
      new FakeCatalogueApi([new TypeError("Failed to fetch")]),
      new FakeSearchApi({ goscinny: [lastSearchPage()] }),
    );
    await flushPromises();

    // When
    await searchFor(screen, "goscinny");

    // Then
    expect(
      screen.queryByText(
        "Erreur lors du chargement, veuillez réessayer plus tard.",
      ),
    ).toBeNull();
    expect(screen.getAllByRole("listitem")).toHaveLength(1);
  });

  it("shows no catalogue skeleton under the search's rows when its next page does not come", async () => {
    // Given
    const { wrapper, screen } = open(
      {
        browse: (after) =>
          after === null
            ? Promise.resolve(firstPage())
            : new Promise<CataloguePage>(() => {}),
        find: () => Promise.reject(Error("no find in this case")),
        latest: () => Promise.reject(Error("no latest in this case")),
      },
      new FakeSearchApi({
        goscinny: [firstSearchPage(), new TypeError("Failed to fetch")],
      }),
    );
    await flushPromises();
    theLastRowComes(true);
    await flushPromises();
    await searchFor(screen, "goscinny");

    // When
    theLastRowComes(true);
    await flushPromises();

    // Then
    expect(wrapper.findAllComponents(CatalogueRowSkeleton)).toHaveLength(0);
  });

  it("lists the bookshelf chosen again when the box is emptied", async () => {
    // Given
    const { screen } = open(
      new FakeCatalogueApi([firstPage()]),
      new FakeSearchApi({ oda: [firstSearchPage()] }),
      { bookshelvesApi: salonAndLeas() },
    );
    await flushPromises();
    await choose(screen, "Salon");
    await searchFor(screen, "oda");

    // When
    await searchFor(screen, "");

    // Then
    expect(
      screen.getAllByRole("listitem").map((row) => row.textContent),
    ).toEqual([expect.stringContaining("Astérix et ses amis")]);
  });

  it("writes the query asked in the address", async () => {
    // Given
    const { screen } = await listedAtTheCatalogueAddress(
      new FakeSearchApi({ goscinny: [lastSearchPage()] }),
    );

    // When
    await searchFor(screen, " goscinny ");

    // Then
    expect(address()).toBe("/catalogue?q=goscinny");
  });

  it("replaces the address's entry at each search", async () => {
    // Given
    const { screen } = await listedAtTheCatalogueAddress(
      new FakeSearchApi({
        goscinny: [lastSearchPage()],
        oda: [{ editions: [romanceDawn], next: null, near: false }],
      }),
    );
    const entries = window.history.length;

    // When
    await searchFor(screen, "goscinny");
    await searchFor(screen, "oda");

    // Then
    expect(address()).toBe("/catalogue?q=oda");
    expect(window.history.length).toBe(entries);
  });

  it("writes no query under two characters", async () => {
    // Given
    const { screen } = await listedAtTheCatalogueAddress(
      new FakeSearchApi({ goscinny: [lastSearchPage()] }),
    );

    // When
    await searchFor(screen, "goscinny");
    await searchFor(screen, " g ");

    // Then
    expect(address()).toBe("/catalogue");
  });

  it("replaces the address's entry at a choice", async () => {
    // Given
    const { screen } = await listedAtTheCatalogueAddress(new FakeSearchApi());
    const entries = window.history.length;

    // When
    await choose(screen, "Salon");

    // Then
    expect(address()).toBe(`/catalogue?bibliotheque=${salon.id}`);
    expect(window.history.length).toBe(entries);
  });

  it("keeps the words in the address at a choice", async () => {
    // Given
    const { screen } = await listedAtTheCatalogueAddress(
      new FakeSearchApi({ goscinny: [lastSearchPage()] }),
    );
    await searchFor(screen, "goscinny");

    // When
    await choose(screen, "Salon");

    // Then
    expect(address()).toBe(`/catalogue?q=goscinny&bibliotheque=${salon.id}`);
  });

  it("keeps the bookshelf in the address at a search, the bookshelves not come yet", async () => {
    // Given
    const bookshelvesApi = salonAndLeas();
    bookshelvesApi.readerBookshelves = () => new Promise(() => {});
    const { screen } = open(
      new FakeCatalogueApi([firstPage()]),
      new FakeSearchApi({ goscinny: [lastSearchPage()] }),
      {
        router: await routerAt(`/catalogue?bibliotheque=${salon.id}`),
        bookshelfId: salon.id,
        bookshelvesApi,
      },
    );
    await flushPromises();

    // When
    await searchFor(screen, "goscinny");

    // Then
    expect(address()).toBe(`/catalogue?q=goscinny&bibliotheque=${salon.id}`);
  });

  it("leads to the series of the bookshelf without the words, the bookshelves not come yet", async () => {
    // Given
    const bookshelvesApi = salonAndLeas();
    bookshelvesApi.readerBookshelves = () => new Promise(() => {});
    const { screen } = open(
      new FakeCatalogueApi([firstPage()]),
      new FakeSearchApi({ goscinny: [lastSearchPage()] }),
      { query: "goscinny", bookshelfId: salon.id, bookshelvesApi },
    );

    // When
    await flushPromises();

    // Then
    expect(
      screen.getByRole("link", { name: "Séries" }).getAttribute("href"),
    ).toBe(`/catalogue/series?bibliotheque=${salon.id}`);
  });

  it("opens on the search the address names", async () => {
    // Given
    const searchApi = new FakeSearchApi({ goscinny: [lastSearchPage()] });

    // When
    const { screen } = open(new FakeCatalogueApi([firstPage()]), searchApi, {
      query: "goscinny",
    });
    await flushPromises();

    // Then
    expect(screen.getByRole<HTMLInputElement>("searchbox").value).toBe(
      "goscinny",
    );
    expect(
      screen.getAllByRole("listitem").map((row) => row.textContent),
    ).toEqual([expect.stringContaining("Astérix le Gaulois")]);
    expect(searchApi.asked).toEqual([{ query: "goscinny", after: null }]);
  });

  it("opens on the words searched in the bookshelf the address names", async () => {
    // Given
    const found = {
      editions: [asterixLeGaulois, asterixEtSesAmis],
      next: null,
      near: false,
    };

    // When
    const { screen } = open(
      new FakeCatalogueApi([firstPage()]),
      new FakeSearchApi({ goscinny: [found, found] }),
      {
        query: "goscinny",
        bookshelfId: salon.id,
        bookshelvesApi: salonAndLeas(),
      },
    );
    await flushPromises();

    // Then
    expect(
      screen.getAllByRole("listitem").map((row) => row.textContent),
    ).toEqual([expect.stringContaining("Astérix et ses amis")]);
  });

  it("searches the whole catalogue when the address names a bookshelf not the reader's", async () => {
    // Given
    const searchApi = new FakeSearchApi({
      goscinny: [lastSearchPage(), lastSearchPage()],
      oda: [firstSearchPage(), firstSearchPage()],
    });
    const { screen } = open(new FakeCatalogueApi([firstPage()]), searchApi, {
      query: "goscinny",
      bookshelfId: "9e8d7c6b-5a4f-4e3d-8c2b-1a0f9e8d7c6b",
      bookshelvesApi: salonAndLeas(),
    });
    await flushPromises();

    // When
    await searchFor(screen, "oda");

    // Then
    expect(searchApi.asked).toEqual([
      { query: "goscinny", after: null },
      { query: "oda", after: null },
    ]);
  });

  it("shows only the loading rows until the search the address names answers", async () => {
    // Given
    const searchApi = new FakeSearchApi({
      goscinny: [new Promise<SearchPage>(() => {})],
    });

    // When
    const { wrapper, screen } = open(
      new FakeCatalogueApi([firstPage()]),
      searchApi,
      { query: "goscinny" },
    );
    await flushPromises();

    // Then
    expect(wrapper.findAllComponents(CatalogueRowSkeleton)).toHaveLength(5);
    expect(screen.queryAllByRole("listitem")).toHaveLength(0);
  });

  it("keeps the catalogue's rows while a search typed is coming", async () => {
    // Given
    const { wrapper, screen } = open(
      new FakeCatalogueApi([firstPage()]),
      new FakeSearchApi({ goscinny: [new Promise<SearchPage>(() => {})] }),
    );
    await flushPromises();

    // When
    await searchFor(screen, "goscinny");

    // Then
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
    expect(wrapper.findAllComponents(CatalogueRowSkeleton)).toHaveLength(0);
  });

  it("shows the whole catalogue at once when the box is emptied before the address's search answers", async () => {
    // Given
    const { wrapper, screen } = open(
      new FakeCatalogueApi([firstPage()]),
      new FakeSearchApi({ goscinny: [new Promise<SearchPage>(() => {})] }),
      { query: "goscinny" },
    );
    await flushPromises();

    // When
    await searchFor(screen, "");

    // Then
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
    expect(wrapper.findAllComponents(CatalogueRowSkeleton)).toHaveLength(0);
  });

  it("lists the search's answer come before the catalogue's first page", async () => {
    // Given
    const searchApi = new FakeSearchApi({ goscinny: [lastSearchPage()] });

    // When
    const { wrapper, screen } = open(
      {
        browse: () => new Promise<CataloguePage>(() => {}),
        find: () => Promise.reject(Error("no find in this case")),
        latest: () => Promise.reject(Error("no latest in this case")),
      },
      searchApi,
      { query: "goscinny" },
    );
    await flushPromises();

    // Then
    expect(screen.getAllByRole("listitem")).toHaveLength(1);
    expect(wrapper.findAllComponents(CatalogueRowSkeleton)).toHaveLength(0);
  });

  it("empties the box and shows the catalogue when the address loses its query", async () => {
    // Given
    const { wrapper, screen } = open(
      new FakeCatalogueApi([firstPage()]),
      new FakeSearchApi({ goscinny: [lastSearchPage()] }),
    );
    await flushPromises();
    await searchFor(screen, "goscinny");
    await wrapper.setProps({ query: "goscinny" });

    // When
    await wrapper.setProps({ query: "" });
    await flushPromises();

    // Then
    expect(screen.getByRole<HTMLInputElement>("searchbox").value).toBe("");
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
  });

  it("searches the query the address takes", async () => {
    // Given
    const searchApi = new FakeSearchApi({
      goscinny: [lastSearchPage()],
      oda: [{ editions: [romanceDawn], next: null, near: false }],
    });
    const { wrapper, screen } = open(
      new FakeCatalogueApi([firstPage()]),
      searchApi,
    );
    await flushPromises();
    await searchFor(screen, "goscinny");
    await wrapper.setProps({ query: "goscinny" });

    // When
    await wrapper.setProps({ query: "oda" });
    await flushPromises();

    // Then
    expect(screen.getByRole<HTMLInputElement>("searchbox").value).toBe("oda");
    expect(searchApi.asked.at(-1)).toEqual({ query: "oda", after: null });
    expect(
      screen.getAllByRole("listitem").map((row) => row.textContent),
    ).toEqual([expect.stringContaining("Romance dawn")]);
  });

  it("asks one search when the address takes other words and a bookshelf at once", async () => {
    // Given
    const searchApi = new FakeSearchApi({
      goscinny: [lastSearchPage(), lastSearchPage()],
      oda: [firstSearchPage(), firstSearchPage()],
    });
    const { wrapper } = open(new FakeCatalogueApi([firstPage()]), searchApi, {
      query: "goscinny",
      bookshelvesApi: salonAndLeas(),
    });
    await flushPromises();

    // When
    await wrapper.setProps({ query: "oda", bookshelfId: salon.id });
    await flushPromises();

    // Then
    expect(searchApi.asked).toEqual([
      { query: "goscinny", after: null },
      { query: "oda", after: null, bookshelfId: salon.id },
    ]);
  });

  it("asks nothing more when the address takes the query asked", async () => {
    // Given
    const searchApi = new FakeSearchApi({
      goscinny: [lastSearchPage(), lastSearchPage()],
    });
    const { wrapper, screen } = open(
      new FakeCatalogueApi([firstPage()]),
      searchApi,
    );
    await flushPromises();
    await searchFor(screen, "goscinny");

    // When
    await wrapper.setProps({ query: "goscinny" });
    await flushPromises();

    // Then
    expect(searchApi.asked).toHaveLength(1);
    expect(screen.getAllByRole("listitem")).toHaveLength(1);
  });

  it("keeps the text typed since when the address takes the query asked", async () => {
    // Given
    const searchApi = new FakeSearchApi({ goscinny: [lastSearchPage()] });
    const { wrapper, screen } = open(
      new FakeCatalogueApi([firstPage()]),
      searchApi,
    );
    await flushPromises();
    await searchFor(screen, "goscinny");
    const box = screen.getByRole<HTMLInputElement>("searchbox");
    await fireEvent.input(box, { target: { value: "goscinnyx" } });

    // When
    await wrapper.setProps({ query: "goscinny" });
    await flushPromises();

    // Then
    expect(box.value).toBe("goscinnyx");
    expect(searchApi.asked).toHaveLength(1);
    wrapper.unmount();
  });

  it("lists the editions carrying the tag the address names", async () => {
    // When
    const { screen } = open(mangaCatalogue(), undefined, { tag: "manga" });
    await flushPromises();

    // Then
    expect(
      screen.getAllByRole("listitem").map((row) => row.textContent),
    ).toEqual([expect.stringContaining("Astérix et ses amis")]);
  });

  it("names the tag above its rows", async () => {
    // When
    const { screen } = open(mangaCatalogue(), undefined, { tag: "manga" });
    await flushPromises();

    // Then
    const named = screen.getByText("Tag\u00a0: manga", {
      normalizer: (text) => text,
    });
    expect(
      under(
        screen.getByRole("heading", { name: "Parcourir le catalogue" }),
        named,
      ),
    ).toBe(true);
    expect(under(named, screen.getByRole("list"))).toBe(true);
  });

  it("draws neither the switch nor the search box for a tag", async () => {
    // When
    const { screen } = open(mangaCatalogue(), undefined, { tag: "manga" });
    await flushPromises();

    // Then
    expect(
      screen.queryByRole("navigation", { name: "Vue du catalogue" }),
    ).toBeNull();
    expect(screen.queryByRole("searchbox")).toBeNull();
  });

  it("shows no bookshelf selector for a tag", async () => {
    // When
    const { screen } = open(mangaCatalogue(), undefined, {
      tag: "manga",
      bookshelvesApi: salonAndLeas(),
    });
    await flushPromises();

    // Then
    expect(screen.queryByRole("button", { name: "Bibliothèque" })).toBeNull();
  });

  it("asks no bookshelf for a tag, the address naming one too", async () => {
    // Given
    const catalogueApi = mangaCatalogue();

    // When
    open(catalogueApi, undefined, {
      tag: "manga",
      bookshelfId: salon.id,
      bookshelvesApi: salonAndLeas(),
    });
    await flushPromises();

    // Then
    expect(catalogueApi.askedBookshelves).toEqual([]);
  });

  it("replaces the address with the whole catalogue at the cross", async () => {
    // Given
    const router = await routerAt("/catalogue?tag=manga");
    const { screen } = open(mangaCatalogue(), undefined, {
      router,
      tag: "manga",
    });
    await flushPromises();
    const entries = window.history.length;

    // When
    await fireEvent.click(
      screen.getByRole("button", { name: "Tous les ouvrages" }),
    );
    await flushPromises();

    // Then
    expect(address()).toBe("/catalogue");
    expect(window.history.length).toBe(entries);
  });

  it("draws the cross at 22, inside the button Tous les ouvrages", async () => {
    // When
    const { wrapper, screen } = open(mangaCatalogue(), undefined, {
      tag: "manga",
    });
    await flushPromises();

    // Then
    const cross = wrapper.findComponent(X);
    expect(
      screen
        .getByRole("button", { name: "Tous les ouvrages" })
        .contains(cross.element),
    ).toBe(true);
    expect([cross.attributes("width"), cross.attributes("height")]).toEqual([
      "22",
      "22",
    ]);
  });

  it("shows the whole catalogue when the address loses its tag", async () => {
    // Given
    const { wrapper, screen } = open(mangaCatalogue(), undefined, {
      tag: "manga",
    });
    await flushPromises();

    // When
    await wrapper.setProps({ tag: "" });
    await flushPromises();

    // Then
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
    screen.getByRole("searchbox");
    expect(
      screen.queryByText(/^Tag\u00a0: manga$/, { normalizer: (text) => text }),
    ).toBeNull();
  });

  it("shows every bookshelf when the address loses the tag it took", async () => {
    // Given
    const { wrapper, screen } = open(mangaCatalogue(), undefined, {
      bookshelvesApi: salonAndLeas(),
    });
    await flushPromises();
    await fireEvent.click(selector(screen));
    await fireEvent.click(screen.getByRole("radio", { name: "Salon" }));
    await wrapper.setProps({ tag: "manga" });
    await flushPromises();

    // When
    await wrapper.setProps({ tag: "" });
    await flushPromises();

    // Then
    expect(selector(screen).textContent).toBe("Toutes les bibliothèques");
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
  });

  it("narrows to the bookshelf the address takes", async () => {
    // Given
    const { wrapper, screen } = open(
      new FakeCatalogueApi([firstPage()]),
      undefined,
      { bookshelvesApi: salonAndLeas() },
    );
    await flushPromises();

    // When
    await wrapper.setProps({ bookshelfId: salon.id });
    await flushPromises();

    // Then
    expect(selector(screen).textContent).toBe("Salon");
    expect(
      screen.getAllByRole("listitem").map((row) => row.textContent),
    ).toEqual([expect.stringContaining("Astérix et ses amis")]);
  });

  it("searches the words in the bookshelf the address takes in place of its tag", async () => {
    // Given
    const found = {
      editions: [asterixLeGaulois, romanceDawn],
      next: null,
      near: false,
    };
    const searchApi = new FakeSearchApi({ oda: [found, found] });
    const { wrapper, screen } = open(mangaCatalogue(), searchApi, {
      tag: "manga",
      bookshelvesApi: salonAndLeas(),
    });
    await flushPromises();

    // When
    await wrapper.setProps({ tag: "", query: "oda", bookshelfId: salon.id });
    await flushPromises();

    // Then
    expect(
      screen.getAllByRole("listitem").map((row) => row.textContent),
    ).toEqual([expect.stringContaining("Romance dawn")]);
    expect(searchApi.asked).toEqual([
      { query: "oda", after: null, bookshelfId: salon.id },
    ]);
    expect(selector(screen).textContent).toBe("Salon");
  });

  it("asks no search for a tag, the address naming words too", async () => {
    // Given
    const searchApi = new FakeSearchApi({ goscinny: [lastSearchPage()] });

    // When
    const { screen } = open(mangaCatalogue(), searchApi, {
      tag: "manga",
      query: "goscinny",
    });
    await flushPromises();

    // Then
    expect(searchApi.asked).toEqual([]);
    expect(
      screen.getAllByRole("listitem").map((row) => row.textContent),
    ).toEqual([expect.stringContaining("Astérix et ses amis")]);
  });

  it("shows the whole catalogue for a tag that is not a name", async () => {
    // When
    const { screen } = open(mangaCatalogue(), undefined, { tag: " " });
    await flushPromises();

    // Then
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
    expect(
      screen.queryByText(/^Tag\u00a0:/, { normalizer: (text) => text }),
    ).toBeNull();
    screen.getByRole("searchbox");
  });

  it("says in the rows' place that no edition carries the tag", async () => {
    // Given
    const { wrapper, screen } = open(mangaCatalogue(), undefined, {
      tag: "pirates",
    });

    // When
    await flushPromises();

    // Then
    const sentence = noMatchSentence(screen, "pirates");
    expect(
      under(
        screen.getByText("Tag\u00a0: pirates", { normalizer: (text) => text }),
        sentence,
      ),
    ).toBe(true);
    expect(
      screen.queryByText("Les ouvrages de vos bibliothèques apparaîtront ici."),
    ).toBeNull();
    expect(wrapper.findAllComponents(BookOpen)).toHaveLength(0);
  });

  function firstPage(): CataloguePage {
    return {
      editions: [asterixLeGaulois, asterixEtSesAmis],
      next: asterixEtSesAmis.id,
    };
  }

  function lastPage(): CataloguePage {
    return { editions: [romanceDawn], next: null };
  }

  function firstSearchPage(): SearchPage {
    return { editions: [romanceDawn], next: romanceDawn.id, near: false };
  }

  function lastSearchPage(): SearchPage {
    return { editions: [asterixLeGaulois], next: null, near: false };
  }

  function open(
    catalogueApi: CatalogueApi,
    searchApi: SearchApi = new FakeSearchApi(),
    {
      router = createLibrisRouter(),
      query,
      tag,
      bookshelfId,
      meApi = new FakeMeApi(lea),
      bookshelvesApi = new FakeBookshelvesApi({ readerBookshelves: [] }),
    }: OpenOptions = {},
  ) {
    const wrapper = mount(CatalogueView, {
      props: { query, tag, bookshelfId },
      global: {
        plugins: [createLibrisI18n(), router],
        provide: {
          [catalogueApiKey]: catalogueApi,
          [searchApiKey]: searchApi,
          [meApiKey]: meApi,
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

  function selector(screen: BoundFunctions<typeof queries>) {
    return screen.getByRole("button", { name: "Bibliothèque" });
  }

  function choices(screen: BoundFunctions<typeof queries>) {
    return screen.getAllByRole("radio");
  }

  function noCopyOnSalon() {
    return new FakeCatalogueApi([{ editions: [asterixLeGaulois], next: null }]);
  }

  async function listedAtTheCatalogueAddress(searchApi: SearchApi) {
    const router = await routerAt("/catalogue");
    const opened = open(new FakeCatalogueApi([firstPage()]), searchApi, {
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

  function address() {
    return window.location.pathname + window.location.search;
  }

  async function searchFor(
    screen: BoundFunctions<typeof queries>,
    text: string,
  ) {
    const box = screen.getByRole<HTMLInputElement>("searchbox");
    await fireEvent.input(box, { target: { value: text } });
    await fireEvent.submit(box.form!);
    await flushPromises();
  }

  async function choose(
    screen: BoundFunctions<typeof queries>,
    bookshelfName: string,
  ) {
    await fireEvent.click(selector(screen));
    await fireEvent.click(screen.getByRole("radio", { name: bookshelfName }));
    await flushPromises();
  }

  function theLastRowComes(inView: boolean) {
    const observer = watched.at(-1);
    const target = observer?.targets.at(-1);
    if (observer === undefined || target === undefined)
      throw Error("No row is observed");
    observer.callback(
      [{ isIntersecting: inView, target } as IntersectionObserverEntry],
      {} as IntersectionObserver,
    );
  }

  function under(above: Element, below: Element) {
    return (
      (above.compareDocumentPosition(below) &
        Node.DOCUMENT_POSITION_FOLLOWING) !==
      0
    );
  }

  function noMatchSentenceIn(
    screen: BoundFunctions<typeof queries>,
    words: string,
    bookshelfName: string,
  ) {
    return screen.getByText(
      `Aucun ouvrage ne correspond à «\u00A0${words}\u00A0» dans ${bookshelfName}.`,
      { normalizer: (text) => text },
    );
  }

  function noMatchSentence(
    screen: BoundFunctions<typeof queries>,
    words: string,
  ) {
    return screen.getByText(
      `Aucun ouvrage ne correspond à «\u00A0${words}\u00A0».`,
      { normalizer: (text) => text },
    );
  }

  function watchedTargets() {
    return watched.flatMap((observer) => observer.targets);
  }

  function mangaCatalogue() {
    return new FakeCatalogueApi(
      [firstPage()],
      undefined,
      undefined,
      new FakeTagsApi().readerHasPut(["manga"], asterixEtSesAmis),
    );
  }
});
