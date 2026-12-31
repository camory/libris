import { BookOpen, CircleAlert, Gift } from "@lucide/vue";
import { fireEvent, waitFor, within } from "@testing-library/dom";
import { flushPromises, mount } from "@vue/test-utils";
import { afterEach, describe, expect, it } from "vitest";
import type { Router } from "vue-router";
import {
  catalogueApiKey,
  type CatalogueApi,
  type CataloguePage,
  type FindEditionAnswer,
} from "../../../application/CatalogueApi";
import {
  authorsApiKey,
  type AuthorsApi,
} from "../../../application/AuthorsApi";
import {
  bookshelfApiKey,
  type AddAnswer,
} from "../../../application/BookshelfApi";
import {
  copiesApiKey,
  type CopiesApi,
  type RemoveAnswer,
} from "../../../application/CopiesApi";
import {
  editionsApiKey,
  type EditionsApi,
  type SaveAnswer,
} from "../../../application/EditionsApi";
import { meApiKey } from "../../../application/MeApi";
import {
  readingsApiKey,
  type SetReadingAnswer,
} from "../../../application/ReadingsApi";
import { seriesApiKey, type SeriesApi } from "../../../application/SeriesApi";
import { tagsApiKey, type SetTagsAnswer } from "../../../application/TagsApi";
import { wishesApiKey } from "../../../application/WishesApi";
import type { Edition } from "../../../domain/Edition";
import type { Reader } from "../../../domain/Reader";
import {
  asterixEtSesAmis,
  asterixLeGaulois,
  bibliothequeDeLea,
  romanceDawn,
  salon,
} from "../../../fixture/Editions";
import { FakeAuthorsApi } from "../../../fixture/FakeAuthorsApi";
import { FakeBookshelfApi } from "../../../fixture/FakeBookshelfApi";
import {
  FakeCatalogueApi,
  type FindGiven,
} from "../../../fixture/FakeCatalogueApi";
import { FakeCopiesApi } from "../../../fixture/FakeCopiesApi";
import { FakeEditionsApi } from "../../../fixture/FakeEditionsApi";
import { FakeMeApi } from "../../../fixture/FakeMeApi";
import { FakeReadingsApi } from "../../../fixture/FakeReadingsApi";
import { FakeSeriesApi } from "../../../fixture/FakeSeriesApi";
import { FakeTagsApi } from "../../../fixture/FakeTagsApi";
import { FakeWishesApi } from "../../../fixture/FakeWishesApi";
import { later } from "../../../fixture/later";
import { normalised } from "../../../fixture/normalised";
import { putTheTag } from "../../../fixture/putTheTag";
import { lea } from "../../../fixture/Readers";
import { typeInTheTagField } from "../../../fixture/typeInTheTagField";
import BusySpinner from "../../components/BusySpinner.vue";
import HeldEditionCardSkeleton from "../../components/HeldEditionCardSkeleton.vue";
import PageTitleSkeleton from "../../components/PageTitleSkeleton.vue";
import { createLibrisI18n } from "../../i18n";
import { createLibrisRouter } from "../../router";
import EditionPageView from "./EditionPageView.vue";

const mountEditionPageView = (
  found: FindGiven | CatalogueApi,
  id = asterixLeGaulois.id,
  {
    copiesApi = new FakeCopiesApi(new Error("no removal here")),
    router = createLibrisRouter(),
    seriesApi = new FakeSeriesApi([]),
    authorsApi = new FakeAuthorsApi([]),
    editionsApi = new FakeEditionsApi(new Error("no save here")),
    readingsApi = new FakeReadingsApi(),
    tagsApi = new FakeTagsApi(),
    wishesApi = new FakeWishesApi(lea),
    bookshelfApi = new FakeBookshelfApi(new Error("no add here")),
  }: {
    copiesApi?: CopiesApi;
    router?: Router;
    seriesApi?: SeriesApi;
    authorsApi?: AuthorsApi;
    editionsApi?: EditionsApi;
    readingsApi?: FakeReadingsApi;
    tagsApi?: FakeTagsApi;
    wishesApi?: FakeWishesApi;
    bookshelfApi?: FakeBookshelfApi;
  } = {},
) =>
  mount(EditionPageView, {
    props: { id },
    global: {
      plugins: [createLibrisI18n(), router],
      provide: {
        [catalogueApiKey]:
          "outcome" in found
            ? new FakeCatalogueApi([], found, readingsApi, tagsApi, wishesApi)
            : found,
        [copiesApiKey]: copiesApi,
        [seriesApiKey]: seriesApi,
        [authorsApiKey]: authorsApi,
        [editionsApiKey]: editionsApi,
        [readingsApiKey]: readingsApi,
        [tagsApiKey]: tagsApi,
        [wishesApiKey]: wishesApi,
        [meApiKey]: new FakeMeApi(lea),
        [bookshelfApiKey]: bookshelfApi,
      },
    },
  });

class LibrisNotRemoving implements CopiesApi {
  remove(): Promise<RemoveAnswer> {
    return new Promise(() => {});
  }
}

class LibrisNotSaving implements EditionsApi {
  save(): Promise<SaveAnswer> {
    return new Promise(() => {});
  }
}

class LibrisAnsweringOnce implements CatalogueApi {
  private answered = false;

  constructor(private readonly found: FindEditionAnswer) {}

  browse(): Promise<CataloguePage> {
    return Promise.resolve({ editions: [], next: null });
  }

  find(): Promise<FindEditionAnswer> {
    if (this.answered) return new Promise(() => {});
    this.answered = true;
    return Promise.resolve(this.found);
  }

  latest(): Promise<Edition[]> {
    return Promise.reject(Error("no latest in this case"));
  }
}

class LibrisRecordingAsks implements CatalogueApi {
  readonly asked: string[] = [];

  constructor(private readonly found: FindEditionAnswer = noSuchEdition) {}

  browse(): Promise<CataloguePage> {
    return Promise.resolve({ editions: [], next: null });
  }

  find(id: string): Promise<FindEditionAnswer> {
    this.asked.push(id);
    return Promise.resolve(this.found);
  }

  latest(): Promise<Edition[]> {
    return Promise.reject(Error("no latest in this case"));
  }
}

describe("EditionPageView", () => {
  afterEach(() => {
    window.history.replaceState(null, "", "/");
  });

  it("shows the card's skeleton while the edition comes, no title", async () => {
    // Given
    const wrapper = mountEditionPageView(noSuchEdition);
    const before = seen(wrapper);

    // When
    await flushPromises();

    // Then
    expect([before, seen(wrapper)]).toEqual([
      { card: 1, title: 0 },
      { card: 0, title: 0 },
    ]);
  });

  it("says there is no such edition, alone", async () => {
    // Given
    const wrapper = mountEditionPageView(noSuchEdition);

    // When
    await flushPromises();

    // Then
    expect(normalised(wrapper.element)).toBe("Ouvrage introuvable.");
    expect(wrapper.findAllComponents(CircleAlert)).toHaveLength(1);
  });

  it("says to try again later when Libris does not answer, alone", async () => {
    // Given
    const wrapper = mountEditionPageView(
      new FakeCatalogueApi([], new TypeError("Failed to fetch")),
    );

    // When
    await flushPromises();

    // Then
    expect(normalised(wrapper.element)).toBe(
      "Erreur lors du chargement, veuillez réessayer plus tard.",
    );
    expect(wrapper.findAllComponents(CircleAlert)).toHaveLength(1);
  });

  it("shows the edition's card, its title the page's h1", async () => {
    // Given
    const wrapper = mountEditionPageView({
      outcome: "found",
      edition: asterixLeGaulois,
    });

    // When
    await flushPromises();

    // Then
    const screen = within(wrapper.element as HTMLElement);
    expect(screen.getAllByRole("heading")).toEqual([
      screen.getByRole("heading", { level: 1, name: "Astérix le Gaulois" }),
    ]);
  });

  it("shows the edition's tags under the other readers' readings", async () => {
    // Given
    const readingsApi = new FakeReadingsApi().anotherReaderHasSet(
      [{ reader: tom, state: "READING", rating: 4 }],
      asterixLeGaulois,
    );
    const tagsApi = new FakeTagsApi().readerHasPut(["manga"], asterixLeGaulois);

    // When
    const screen = await pageOf(asterixLeGaulois, { readingsApi, tagsApi });

    // Then
    const tags = screen.getByRole("list", { name: "Tags" });
    expect(tagLinks(screen)).toEqual(["manga"]);
    expect(
      screen
        .getByRole("list", { name: "Lectures de la maison" })
        .compareDocumentPosition(tags) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });

  it("puts the name typed with the reader's names", async () => {
    // Given
    const tagsApi = new FakeTagsApi().readerHasPut(["manga"], asterixLeGaulois);
    const screen = await pageOf(asterixLeGaulois, { tagsApi });

    // When
    await putTheTag(screen, "à prêter");

    // Then
    expect([
      tagsApi.asked,
      tagLinks(screen),
      screen.queryByRole("textbox", { name: "Ajouter un tag" }),
    ]).toEqual([
      [{ editionId: asterixLeGaulois.id, names: ["manga", "à prêter"] }],
      ["à prêter", "manga"],
      null,
    ]);
  });

  it("keeps the row until Libris answers, a spinner in the check", async () => {
    // Given
    const wrapper = mountEditionPageView(
      { outcome: "found", edition: asterixLeGaulois },
      asterixLeGaulois.id,
      {
        tagsApi: new LibrisNotSavingTheTags().readerHasPut(
          ["manga"],
          asterixLeGaulois,
        ),
      },
    );
    await flushPromises();
    const screen = within(wrapper.element as HTMLElement);

    // When
    await putTheTag(screen, "à prêter");

    // Then
    const check = screen.getByRole("button", { name: "Ajouter le tag" });
    expect([
      wrapper
        .findAllComponents(BusySpinner)
        .map((spinner) => check.contains(spinner.element)),
      screen.getAllByRole("textbox", { name: "Ajouter un tag" }).length,
      tagLinks(screen),
    ]).toEqual([[true], 1, ["manga"]]);
  });

  it("removes the reader's tag tapped", async () => {
    // Given
    const tagsApi = new FakeTagsApi().readerHasPut(
      ["manga", "à prêter"],
      asterixLeGaulois,
    );
    const screen = await pageOf(asterixLeGaulois, { tagsApi });

    // When
    await fireEvent.click(
      screen.getByRole("button", { name: "Retirer le tag à prêter" }),
    );
    await flushPromises();

    // Then
    expect([tagsApi.asked, tagLinks(screen)]).toEqual([
      [{ editionId: asterixLeGaulois.id, names: ["manga"] }],
      ["manga"],
    ]);
  });

  it("keeps the tags until Libris answers, a spinner in the cross", async () => {
    // Given
    const wrapper = mountEditionPageView(
      { outcome: "found", edition: asterixLeGaulois },
      asterixLeGaulois.id,
      {
        tagsApi: new LibrisNotSavingTheTags().readerHasPut(
          ["manga"],
          asterixLeGaulois,
        ),
      },
    );
    await flushPromises();
    const screen = within(wrapper.element as HTMLElement);

    // When
    await fireEvent.click(
      screen.getByRole("button", { name: "Retirer le tag manga" }),
    );
    await flushPromises();

    // Then
    const cross = screen.getByRole("button", { name: "Retirer le tag manga" });
    expect([
      wrapper
        .findAllComponents(BusySpinner)
        .map((spinner) => cross.contains(spinner.element)),
      tagLinks(screen),
    ]).toEqual([[true], ["manga"]]);
  });

  it("says the tags were not saved when Libris does not answer, the tags as they were", async () => {
    // Given
    const tagsApi = new FakeTagsApi().readerHasPut(["manga"], asterixLeGaulois);
    const screen = await pageOf(asterixLeGaulois, { tagsApi });
    tagsApi.doesNotAnswer();

    // When
    await fireEvent.click(
      screen.getByRole("button", { name: "Retirer le tag manga" }),
    );
    await flushPromises();

    // Then
    expect([
      screen.queryAllByText(
        "Erreur lors de l'enregistrement, veuillez réessayer plus tard.",
      ).length,
      tagLinks(screen),
    ]).toEqual([1, ["manga"]]);
  });

  it("suggests the tag names Libris answers", async () => {
    // Given
    const tagsApi = new FakeTagsApi().seesTheNames("manga", "pirates");
    const screen = await pageOf(asterixLeGaulois, { tagsApi });

    // When
    await typeInTheTagField(screen, "pi");

    // Then
    expect(screen.queryAllByRole("button", { name: "pirates" }).length).toBe(1);
  });

  it("asks the names again at each opening", async () => {
    // Given
    const tagsApi = new FakeTagsApi().seesTheNames("pirates");
    const screen = await pageOf(asterixLeGaulois, { tagsApi });
    await putTheTag(screen, "manga");
    tagsApi.seesTheNames("pirates", "policier");

    // When
    await typeInTheTagField(screen, "po");

    // Then
    expect(screen.queryAllByRole("button", { name: "policier" }).length).toBe(
      1,
    );
  });

  it("shows the stored cover as Libris's, with no button", async () => {
    // Given
    const wrapper = mountEditionPageView(
      { outcome: "found", edition: romanceDawnOnlyViewed },
      romanceDawn.id,
    );

    // When
    await flushPromises();

    // Then
    const screen = within(wrapper.element as HTMLElement);
    const cover = screen.getByRole("img", {
      name: "Couverture de Romance dawn",
    });
    expect(cover.getAttribute("src")).toBe(romanceDawn.coverUrl);
    expect(buttonsBesideTheReading(screen)).toEqual([
      screen.getByRole("button", { name: "Modifier" }),
    ]);
  });

  it("shows the stand-in when no cover is stored", async () => {
    // Given
    const wrapper = mountEditionPageView({
      outcome: "found",
      edition: asterixLeGaulois,
    });

    // When
    await flushPromises();

    // Then
    expect(
      within(wrapper.element as HTMLElement).queryAllByRole("img"),
    ).toEqual([]);
    expect(wrapper.findAllComponents(BookOpen)).toHaveLength(2);
  });

  it("asks the edition of each id it is given", async () => {
    // Given
    const libris = new LibrisRecordingAsks();
    const wrapper = mountEditionPageView(libris, asterixLeGaulois.id);
    await flushPromises();

    // When
    await wrapper.setProps({ id: asterixEtSesAmis.id });
    await flushPromises();

    // Then
    expect(libris.asked).toEqual([asterixLeGaulois.id, asterixEtSesAmis.id]);
  });

  it("shows the card's skeleton again while another edition comes", async () => {
    // Given
    const wrapper = mountEditionPageView(noSuchEdition, asterixLeGaulois.id);
    await flushPromises();

    // When
    await wrapper.setProps({ id: asterixEtSesAmis.id });
    const during = seen(wrapper);
    await flushPromises();

    // Then
    expect(during).toEqual({ card: 1, title: 0 });
    expect(normalised(wrapper.element)).toBe("Ouvrage introuvable.");
  });

  it("asks the edition on each arrival", async () => {
    // Given
    const libris = new LibrisRecordingAsks();
    mountEditionPageView(libris).unmount();
    await flushPromises();

    // When
    mountEditionPageView(libris);
    await flushPromises();

    // Then
    expect(libris.asked).toEqual([asterixLeGaulois.id, asterixLeGaulois.id]);
  });

  it("removes one copy of the row whose Retirer is tapped", async () => {
    // Given
    const copiesApi = new FakeCopiesApi({ outcome: "removed" });
    const wrapper = mountEditionPageView(
      { outcome: "found", edition: romanceDawnTwiceOnLea },
      romanceDawn.id,
      { copiesApi },
    );
    await flushPromises();
    const screen = within(wrapper.element as HTMLElement);
    screen.getByRole("button", { name: "Retirer un exemplaire" }).click();
    await flushPromises();

    // When
    screen.getByRole("button", { name: "Retirer" }).click();
    await flushPromises();

    // Then
    expect(copiesApi.asked).toEqual([
      expect.toBeOneOf(romanceDawnTwiceOnLea.copies.map((copy) => copy.id)),
    ]);
  });

  it("shows the spinner while the removal is sent", async () => {
    // Given
    const wrapper = mountEditionPageView(
      { outcome: "found", edition: romanceDawnTwiceOnLea },
      romanceDawn.id,
      { copiesApi: new LibrisNotRemoving() },
    );
    await flushPromises();
    const screen = within(wrapper.element as HTMLElement);
    screen.getByRole("button", { name: "Retirer un exemplaire" }).click();
    await flushPromises();

    // When
    screen.getByRole("button", { name: "Retirer" }).click();
    await flushPromises();

    // Then
    expect(
      screen.getByRole("button", { name: "Retrait en cours…" }),
    ).toBeTruthy();
  });

  it("asks the edition again once the copy is removed", async () => {
    // Given
    const wrapper = mountEditionPageView(
      new FakeCatalogueApi(
        [],
        [
          { outcome: "found", edition: romanceDawnTwiceOnLea },
          { outcome: "found", edition: romanceDawnOnceOnLea },
        ],
      ),
      romanceDawn.id,
      { copiesApi: new FakeCopiesApi({ outcome: "removed" }) },
    );
    await flushPromises();
    const screen = within(wrapper.element as HTMLElement);
    screen.getByRole("button", { name: "Retirer un exemplaire" }).click();
    await flushPromises();

    // When
    screen.getByRole("button", { name: "Retirer" }).click();
    await flushPromises();

    // Then
    expect(screen.queryByText("2 exemplaires")).toBeNull();
    expect(screen.getByText("Dans Bibliothèque de Léa")).toBeTruthy();
  });

  it("keeps the card, its spinner turning, while the edition is asked again", async () => {
    // Given
    const wrapper = mountEditionPageView(
      new LibrisAnsweringOnce({
        outcome: "found",
        edition: romanceDawnTwiceOnLea,
        readings: { mine: null, others: [] },
        tags: [],
      }),
      romanceDawn.id,
      { copiesApi: new FakeCopiesApi({ outcome: "removed" }) },
    );
    await flushPromises();
    const screen = within(wrapper.element as HTMLElement);
    screen.getByRole("button", { name: "Retirer un exemplaire" }).click();
    await flushPromises();

    // When
    screen.getByRole("button", { name: "Retirer" }).click();
    await flushPromises();

    // Then
    expect(seen(wrapper)).toEqual({ card: 0, title: 0 });
    expect(
      screen.getByRole("button", { name: "Retrait en cours…" }),
    ).toBeTruthy();
  });

  it("says the removal failed when Libris does not answer", async () => {
    // Given
    const wrapper = mountEditionPageView(
      { outcome: "found", edition: romanceDawnTwiceOnLea },
      romanceDawn.id,
      { copiesApi: new FakeCopiesApi(new TypeError("Failed to fetch")) },
    );
    await flushPromises();
    const screen = within(wrapper.element as HTMLElement);
    screen.getByRole("button", { name: "Retirer un exemplaire" }).click();
    await flushPromises();

    // When
    screen.getByRole("button", { name: "Retirer" }).click();
    await flushPromises();

    // Then
    expect(
      screen.getByText("Erreur lors du retrait, veuillez réessayer plus tard."),
    ).toBeTruthy();
    expect(
      screen.getByText("Retirer un exemplaire de Bibliothèque de Léa ?"),
    ).toBeTruthy();
  });

  it("goes to the catalogue once the last copy is removed, opened from its address", async () => {
    // Given
    const router = await routerOn(romanceDawnPage);
    const screen = await askingToRemove(router);

    // When
    screen.getByRole("button", { name: "Retirer" }).click();

    // Then
    await waitFor(() => expect(window.location.pathname).toBe("/catalogue"));
  });

  it("goes back to the screen it was opened from once the last copy is removed", async () => {
    // Given
    const router = await routerOn("/catalogue/series", romanceDawnPage);
    const screen = await askingToRemove(router);

    // When
    screen.getByRole("button", { name: "Retirer" }).click();

    // Then
    await waitFor(() =>
      expect(window.location.pathname).toBe("/catalogue/series"),
    );
  });

  it("leaves the history when it goes to the catalogue", async () => {
    // Given
    const router = await routerOn(romanceDawnPage);
    const screen = await askingToRemove(router);
    const entries = window.history.length;

    // When
    screen.getByRole("button", { name: "Retirer" }).click();
    await waitFor(() => expect(window.location.pathname).toBe("/catalogue"));

    // Then
    expect(window.history.length).toBe(entries);
  });

  it("leaves the history when it goes back", async () => {
    // Given
    const router = await routerOn("/catalogue/series", romanceDawnPage);
    const screen = await askingToRemove(router);
    const entries = window.history.length;

    // When
    screen.getByRole("button", { name: "Retirer" }).click();
    await waitFor(() =>
      expect(window.location.pathname).toBe("/catalogue/series"),
    );

    // Then
    expect(window.history.length).toBe(entries);
  });

  it("keeps its spinner while it goes back", async () => {
    // Given
    const router = await routerOn("/catalogue/series", romanceDawnPage);
    const screen = await askingToRemove(router);

    // When
    screen.getByRole("button", { name: "Retirer" }).click();
    await flushPromises();

    // Then
    expect(window.location.pathname).toBe(romanceDawnPage);
    expect(
      screen.getByRole("button", { name: "Retrait en cours…" }),
    ).toBeTruthy();
  });

  it("asks nothing more once the last copy is removed", async () => {
    // Given
    const libris = new LibrisRecordingAsks({
      outcome: "found",
      edition: romanceDawnOnceOnLea,
      readings: { mine: null, others: [] },
      tags: [],
    });
    const router = await routerOn(romanceDawnPage);
    const screen = await askingToRemove(router, libris);

    // When
    screen.getByRole("button", { name: "Retirer" }).click();
    await waitFor(() => expect(window.location.pathname).toBe("/catalogue"));

    // Then
    expect(libris.asked).toEqual([romanceDawn.id]);
  });

  it("stays on the page while a copy is left on a guest's bookshelf", async () => {
    // Given
    const router = await routerOn(romanceDawnPage);
    const screen = await askingToRemove(
      router,
      new FakeCatalogueApi(
        [],
        [
          { outcome: "found", edition: romanceDawnOnLeaAndViewedOnSalon },
          { outcome: "found", edition: romanceDawnViewedOnSalon },
        ],
      ),
    );

    // When
    screen.getByRole("button", { name: "Retirer" }).click();
    await flushPromises();

    // Then
    expect(window.location.pathname).toBe(romanceDawnPage);
    expect(screen.queryByText(/Bibliothèque de Léa/)).toBeNull();
    expect(screen.getByText("Dans Salon")).toBeTruthy();
  });

  it("goes back too when the copy was already gone", async () => {
    // Given
    const router = await routerOn(romanceDawnPage);
    const screen = await askingToRemove(
      router,
      { outcome: "found", edition: romanceDawnOnceOnLea },
      new FakeCopiesApi({ outcome: "problem", type: "/problems/not-found" }),
    );

    // When
    screen.getByRole("button", { name: "Retirer" }).click();

    // Then
    await waitFor(() => expect(window.location.pathname).toBe("/catalogue"));
  });

  it("offers the pencil on the card whatever the reader's role", async () => {
    // Given
    const wrapper = mountEditionPageView(
      { outcome: "found", edition: asterixWithIsbnOnlyViewed },
      asterixLeGaulois.id,
    );

    // When
    await flushPromises();

    // Then
    const screen = within(wrapper.element as HTMLElement);
    expect(buttonsBesideTheReading(screen)).toEqual([
      screen.getByRole("button", { name: "Modifier" }),
    ]);
  });

  it("offers the pencil on an edition with no ISBN", async () => {
    // Given
    const wrapper = mountEditionPageView({
      outcome: "found",
      edition: asterixLeGaulois,
    });

    // When
    await flushPromises();

    // Then
    expect(
      within(wrapper.element as HTMLElement).getByRole("button", {
        name: "Modifier",
      }),
    ).toBeDefined();
  });

  it("shows the form with no ISBN line on the pencil of an edition with no ISBN", async () => {
    // Given
    const screen = await pageOf(asterixLeGaulois);

    // When
    await tapPencil(screen);

    // Then
    expect(
      screen.getByRole<HTMLInputElement>("textbox", { name: "Titre" }).value,
    ).toBe("Astérix le Gaulois");
    expect(screen.queryByText("ISBN")).toBeNull();
  });

  it("saves the edits of an edition with no ISBN under its id", async () => {
    // Given
    const editionsApi = new FakeEditionsApi({
      outcome: "saved",
      edition: asterixLeGaulois,
    });
    const screen = await pageOf(asterixLeGaulois, { editionsApi });
    await tapPencil(screen);
    await typeTitle(screen, "Astérix le gaulois");

    // When
    await tapSave(screen);

    // Then
    expect(
      editionsApi.asked.map(({ id, edition }) => [id, edition.title]),
    ).toEqual([[asterixLeGaulois.id, "Astérix le gaulois"]]);
  });

  it("shows the form in place of the card on the pencil", async () => {
    // Given
    const screen = await pageOf(asterixWithIsbn);

    // When
    await tapPencil(screen);

    // Then
    expect(
      screen.getByRole<HTMLInputElement>("textbox", { name: "Titre" }).value,
    ).toBe("Astérix le Gaulois");
    expect(screen.getByText("9782012101333")).toBeDefined();
    expect(
      screen.getByRole("button", { name: "Annuler les modifications" }),
    ).toBeDefined();
    expect(screen.queryByRole("button", { name: "Modifier" })).toBeNull();
  });

  it("keeps the answered title as the page's heading while the form shows", async () => {
    // Given
    const screen = await pageOf(asterixWithIsbn);
    await tapPencil(screen);

    // When
    await typeTitle(screen, "Astérix le gaulois");

    // Then
    expect(screen.getAllByRole("heading")).toEqual([
      screen.getByRole("heading", { level: 1, name: "Astérix le Gaulois" }),
    ]);
  });

  it("says Existante in Série for a series Libris knows", async () => {
    // Given
    const screen = await pageOf(asterixWithIsbn, {
      seriesApi: new FakeSeriesApi([], undefined, ["Astérix"]),
    });

    // When
    await tapPencil(screen);

    // Then
    expect(screen.getByText("Existante")).toBeDefined();
  });

  it("says Existant for an author Libris knows", async () => {
    // Given
    const screen = await pageOf(asterixWithIsbn, {
      authorsApi: new FakeAuthorsApi(["René Goscinny"]),
    });

    // When
    await tapPencil(screen);

    // Then
    expect(screen.getAllByText("Existant")).toHaveLength(1);
  });

  it("shows the stored cover in the form with no dot", async () => {
    // Given
    const screen = await pageOf(romanceDawnWithIsbn);

    // When
    await tapPencil(screen);

    // Then
    const cover = screen.getByRole("img", {
      name: "Couverture de Romance dawn",
    });
    expect(cover.getAttribute("src")).toBe(romanceDawn.coverUrl);
    expect(screen.queryAllByRole("button", { name: /^Couverture / })).toEqual(
      [],
    );
  });

  it("shows the card again on the cross, the edits dropped", async () => {
    // Given
    const screen = await pageOf(asterixWithIsbn);
    await tapPencil(screen);
    await typeTitle(screen, "Astérix le gaulois");

    // When
    await tapCross(screen);

    // Then
    expect(screen.queryByRole("textbox", { name: "Titre" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Enregistrer" })).toBeNull();
    expect(
      screen.queryByRole("button", { name: "Annuler les modifications" }),
    ).toBeNull();
    expect(screen.getByRole("button", { name: "Modifier" })).toBeDefined();
    expect(
      screen.getByRole("button", { name: "Retirer un exemplaire" }),
    ).toBeDefined();
  });

  it("reopens the form as answered after the cross", async () => {
    // Given
    const screen = await pageOf(asterixWithIsbn);
    await tapPencil(screen);
    await typeTitle(screen, "Astérix le gaulois");
    await tapCross(screen);

    // When
    await tapPencil(screen);

    // Then
    expect(
      screen.getByRole<HTMLInputElement>("textbox", { name: "Titre" }).value,
    ).toBe("Astérix le Gaulois");
  });

  it("saves the edits under the edition's id", async () => {
    // Given
    const editionsApi = new FakeEditionsApi({
      outcome: "saved",
      edition: asterixWithIsbn,
    });
    const screen = await pageOf(asterixWithIsbn, { editionsApi });
    await tapPencil(screen);
    await typeTitle(screen, "Astérix le gaulois");

    // When
    await tapSave(screen);

    // Then
    expect(
      editionsApi.asked.map(({ id, edition }) => [id, edition.title]),
    ).toEqual([[asterixWithIsbn.id, "Astérix le gaulois"]]);
  });

  it("says Enregistrement en cours… while the save runs, the fields accepting nothing", async () => {
    // Given
    const screen = await pageOf(asterixWithIsbn, {
      editionsApi: new LibrisNotSaving(),
    });
    await tapPencil(screen);
    await typeTitle(screen, "Astérix le gaulois");

    // When
    await tapSave(screen);

    // Then
    expect(
      screen.getByRole("button", { name: "Enregistrement en cours…" }),
    ).toBeDefined();
    expect(
      screen.getByRole<HTMLInputElement>("textbox", { name: "Titre" }).disabled,
    ).toBe(true);
  });

  it("keeps the cross from dropping the edits while the save runs", async () => {
    // Given
    const screen = await pageOf(asterixWithIsbn, {
      editionsApi: new LibrisNotSaving(),
    });
    await tapPencil(screen);
    await typeTitle(screen, "Astérix le gaulois");

    // When
    await tapSave(screen);

    // Then
    expect(
      screen.getByRole<HTMLButtonElement>("button", {
        name: "Annuler les modifications",
      }).disabled,
    ).toBe(true);
  });

  it("closes the form once saved", async () => {
    // Given
    const screen = await pageOf(asterixWithIsbn, {
      editionsApi: new FakeEditionsApi({
        outcome: "saved",
        edition: asterixWithIsbn,
      }),
    });
    await tapPencil(screen);
    await typeTitle(screen, "Astérix le gaulois");

    // When
    await tapSave(screen);

    // Then
    expect(screen.queryByRole("textbox", { name: "Titre" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Enregistrer" })).toBeNull();
    expect(screen.getByRole("button", { name: "Modifier" })).toBeDefined();
  });

  it("shows the card as Libris answered the save", async () => {
    // Given
    const screen = await pageOf(asterixWithIsbn, {
      editionsApi: new FakeEditionsApi({
        outcome: "saved",
        edition: { ...asterixWithIsbn, subtitle: "Une aventure d'Astérix" },
      }),
    });
    await tapPencil(screen);
    await typeTitle(screen, "Astérix le gaulois");

    // When
    await tapSave(screen);

    // Then
    expect(screen.getByText("Une aventure d'Astérix")).toBeDefined();
  });

  it("says the save failed when Libris refuses it", async () => {
    // Given
    const screen = await pageOf(asterixWithIsbn, { editionsApi: refused() });
    await tapPencil(screen);
    await typeTitle(screen, "Astérix le gaulois");

    // When
    await tapSave(screen);

    // Then
    expect(
      screen.getByText(
        "Erreur lors de l'enregistrement, veuillez réessayer plus tard.",
      ),
    ).toBeDefined();
  });

  it("keeps the form as left once the save failed", async () => {
    // Given
    const screen = await pageOf(asterixWithIsbn, { editionsApi: refused() });
    await tapPencil(screen);
    await typeTitle(screen, "Astérix le gaulois");

    // When
    await tapSave(screen);

    // Then
    const title = screen.getByRole<HTMLInputElement>("textbox", {
      name: "Titre",
    });
    expect(title.value).toBe("Astérix le gaulois");
    expect(title.disabled).toBe(false);
    expect(screen.getByRole("button", { name: "Enregistrer" })).toBeDefined();
  });

  it("opens the form without the failed save's message once the cross dropped it", async () => {
    // Given
    const screen = await pageOf(asterixWithIsbn, { editionsApi: refused() });
    await tapPencil(screen);
    await typeTitle(screen, "Astérix le gaulois");
    await tapSave(screen);
    await tapCross(screen);

    // When
    await tapPencil(screen);

    // Then
    expect(
      screen.queryByText(
        "Erreur lors de l'enregistrement, veuillez réessayer plus tard.",
      ),
    ).toBeNull();
  });

  it("shows the reader's state on the card", async () => {
    // Given
    const readingsApi = new FakeReadingsApi().readerHasSet(
      { state: "FINISHED", rating: null },
      asterixLeGaulois,
    );

    // When
    const screen = await pageOf(asterixLeGaulois, { readingsApi });

    // Then
    expect(pressedStates(screen)).toEqual(["Lu"]);
  });

  it("shows the reader's state the edition was found with, asking no more", async () => {
    // Given
    const libris = new LibrisRecordingAsks({
      outcome: "found",
      edition: asterixLeGaulois,
      readings: { mine: { state: "FINISHED", rating: null }, others: [] },
      tags: [],
    });

    // When
    const wrapper = mountEditionPageView(libris);
    await flushPromises();

    // Then
    const screen = within(wrapper.element as HTMLElement);
    expect(pressedStates(screen)).toEqual(["Lu"]);
    expect(libris.asked).toEqual([asterixLeGaulois.id]);
  });

  it("keeps the state tapped once the edition is saved", async () => {
    // Given
    const screen = await pageOf(asterixWithIsbn, {
      editionsApi: new FakeEditionsApi({
        outcome: "saved",
        edition: asterixWithIsbn,
      }),
    });
    await tapState(screen, "En cours");
    await tapPencil(screen);

    // When
    await tapSave(screen);

    // Then
    expect(pressedStates(screen)).toEqual(["En cours"]);
  });

  it("saves the state tapped, the reading whole", async () => {
    // Given
    const readingsApi = new FakeReadingsApi();
    const screen = await pageOf(asterixLeGaulois, { readingsApi });

    // When
    await tapState(screen, "En cours");

    // Then
    expect(readingsApi.asked).toEqual([
      {
        editionId: asterixLeGaulois.id,
        reading: { state: "READING", rating: null },
      },
    ]);
    expect(pressedStates(screen)).toEqual(["En cours"]);
  });

  it("keeps the chosen state until Libris answers, the tapped chip turning", async () => {
    // Given
    const wrapper = mountEditionPageView(
      { outcome: "found", edition: asterixLeGaulois },
      asterixLeGaulois.id,
      {
        readingsApi: new LibrisNotSavingTheReading().readerHasSet(
          { state: "TO_READ", rating: null },
          asterixLeGaulois,
        ),
      },
    );
    await flushPromises();
    const screen = within(wrapper.element as HTMLElement);

    // When
    await tapState(screen, "En cours");

    // Then
    const spinners = wrapper.findAllComponents(BusySpinner);
    expect(pressedStates(screen)).toEqual(["À lire"]);
    expect(spinners).toHaveLength(1);
    expect(
      readingStates(screen)
        .getByRole("button", { name: "En cours" })
        .contains(spinners[0].element),
    ).toBe(true);
    expect(
      readingStates(screen)
        .getAllByRole("button")
        .map((chip) => chip.hasAttribute("disabled")),
    ).toEqual([true, true, true, true]);
  });

  it("shows the reader's stars on the card", async () => {
    // Given
    const readingsApi = new FakeReadingsApi().readerHasSet(
      { state: null, rating: 3 },
      asterixLeGaulois,
    );

    // When
    const screen = await pageOf(asterixLeGaulois, { readingsApi });

    // Then
    expect(pressedStars(screen)).toEqual(["Note\u00a0: 3 étoiles"]);
  });

  it("shows the other readers' lines under the reader's stars", async () => {
    // Given
    const readingsApi = new FakeReadingsApi()
      .readerHasSet({ state: "FINISHED", rating: 5 }, asterixLeGaulois)
      .anotherReaderHasSet(
        [{ reader: tom, state: "READING", rating: 4 }],
        asterixLeGaulois,
      );

    // When
    const screen = await pageOf(asterixLeGaulois, { readingsApi });

    // Then
    const lines = otherReadersLines(screen);
    expect(lines).toHaveLength(1);
    within(lines[0]!).getByText("Tom");
    expect(
      screen
        .getByRole("button", { name: "Note\u00a0: 5 étoiles" })
        .compareDocumentPosition(lines[0]!) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });

  it("says the reading was not saved under the stars, above the other readers' lines", async () => {
    // Given
    const readingsApi = new FakeReadingsApi()
      .readerHasSet({ state: "FINISHED", rating: 5 }, asterixLeGaulois)
      .anotherReaderHasSet(
        [{ reader: tom, state: "READING", rating: 4 }],
        asterixLeGaulois,
      );
    const screen = await pageOf(asterixLeGaulois, { readingsApi });
    readingsApi.doesNotAnswer();

    // When
    await tapState(screen, "En cours");

    // Then
    const message = screen.getByText(
      "Erreur lors de l'enregistrement, veuillez réessayer plus tard.",
    );
    expect(
      screen
        .getByRole("button", { name: "Note\u00a0: 5 étoiles" })
        .compareDocumentPosition(message) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    expect(
      message.compareDocumentPosition(otherReadersLines(screen)[0]!) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });

  it("keeps the other readers' lines once the edition is saved", async () => {
    // Given
    const readingsApi = new FakeReadingsApi().anotherReaderHasSet(
      [{ reader: tom, state: "READING", rating: 4 }],
      asterixWithIsbn,
    );
    const screen = await pageOf(asterixWithIsbn, {
      readingsApi,
      editionsApi: new FakeEditionsApi({
        outcome: "saved",
        edition: asterixWithIsbn,
      }),
    });
    await tapPencil(screen);

    // When
    await tapSave(screen);

    // Then
    const lines = otherReadersLines(screen);
    expect(lines).toHaveLength(1);
    within(lines[0]!).getByText("Tom");
  });

  it("saves the stars tapped, the reading whole", async () => {
    // Given
    const readingsApi = new FakeReadingsApi().readerHasSet(
      { state: "TO_READ", rating: null },
      asterixLeGaulois,
    );
    const screen = await pageOf(asterixLeGaulois, { readingsApi });

    // When
    await tapStar(screen, "Note\u00a0: 4 étoiles");

    // Then
    expect(readingsApi.asked).toEqual([
      {
        editionId: asterixLeGaulois.id,
        reading: { state: "TO_READ", rating: 4 },
      },
    ]);
    expect(pressedStars(screen)).toEqual(["Note\u00a0: 4 étoiles"]);
  });

  it("keeps the shown stars until Libris answers, the tapped star turning", async () => {
    // Given
    const wrapper = mountEditionPageView(
      { outcome: "found", edition: asterixLeGaulois },
      asterixLeGaulois.id,
      {
        readingsApi: new LibrisNotSavingTheReading().readerHasSet(
          { state: "TO_READ", rating: 2 },
          asterixLeGaulois,
        ),
      },
    );
    await flushPromises();
    const screen = within(wrapper.element as HTMLElement);

    // When
    await tapStar(screen, "Note\u00a0: 4 étoiles");

    // Then
    const spinners = wrapper.findAllComponents(BusySpinner);
    expect(pressedStars(screen)).toEqual(["Note\u00a0: 2 étoiles"]);
    expect(spinners).toHaveLength(1);
    expect(
      screen
        .getByRole("button", { name: "Note\u00a0: 4 étoiles" })
        .contains(spinners[0].element),
    ).toBe(true);
    expect(
      stars(screen).map((star: HTMLElement) => star.hasAttribute("disabled")),
    ).toEqual([true, true, true, true, true]);
  });

  it("accepts no state while the stars are sent", async () => {
    // Given
    const screen = await pageOf(asterixLeGaulois, {
      readingsApi: new LibrisNotSavingTheReading().readerHasSet(
        { state: "TO_READ", rating: 2 },
        asterixLeGaulois,
      ),
    });

    // When
    await tapStar(screen, "Note\u00a0: 4 étoiles");

    // Then
    expect(
      readingStates(screen)
        .getAllByRole("button")
        .map((chip) => chip.hasAttribute("disabled")),
    ).toEqual([true, true, true, true]);
  });

  it("accepts no stars while a state is sent", async () => {
    // Given
    const screen = await pageOf(asterixLeGaulois, {
      readingsApi: new LibrisNotSavingTheReading().readerHasSet(
        { state: "TO_READ", rating: 2 },
        asterixLeGaulois,
      ),
    });

    // When
    await tapState(screen, "En cours");

    // Then
    expect(
      stars(screen).map((star: HTMLElement) => star.hasAttribute("disabled")),
    ).toEqual([true, true, true, true, true]);
  });

  it("names who wishes the ouvrage of which the reader has no copy", async () => {
    // Given
    const wishesApi = tomAndTheReaderWish(asterixWithNoCopy);

    // When
    const screen = await pageOf(asterixWithNoCopy, { wishesApi });

    // Then
    expect(wishLine(screen)).toBe("Souhaité par Tom et moi");
  });

  it("shows neither the reading nor the tags of an ouvrage with no copy", async () => {
    // Given
    const wishesApi = tomAndTheReaderWish(asterixWithNoCopy);

    // When
    const screen = await pageOf(asterixWithNoCopy, { wishesApi });

    // Then
    expect([
      screen.queryByRole("group", { name: "État de lecture" }),
      screen.queryByRole("list", { name: "Tags" }),
    ]).toEqual([null, null]);
  });

  it("shows the wish's square as wished when the reader wishes the ouvrage", async () => {
    // Given
    const wishesApi = tomAndTheReaderWish(asterixWithNoCopy);

    // When
    const screen = await pageOf(asterixWithNoCopy, { wishesApi });

    // Then
    expect(
      screen.queryAllByRole("button", {
        name: "Retirer de mes souhaits",
        pressed: true,
      }).length,
    ).toBe(1);
  });

  it("accepts nothing on the wish's square while the wish is sent, a spinner in it", async () => {
    // Given
    const wrapper = mountEditionPageView(
      { outcome: "found", edition: asterixWithNoCopy },
      asterixWithNoCopy.id,
      { wishesApi: tomWishes(asterixWithNoCopy).answersAfter(never) },
    );
    await flushPromises();
    const screen = within(wrapper.element as HTMLElement);

    // When
    await tapSquare(screen, "Ajouter à mes souhaits");

    // Then
    const square = screen.getByRole("button", {
      name: "Ajouter à mes souhaits",
    });
    expect([
      square.hasAttribute("disabled"),
      wrapper
        .findAllComponents(BusySpinner)
        .map((spinner) => square.contains(spinner.element)),
    ]).toEqual([true, [true]]);
  });

  it("leaves the card and the square as they were when the wish fails", async () => {
    // Given
    const wishesApi = tomWishes(asterixWithNoCopy).doesNotAnswer();
    const screen = await pageOf(asterixWithNoCopy, { wishesApi });

    // When
    await tapSquare(screen, "Ajouter à mes souhaits");

    // Then
    expect(wishLine(screen)).toBe("Souhaité par Tom");
    const square = screen.getByRole("button", {
      name: "Ajouter à mes souhaits",
      pressed: false,
    });
    expect(
      screen.getByText(wishFailedSentence).compareDocumentPosition(square),
    ).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
  });

  it("leaves the others named once the reader's wish is taken back", async () => {
    // Given
    const wishesApi = tomAndTheReaderWish(asterixWithNoCopy);
    const screen = await pageOf(asterixWithNoCopy, { wishesApi });

    // When
    await tapSquare(screen, "Retirer de mes souhaits");

    // Then
    expect(wishLine(screen)).toBe("Souhaité par Tom");
  });

  it("accepts nothing on the wish's square while the take-back is sent, a spinner in it", async () => {
    // Given
    const wrapper = mountEditionPageView(
      { outcome: "found", edition: asterixWithNoCopy },
      asterixWithNoCopy.id,
      { wishesApi: tomAndTheReaderWish(asterixWithNoCopy).answersAfter(never) },
    );
    await flushPromises();
    const screen = within(wrapper.element as HTMLElement);

    // When
    await tapSquare(screen, "Retirer de mes souhaits");

    // Then
    const square = screen.getByRole("button", {
      name: "Retirer de mes souhaits",
    });
    expect([
      square.hasAttribute("disabled"),
      wrapper
        .findAllComponents(BusySpinner)
        .map((spinner) => square.contains(spinner.element)),
    ]).toEqual([true, [true]]);
  });

  it("leaves the reader named when the take-back fails", async () => {
    // Given
    const wishesApi = tomAndTheReaderWish(asterixWithNoCopy).doesNotAnswer();
    const screen = await pageOf(asterixWithNoCopy, { wishesApi });

    // When
    await tapSquare(screen, "Retirer de mes souhaits");

    // Then
    expect(wishLine(screen)).toBe("Souhaité par Tom et moi");
    screen.getByRole("button", {
      name: "Retirer de mes souhaits",
      pressed: true,
    });
    screen.getByText(wishFailedSentence);
  });

  it("forgets the failed take-back on the page of another ouvrage", async () => {
    // Given
    const wishesApi = tomAndTheReaderWish(asterixWithNoCopy).doesNotAnswer();
    const wrapper = await pageBeforeAnother(wishesApi);
    const screen = within(wrapper.element as HTMLElement);
    await tapSquare(screen, "Retirer de mes souhaits");

    // When
    await wrapper.setProps({ id: asterixEtSesAmisWithNoCopy.id });
    await flushPromises();

    // Then
    screen.getByRole("button", { name: "Ajouter à mes souhaits" });
    expect(screen.queryByText(wishFailedSentence)).toBeNull();
  });

  it("says nothing on the page of another ouvrage of a wish that fails after it came", async () => {
    // Given
    const wishing = later<void>();
    const wishesApi = new FakeWishesApi(lea).answersAfter(wishing.answer);
    const wrapper = await pageBeforeAnother(wishesApi);
    const screen = within(wrapper.element as HTMLElement);
    await tapSquare(screen, "Ajouter à mes souhaits");
    await wrapper.setProps({ id: asterixEtSesAmisWithNoCopy.id });
    await flushPromises();

    // When
    wishing.fails(new TypeError("Failed to fetch"));
    await flushPromises();

    // Then
    screen.getByRole("button", { name: "Ajouter à mes souhaits" });
    expect(screen.queryByText(wishFailedSentence)).toBeNull();
  });

  it("names who wishes and draws the square alone under the card of an ouvrage with a copy", async () => {
    // Given
    const wishesApi = tomAndTheReaderWish(asterixLeGaulois);

    // When
    const screen = await pageOf(asterixLeGaulois, { wishesApi });

    // Then
    expect(wishLine(screen)).toBe("Souhaité par Tom et moi");
    screen.getByRole("button", {
      name: "Retirer de mes souhaits",
      pressed: true,
    });
    expect(screen.queryByRole("button", { name: /^Ajouter à / })).toBeNull();
  });

  it("draws no button and names the others alone once the wish beside a copy is taken back", async () => {
    // Given
    const wishesApi = tomAndTheReaderWish(asterixLeGaulois);
    const screen = await pageOf(asterixLeGaulois, { wishesApi });

    // When
    await tapSquare(screen, "Retirer de mes souhaits");

    // Then
    expect(wishLine(screen)).toBe("Souhaité par Tom");
    expect(screen.queryByRole("button", { name: /mes souhaits$/ })).toBeNull();
  });

  it("accepts nothing on the square alone while the take-back is sent, a spinner in it", async () => {
    // Given
    const wrapper = mountEditionPageView(
      { outcome: "found", edition: asterixLeGaulois },
      asterixLeGaulois.id,
      { wishesApi: tomAndTheReaderWish(asterixLeGaulois).answersAfter(never) },
    );
    await flushPromises();
    const screen = within(wrapper.element as HTMLElement);

    // When
    await tapSquare(screen, "Retirer de mes souhaits");

    // Then
    const square = screen.getByRole("button", {
      name: "Retirer de mes souhaits",
    });
    expect([
      square.hasAttribute("disabled"),
      wrapper
        .findAllComponents(BusySpinner)
        .map((spinner) => square.contains(spinner.element)),
    ]).toEqual([true, [true]]);
  });

  it("says over the square alone that the take-back failed, the card as it was", async () => {
    // Given
    const wishesApi = tomAndTheReaderWish(asterixLeGaulois).doesNotAnswer();
    const screen = await pageOf(asterixLeGaulois, { wishesApi });

    // When
    await tapSquare(screen, "Retirer de mes souhaits");

    // Then
    expect(wishLine(screen)).toBe("Souhaité par Tom et moi");
    const square = screen.getByRole("button", {
      name: "Retirer de mes souhaits",
      pressed: true,
    });
    expect(
      screen.getByText(wishFailedSentence).compareDocumentPosition(square),
    ).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
  });

  it("forgets the failed take-back once a copy is removed", async () => {
    // Given
    const wishesApi = tomAndTheReaderWish(romanceDawnTwiceOnLea);
    const wrapper = mountEditionPageView(
      new FakeCatalogueApi(
        [],
        [
          { outcome: "found", edition: romanceDawnTwiceOnLea },
          { outcome: "found", edition: romanceDawnOnceOnLea },
        ],
        undefined,
        undefined,
        wishesApi.doesNotAnswer(),
      ),
      romanceDawn.id,
      { wishesApi, copiesApi: new FakeCopiesApi({ outcome: "removed" }) },
    );
    await flushPromises();
    const screen = within(wrapper.element as HTMLElement);
    await tapSquare(screen, "Retirer de mes souhaits");
    screen.getByText(wishFailedSentence);
    screen.getByRole("button", { name: "Retirer un exemplaire" }).click();
    await flushPromises();

    // When
    screen.getByRole("button", { name: "Retirer" }).click();
    await flushPromises();

    // Then
    screen.getByRole("button", { name: "Retirer de mes souhaits" });
    expect(screen.queryByText(wishFailedSentence)).toBeNull();
  });

  it("draws no square while the form shows", async () => {
    // Given
    const wishesApi = tomAndTheReaderWish(asterixWithNoCopy);
    const screen = await pageOf(asterixWithNoCopy, { wishesApi });

    // When
    await tapPencil(screen);

    // Then
    screen.getByRole("button", { name: "Enregistrer" });
    expect(screen.queryByRole("button", { name: /mes souhaits$/ })).toBeNull();
  });

  it("still names the reader who wished once the edition is saved", async () => {
    // Given
    const screen = await pageOf(asterixWithNoCopy, {
      wishesApi: tomWishes(asterixWithNoCopy),
      editionsApi: new FakeEditionsApi({
        outcome: "saved",
        edition: asterixWithNoCopy,
      }),
    });
    await tapSquare(screen, "Ajouter à mes souhaits");
    await tapPencil(screen);

    // When
    await tapSave(screen);

    // Then
    expect(wishLine(screen)).toBe("Souhaité par Tom et moi");
  });

  it("forgets the failed wish once the edition is saved", async () => {
    // Given
    const screen = await pageOf(asterixWithNoCopy, {
      wishesApi: tomWishes(asterixWithNoCopy).doesNotAnswer(),
      editionsApi: new FakeEditionsApi({
        outcome: "saved",
        edition: asterixWithNoCopy,
      }),
    });
    await tapSquare(screen, "Ajouter à mes souhaits");
    await tapPencil(screen);

    // When
    await tapSave(screen);

    // Then
    screen.getByRole("button", { name: "Ajouter à mes souhaits" });
    expect(screen.queryByText(wishFailedSentence)).toBeNull();
  });

  it("forgets the failed wish once the form is cancelled", async () => {
    // Given
    const screen = await pageOf(asterixWithNoCopy, {
      wishesApi: tomWishes(asterixWithNoCopy).doesNotAnswer(),
    });
    await tapSquare(screen, "Ajouter à mes souhaits");
    await tapPencil(screen);

    // When
    await tapCross(screen);

    // Then
    screen.getByRole("button", { name: "Ajouter à mes souhaits" });
    expect(screen.queryByText(wishFailedSentence)).toBeNull();
  });

  it("forgets the wish that failed behind the form once the edition is saved", async () => {
    // Given
    const wishing = later<void>();
    const screen = await pageOf(asterixWithNoCopy, {
      wishesApi: tomWishes(asterixWithNoCopy).answersAfter(wishing.answer),
      editionsApi: new FakeEditionsApi({
        outcome: "saved",
        edition: asterixWithNoCopy,
      }),
    });
    await tapSquare(screen, "Ajouter à mes souhaits");
    await tapPencil(screen);
    wishing.fails(new TypeError("Failed to fetch"));
    await flushPromises();

    // When
    await tapSave(screen);

    // Then
    screen.getByRole("button", { name: "Ajouter à mes souhaits" });
    expect(screen.queryByText(wishFailedSentence)).toBeNull();
  });

  it("shows the reading, the other readers' and the tags once the copy is added", async () => {
    // Given
    const screen = await pageOf(asterixWithNoCopy, {
      wishesApi: tomWishes(asterixWithNoCopy),
      bookshelfApi: new FakeBookshelfApi(asterixAdded),
    });

    // When
    await tapAdd(screen);

    // Then
    expect(pressedStates(screen)).toEqual(["En cours"]);
    expect(
      otherReadersLines(screen).map((line: HTMLElement) => normalised(line)),
    ).toEqual([expect.stringContaining("Tom")]);
    expect(tagLinks(screen)).toEqual(["bd"]);
  });

  it("accepts nothing on the add while the wish is sent, its name kept", async () => {
    // Given
    const screen = await pageOf(asterixWithNoCopy, {
      wishesApi: tomWishes(asterixWithNoCopy).answersAfter(never),
    });

    // When
    await tapSquare(screen, "Ajouter à mes souhaits");

    // Then
    const add = screen.getByRole("button", { name: addName });
    expect(add.hasAttribute("disabled")).toBe(true);
  });

  it("accepts nothing on the wish's square while the add runs, its glyph kept", async () => {
    // Given
    const wrapper = mountEditionPageView(
      { outcome: "found", edition: asterixWithNoCopy },
      asterixWithNoCopy.id,
      { bookshelfApi: new FakeBookshelfApi(neverAdded) },
    );
    await flushPromises();
    const screen = within(wrapper.element as HTMLElement);

    // When
    await tapAdd(screen);

    // Then
    screen.getByRole("button", { name: "Ajout en cours…" });
    const square = screen.getByRole("button", {
      name: "Ajouter à mes souhaits",
    });
    expect([
      square.hasAttribute("disabled"),
      square.contains(wrapper.findComponent(Gift).element),
    ]).toEqual([true, true]);
  });

  it("accepts nothing on the pencil while the add runs", async () => {
    // Given
    const screen = await pageOf(asterixWithNoCopy, {
      bookshelfApi: new FakeBookshelfApi(neverAdded),
    });

    // When
    await tapAdd(screen);

    // Then
    const pencil = screen.getByRole("button", { name: "Modifier" });
    expect(pencil.hasAttribute("disabled")).toBe(true);
  });

  it("says the add failed under the card as it was, the add offered again", async () => {
    // Given
    const screen = await pageOf(asterixWithNoCopy, {
      wishesApi: tomAndTheReaderWish(asterixWithNoCopy),
      bookshelfApi: new FakeBookshelfApi(new TypeError("Failed to fetch")),
    });

    // When
    await tapAdd(screen);

    // Then
    screen.getByText(addFailedSentence);
    const add = screen.getByRole("button", { name: addName });
    expect(add.hasAttribute("disabled")).toBe(false);
    screen.getByText("Dans aucune de vos bibliothèques");
    expect(wishLine(screen)).toBe("Souhaité par Tom et moi");
  });

  it("forgets the failed wish once the copy is asked", async () => {
    // Given
    const screen = await pageOf(asterixWithNoCopy, {
      wishesApi: tomWishes(asterixWithNoCopy).doesNotAnswer(),
      bookshelfApi: new FakeBookshelfApi(new TypeError("Failed to fetch")),
    });
    await tapSquare(screen, "Ajouter à mes souhaits");

    // When
    await tapAdd(screen);

    // Then
    screen.getByText(addFailedSentence);
    expect(screen.queryByText(wishFailedSentence)).toBeNull();
  });

  it("forgets the failed add once the wish is asked", async () => {
    // Given
    const screen = await pageOf(asterixWithNoCopy, {
      wishesApi: tomWishes(asterixWithNoCopy).doesNotAnswer(),
      bookshelfApi: new FakeBookshelfApi(new TypeError("Failed to fetch")),
    });
    await tapAdd(screen);

    // When
    await tapSquare(screen, "Ajouter à mes souhaits");

    // Then
    screen.getByText(wishFailedSentence);
    expect(screen.queryByText(addFailedSentence)).toBeNull();
  });

  it("forgets the failed add once the take-back is asked", async () => {
    // Given
    const screen = await pageOf(asterixWithNoCopy, {
      wishesApi: tomAndTheReaderWish(asterixWithNoCopy).doesNotAnswer(),
      bookshelfApi: new FakeBookshelfApi(new TypeError("Failed to fetch")),
    });
    await tapAdd(screen);

    // When
    await tapSquare(screen, "Retirer de mes souhaits");

    // Then
    screen.getByText(wishFailedSentence);
    expect(screen.queryByText(addFailedSentence)).toBeNull();
  });

  it("forgets the failed add once the form is cancelled", async () => {
    // Given
    const screen = await pageOf(asterixWithNoCopy, {
      bookshelfApi: new FakeBookshelfApi(new TypeError("Failed to fetch")),
    });
    await tapAdd(screen);
    await tapPencil(screen);

    // When
    await tapCross(screen);

    // Then
    screen.getByRole("button", { name: addName });
    expect(screen.queryByText(addFailedSentence)).toBeNull();
  });

  it("forgets the failed add on the page of another ouvrage", async () => {
    // Given
    const wrapper = await pageBeforeAnother(
      new FakeWishesApi(lea),
      new FakeBookshelfApi(new TypeError("Failed to fetch")),
    );
    const screen = within(wrapper.element as HTMLElement);
    await tapAdd(screen);

    // When
    await wrapper.setProps({ id: asterixEtSesAmisWithNoCopy.id });
    await flushPromises();

    // Then
    screen.getByRole("button", { name: addName });
    expect(screen.queryByText(addFailedSentence)).toBeNull();
  });

  it("shows nothing on the page of another ouvrage of a copy added after it came", async () => {
    // Given
    const adding = later<AddAnswer>();
    const wrapper = await pageBeforeAnother(
      new FakeWishesApi(lea),
      new FakeBookshelfApi(adding.answer),
    );
    const screen = within(wrapper.element as HTMLElement);
    await tapAdd(screen);
    await wrapper.setProps({ id: asterixEtSesAmisWithNoCopy.id });
    await flushPromises();

    // When
    adding.arrives(asterixAdded);
    await flushPromises();

    // Then
    screen.getByRole("heading", { name: asterixEtSesAmis.title });
    screen.getByText("Dans aucune de vos bibliothèques");
  });
});

class LibrisNotSavingTheReading extends FakeReadingsApi {
  override set(): Promise<SetReadingAnswer> {
    return new Promise(() => {});
  }
}

class LibrisNotSavingTheTags extends FakeTagsApi {
  override set(): Promise<SetTagsAnswer> {
    return new Promise(() => {});
  }
}

const starName = /^Note\u00a0: /;

const tagButtonName = /^(Ajouter un tag$|Retirer le tag )/;

function buttonsBesideTheReading(screen: ReturnType<typeof within>) {
  const states = screen.getByRole("group", { name: "État de lecture" });
  return screen
    .queryAllByRole("button")
    .filter(
      (button: HTMLElement) =>
        !states.contains(button) &&
        !starName.test(button.getAttribute("aria-label") ?? "") &&
        !tagButtonName.test(button.getAttribute("aria-label") ?? ""),
    );
}

function tagLinks(screen: ReturnType<typeof within>) {
  return within(screen.getByRole("list", { name: "Tags" }))
    .getAllByRole("link")
    .map((link: HTMLElement) => link.textContent.trim());
}

async function tapState(screen: ReturnType<typeof within>, state: string) {
  await fireEvent.click(
    readingStates(screen).getByRole("button", { name: state }),
  );
  await flushPromises();
}

function readingStates(screen: ReturnType<typeof within>) {
  return within(screen.getByRole("group", { name: "État de lecture" }));
}

function pressedStates(screen: ReturnType<typeof within>) {
  return readingStates(screen)
    .queryAllByRole("button", { pressed: true })
    .map((chip) => chip.textContent?.trim());
}

async function tapStar(screen: ReturnType<typeof within>, star: string) {
  await fireEvent.click(screen.getByRole("button", { name: star }));
  await flushPromises();
}

function otherReadersLines(screen: ReturnType<typeof within>) {
  const lines = screen.queryByRole("list", { name: "Lectures de la maison" });
  return lines === null ? [] : within(lines).getAllByRole("listitem");
}

function pressedStars(screen: ReturnType<typeof within>) {
  return screen
    .queryAllByRole("button", { name: starName, pressed: true })
    .map((star: HTMLElement) => star.getAttribute("aria-label"));
}

function stars(screen: ReturnType<typeof within>) {
  return screen.getAllByRole("button", { name: starName });
}

function seen(wrapper: ReturnType<typeof mountEditionPageView>) {
  return {
    card: wrapper.findAllComponents(HeldEditionCardSkeleton).length,
    title: wrapper.findAllComponents(PageTitleSkeleton).length,
  };
}

async function routerOn(...paths: string[]) {
  const router = createLibrisRouter();
  for (const path of paths) await router.push(path);
  await router.isReady();
  return router;
}

async function pageOf(
  edition: Edition,
  ports: {
    seriesApi?: SeriesApi;
    authorsApi?: AuthorsApi;
    editionsApi?: EditionsApi;
    readingsApi?: FakeReadingsApi;
    tagsApi?: FakeTagsApi;
    wishesApi?: FakeWishesApi;
    bookshelfApi?: FakeBookshelfApi;
  } = {},
) {
  const wrapper = mountEditionPageView(
    { outcome: "found", edition },
    edition.id,
    ports,
  );
  await flushPromises();
  return within(wrapper.element as HTMLElement);
}

async function tapPencil(screen: ReturnType<typeof within>) {
  screen.getByRole("button", { name: "Modifier" }).click();
  await flushPromises();
}

async function tapCross(screen: ReturnType<typeof within>) {
  screen.getByRole("button", { name: "Annuler les modifications" }).click();
  await flushPromises();
}

async function tapSave(screen: ReturnType<typeof within>) {
  screen.getByRole("button", { name: "Enregistrer" }).click();
  await flushPromises();
}

async function typeTitle(screen: ReturnType<typeof within>, title: string) {
  await fireEvent.input(screen.getByRole("textbox", { name: "Titre" }), {
    target: { value: title },
  });
}

function refused() {
  return new FakeEditionsApi({
    outcome: "problem",
    type: "/problems/validation",
  });
}

async function askingToRemove(
  router: Router,
  catalogue: FindGiven | CatalogueApi = {
    outcome: "found",
    edition: romanceDawnOnceOnLea,
  },
  copiesApi: CopiesApi = new FakeCopiesApi({ outcome: "removed" }),
) {
  const wrapper = mountEditionPageView(catalogue, romanceDawn.id, {
    copiesApi,
    router,
  });
  await flushPromises();
  const screen = within(wrapper.element as HTMLElement);
  screen.getByRole("button", { name: "Retirer un exemplaire" }).click();
  await flushPromises();
  return screen;
}

function tomAndTheReaderWish(edition: Edition) {
  return tomWishes(edition).readerHasWished(edition, new Date(2026, 11, 30));
}

function tomWishes(edition: Edition) {
  return new FakeWishesApi(lea).anotherReaderHasWished(edition, [
    { reader: tom, wishedAt: new Date(2026, 11, 28) },
  ]);
}

function wishLine(screen: ReturnType<typeof within>) {
  return (
    screen.queryByText(/^(Souhaité par |Dans mes souhaits$)/)?.textContent ??
    null
  );
}

async function tapSquare(screen: ReturnType<typeof within>, name: string) {
  await fireEvent.click(screen.getByRole("button", { name }));
  await flushPromises();
}

async function pageBeforeAnother(
  wishesApi: FakeWishesApi,
  bookshelfApi?: FakeBookshelfApi,
) {
  const wrapper = mountEditionPageView(
    new FakeCatalogueApi(
      [],
      [
        { outcome: "found", edition: asterixWithNoCopy },
        { outcome: "found", edition: asterixEtSesAmisWithNoCopy },
      ],
      undefined,
      undefined,
      wishesApi,
    ),
    asterixWithNoCopy.id,
    { wishesApi, bookshelfApi },
  );
  await flushPromises();
  return wrapper;
}

async function tapAdd(screen: ReturnType<typeof within>) {
  await fireEvent.click(screen.getByRole("button", { name: addName }));
  await flushPromises();
}

const tom: Reader = {
  id: "0199c0de-1000-7000-8000-000000000007",
  displayName: "Tom",
};

const romanceDawnOnlyViewed: Edition = {
  ...romanceDawn,
  copies: romanceDawn.copies.map((copy) => ({
    ...copy,
    bookshelf: { ...copy.bookshelf, role: "VIEWER" },
  })),
};

const romanceDawnTwiceOnLea: Edition = {
  ...romanceDawn,
  copies: romanceDawn.copies.filter(
    (copy) => copy.bookshelf.id === bibliothequeDeLea.id,
  ),
};

const romanceDawnOnceOnLea: Edition = {
  ...romanceDawn,
  copies: romanceDawnTwiceOnLea.copies.slice(1),
};

const romanceDawnPage = `/catalogue/editions/${romanceDawn.id}`;

const romanceDawnViewedOnSalon: Edition = {
  ...romanceDawn,
  copies: romanceDawn.copies
    .filter((copy) => copy.bookshelf.id === salon.id)
    .map((copy) => ({ ...copy, bookshelf: { ...salon, role: "VIEWER" } })),
};

const romanceDawnOnLeaAndViewedOnSalon: Edition = {
  ...romanceDawn,
  copies: [...romanceDawnOnceOnLea.copies, ...romanceDawnViewedOnSalon.copies],
};

const asterixWithIsbn: Edition = {
  ...asterixLeGaulois,
  isbn13: "9782012101333",
};

const asterixWithIsbnOnlyViewed: Edition = {
  ...asterixWithIsbn,
  copies: asterixWithIsbn.copies.map((copy) => ({
    ...copy,
    bookshelf: { ...copy.bookshelf, role: "VIEWER" },
  })),
};

const romanceDawnWithIsbn: Edition = {
  ...romanceDawn,
  isbn13: "9782723488525",
};

const noSuchEdition: FindEditionAnswer = {
  outcome: "problem",
  type: "/problems/not-found",
};

const asterixWithNoCopy: Edition = { ...asterixLeGaulois, copies: [] };

const never = new Promise<void>(() => {});

const wishFailedSentence =
  "Erreur lors de l'enregistrement, veuillez réessayer plus tard.";

const asterixEtSesAmisWithNoCopy: Edition = {
  ...asterixEtSesAmis,
  copies: [],
};

const asterixAdded: AddAnswer = {
  outcome: "added",
  copy: {
    id: "0199c0de-3000-7000-8000-0000000000c1",
    bookshelf: { ...bibliothequeDeLea, role: "OWNER" },
  },
  editionId: asterixWithNoCopy.id,
  readings: {
    mine: { state: "READING", rating: null },
    others: [{ reader: tom, state: "FINISHED", rating: null }],
  },
  tags: [{ name: "bd", mine: true }],
  wishes: { mine: null, others: [] },
};

const addName = "Ajouter à Bibliothèque de Léa";

const neverAdded = new Promise<AddAnswer>(() => {});

const addFailedSentence =
  "Erreur lors de l'ajout, veuillez réessayer plus tard.";
