import { fireEvent, within } from "@testing-library/dom";
import { flushPromises, mount } from "@vue/test-utils";
import { describe, expect, it, vi } from "vitest";
import {
  bookshelvesApiKey,
  type ChooseDefaultAnswer,
  type CreateAnswer,
} from "../../../application/BookshelvesApi";
import { catalogueApiKey } from "../../../application/CatalogueApi";
import { meApiKey } from "../../../application/MeApi";
import { readingsApiKey } from "../../../application/ReadingsApi";
import { revisionKey } from "../../../application/Revision";
import type { Book } from "../../../domain/Book";
import type { Bookshelf } from "../../../domain/Bookshelf";
import type { Membership } from "../../../domain/Membership";
import type { Reader } from "../../../domain/Reader";
import {
  asterixEtSesAmis,
  asterixLeGaulois,
  lePetitPrince,
  romanceDawn,
  salon,
} from "../../../fixture/Books";
import { FakeBookshelvesApi } from "../../../fixture/FakeBookshelvesApi";
import { FakeCatalogueApi } from "../../../fixture/FakeCatalogueApi";
import { FakeMeApi } from "../../../fixture/FakeMeApi";
import { FakeReadingsApi } from "../../../fixture/FakeReadingsApi";
import { chloe } from "../../../fixture/Readers";
import { normalised } from "../../../fixture/normalised";
import BookshelfRowSkeleton from "../../components/BookshelfRowSkeleton.vue";
import { createLibrisI18n } from "../../i18n";
import { createLibrisRouter } from "../../router";
import HomeView from "./HomeView.vue";

const etagere: Bookshelf = {
  id: "2d3a4f5e-6b7c-4d8e-8f9a-1b2c3d4e5f60",
  name: "Étagère",
};

const atelier: Bookshelf = {
  id: "7e8f9a0b-1c2d-4e3f-8a5b-6c7d8e9f0a1b",
  name: "Atelier",
};

class LibrisNotAnswering extends FakeBookshelvesApi {
  override create(): Promise<CreateAnswer> {
    return new Promise(() => {});
  }

  override chooseDefault(): Promise<ChooseDefaultAnswer> {
    return new Promise(() => {});
  }
}

const mountHomeView = (
  reader: Reader,
  memberships: Membership[] | Error = [],
  create?: CreateAnswer | Error,
  bookshelvesApi = new FakeBookshelvesApi({ memberships, create }),
  readingsApi = new FakeReadingsApi(),
  catalogueApi = new FakeCatalogueApi([]),
) =>
  mount(HomeView, {
    global: {
      plugins: [createLibrisI18n(), createLibrisRouter()],
      provide: {
        [meApiKey]: new FakeMeApi(reader),
        [bookshelvesApiKey]: bookshelvesApi,
        [readingsApiKey]: readingsApi,
        [catalogueApiKey]: catalogueApi,
        [revisionKey]: "sha-abc1234",
      },
    },
  });

describe("HomeView", () => {
  it("renders the French title from the messages", () => {
    // When
    const wrapper = mountHomeView(chloe);

    // Then
    expect(wrapper.text()).toContain("Libris");
  });

  it("greets the reader the API answers by display name", async () => {
    // Given
    const wrapper = mountHomeView(chloe);

    // When
    await flushPromises();

    // Then
    expect(wrapper.text()).toContain("Bonjour Chloé");
  });

  it("has no link to add an ouvrage", async () => {
    // Given
    const wrapper = mountHomeView(chloe);

    // When
    await flushPromises();

    // Then
    const screen = within(wrapper.element as HTMLElement);
    expect(
      screen.queryByRole("link", { name: "Ajouter un ouvrage" }),
    ).toBeNull();
  });

  it("shows the revision at the foot of the page", async () => {
    // Given
    const wrapper = mountHomeView(chloe);

    // When
    await flushPromises();

    // Then
    const screen = within(wrapper.element as HTMLElement);
    const revision = screen.getByText("sha-abc1234");
    const greeting = screen.getByText("Bonjour Chloé");
    expect(greeting.compareDocumentPosition(revision)).toBe(
      Node.DOCUMENT_POSITION_FOLLOWING,
    );
  });

  it("lists the reader's bookshelves under Mes bibliothèques, the default first", async () => {
    // Given
    const wrapper = mountHomeView(chloe, [
      { bookshelf: salon, role: "VIEWER" },
      { bookshelf: etagere, role: "OWNER" },
      { bookshelf: chloe.defaultBookshelf, role: "OWNER" },
    ]);

    // When
    await flushPromises();

    // Then
    const screen = within(wrapper.element as HTMLElement);
    expect(rows(screen)).toEqual([
      "Bibliothèque de Chloé propriétaire · par défaut",
      "Étagère propriétaire",
      "Salon invité",
    ]);
  });

  it("draws skeleton rows under the label while the bookshelves come", async () => {
    // Given
    const wrapper = mountHomeView(chloe, [
      { bookshelf: salon, role: "VIEWER" },
    ]);
    const before = seen(wrapper);

    // When
    await flushPromises();

    // Then
    expect([before, seen(wrapper)]).toEqual([
      { label: true, list: false, skeletonRows: 3 },
      { label: true, list: true, skeletonRows: 0 },
    ]);
  });

  it("says the bookshelves cannot load when Libris does not answer", async () => {
    // Given
    const wrapper = mountHomeView(chloe, new TypeError("Failed to fetch"));

    // When
    await flushPromises();

    // Then
    const screen = within(wrapper.element as HTMLElement);
    expect(
      screen.getByText(
        "Erreur lors du chargement, veuillez réessayer plus tard.",
      ),
    ).toBeDefined();
    expect(
      screen.queryByRole("list", { name: "Mes bibliothèques" }),
    ).toBeNull();
    expect(wrapper.findAllComponents(BookshelfRowSkeleton)).toHaveLength(0);
  });

  it("offers Nouvelle bibliothèque once the rows are there", async () => {
    // Given
    const wrapper = mountHomeView(chloe, [
      { bookshelf: salon, role: "VIEWER" },
    ]);
    const before = offersNew(wrapper);

    // When
    await flushPromises();

    // Then
    expect([before, offersNew(wrapper)]).toEqual([false, true]);
  });

  it("opens the form as the list's last row, the plus gone", async () => {
    // Given
    const wrapper = mountHomeView(chloe, [
      { bookshelf: salon, role: "VIEWER" },
    ]);
    await flushPromises();
    const screen = within(wrapper.element as HTMLElement);

    // When
    await fireEvent.click(
      screen.getByRole("button", { name: "Nouvelle bibliothèque" }),
    );

    // Then
    const last = listItems(screen).at(-1)!;
    expect(
      within(last).queryByRole("textbox", { name: "Nom de la bibliothèque" }),
    ).not.toBeNull();
    expect(offersNew(wrapper)).toBe(false);
  });

  it("lists the bookshelf created in order, the form gone, the plus back", async () => {
    // Given
    const wrapper = mountHomeView(
      chloe,
      [
        { bookshelf: salon, role: "VIEWER" },
        { bookshelf: chloe.defaultBookshelf, role: "OWNER" },
      ],
      { outcome: "created", bookshelf: atelier },
    );
    await flushPromises();
    const screen = within(wrapper.element as HTMLElement);
    await nameNewBookshelf(screen, "Atelier");

    // When
    await fireEvent.click(screen.getByRole("button", { name: "Créer" }));
    await flushPromises();

    // Then
    expect(rows(screen)).toEqual([
      "Bibliothèque de Chloé propriétaire · par défaut",
      "Atelier propriétaire",
      "Salon invité",
    ]);
    expect(offersNew(wrapper)).toBe(true);
  });

  it("is busy while the bookshelf is created", async () => {
    // Given
    const memberships: Membership[] = [{ bookshelf: salon, role: "VIEWER" }];
    const wrapper = mountHomeView(
      chloe,
      memberships,
      undefined,
      new LibrisNotAnswering({ memberships }),
    );
    await flushPromises();
    const screen = within(wrapper.element as HTMLElement);
    await nameNewBookshelf(screen, "Atelier");

    // When
    await fireEvent.click(screen.getByRole("button", { name: "Créer" }));
    await flushPromises();

    // Then
    expect(
      screen.queryByRole("button", { name: "Création en cours…" }),
    ).not.toBeNull();
  });

  it("says the name is taken in the form's row, the field keeping it", async () => {
    // Given
    const wrapper = mountHomeView(
      chloe,
      [
        { bookshelf: salon, role: "VIEWER" },
        { bookshelf: chloe.defaultBookshelf, role: "OWNER" },
      ],
      { outcome: "problem", type: "/problems/conflict" },
    );
    await flushPromises();
    const screen = within(wrapper.element as HTMLElement);
    await nameNewBookshelf(screen, "salon");

    // When
    await fireEvent.click(screen.getByRole("button", { name: "Créer" }));
    await flushPromises();

    // Then
    expect(rows(screen)).toEqual([
      "Bibliothèque de Chloé propriétaire · par défaut",
      "Salon invité",
      "Vous avez déjà une bibliothèque de ce nom.",
    ]);
    expect(
      screen.getByRole<HTMLInputElement>("textbox", {
        name: "Nom de la bibliothèque",
      }).value,
    ).toBe("salon");
    expect(offersNew(wrapper)).toBe(false);
  });

  it("says to try again later in the form's row when Libris does not answer", async () => {
    // Given
    const wrapper = mountHomeView(
      chloe,
      [
        { bookshelf: salon, role: "VIEWER" },
        { bookshelf: chloe.defaultBookshelf, role: "OWNER" },
      ],
      new TypeError("Failed to fetch"),
    );
    await flushPromises();
    const screen = within(wrapper.element as HTMLElement);
    await nameNewBookshelf(screen, "salon");

    // When
    await fireEvent.click(screen.getByRole("button", { name: "Créer" }));
    await flushPromises();

    // Then
    expect(rows(screen)).toEqual([
      "Bibliothèque de Chloé propriétaire · par défaut",
      "Salon invité",
      "Erreur lors de la création, veuillez réessayer plus tard.",
    ]);
    expect(
      screen.getByRole<HTMLInputElement>("textbox", {
        name: "Nom de la bibliothèque",
      }).value,
    ).toBe("salon");
    expect(offersNew(wrapper)).toBe(false);
  });

  it("makes the tapped bookshelf the default, first and marked", async () => {
    // Given
    const memberships: Membership[] = [
      { bookshelf: salon, role: "VIEWER" },
      { bookshelf: atelier, role: "OWNER" },
      { bookshelf: chloe.defaultBookshelf, role: "OWNER" },
    ];
    const wrapper = mountHomeView(
      chloe,
      memberships,
      undefined,
      new FakeBookshelvesApi({ memberships, defaultChosen: () => {} }),
    );
    await flushPromises();
    const screen = within(wrapper.element as HTMLElement);

    // When
    await fireEvent.click(starOf(screen, "Atelier"));
    await flushPromises();

    // Then
    expect(rows(screen)).toEqual([
      "Atelier propriétaire · par défaut",
      "Bibliothèque de Chloé propriétaire",
      "Salon invité",
    ]);
  });

  it("is busy in the tapped row while the default is changed", async () => {
    // Given
    const memberships: Membership[] = [
      { bookshelf: chloe.defaultBookshelf, role: "OWNER" },
      { bookshelf: atelier, role: "OWNER" },
      { bookshelf: etagere, role: "OWNER" },
    ];
    const wrapper = mountHomeView(
      chloe,
      memberships,
      undefined,
      new LibrisNotAnswering({ memberships }),
    );
    await flushPromises();
    const screen = within(wrapper.element as HTMLElement);

    // When
    await fireEvent.click(starOf(screen, "Atelier"));
    await flushPromises();

    // Then
    expect(
      rowOf(screen, "Atelier").queryByRole("button", {
        name: "Changement en cours…",
      }),
    ).not.toBeNull();
  });

  it("lets no other star be tapped while the default is changed", async () => {
    // Given
    const memberships: Membership[] = [
      { bookshelf: chloe.defaultBookshelf, role: "OWNER" },
      { bookshelf: atelier, role: "OWNER" },
      { bookshelf: etagere, role: "OWNER" },
    ];
    const wrapper = mountHomeView(
      chloe,
      memberships,
      undefined,
      new LibrisNotAnswering({ memberships }),
    );
    await flushPromises();
    const screen = within(wrapper.element as HTMLElement);

    // When
    await fireEvent.click(starOf(screen, "Atelier"));
    await flushPromises();

    // Then
    expect(starOf(screen, "Étagère").disabled).toBe(true);
  });

  it("says Libris did not answer in the tapped row, the stars as they were", async () => {
    // Given
    const memberships: Membership[] = [
      { bookshelf: chloe.defaultBookshelf, role: "OWNER" },
      { bookshelf: atelier, role: "OWNER" },
    ];
    const wrapper = mountHomeView(
      chloe,
      memberships,
      undefined,
      new FakeBookshelvesApi({
        memberships,
        defaultChosen: new TypeError("Failed to fetch"),
      }),
    );
    await flushPromises();
    const screen = within(wrapper.element as HTMLElement);

    // When
    await fireEvent.click(starOf(screen, "Atelier"));
    await flushPromises();

    // Then
    expect(rows(screen)).toEqual([
      "Bibliothèque de Chloé propriétaire · par défaut",
      "Atelier propriétaire Erreur lors du changement, veuillez réessayer plus tard.",
    ]);
    expect(starOf(screen, "Atelier").disabled).toBe(false);
  });

  it("shows En cours then À lire above Mes bibliothèques, in the order Libris answers", async () => {
    // Given
    const readings = new FakeReadingsApi(ouvrages)
      .readerHasSet({ state: "READING", rating: null }, asterixLeGaulois)
      .readerHasSet({ state: "READING", rating: null }, romanceDawn)
      .readerHasSet({ state: "TO_READ", rating: null }, asterixEtSesAmis);
    const wrapper = mountHomeView(chloe, [], undefined, undefined, readings);

    // When
    await flushPromises();

    // Then
    const screen = within(wrapper.element as HTMLElement);
    expect(wordsIn(screen, "En cours")).toEqual([
      "One piece 1",
      "Astérix le Gaulois",
    ]);
    expect(wordsIn(screen, "À lire")).toEqual(["Astérix et ses amis"]);
    expect(
      screen
        .getAllByRole("heading", { level: 2 })
        .map((heading) => heading.textContent?.trim()),
    ).toEqual(["En cours", "À lire", "Mes bibliothèques"]);
  });

  it("draws no block for a state with no ouvrage", async () => {
    // Given
    const readings = new FakeReadingsApi(ouvrages).readerHasSet(
      { state: "TO_READ", rating: null },
      asterixEtSesAmis,
    );
    const wrapper = mountHomeView(chloe, [], undefined, undefined, readings);

    // When
    await flushPromises();

    // Then
    const screen = within(wrapper.element as HTMLElement);
    expect(screen.queryByRole("list", { name: "En cours" })).toBeNull();
    expect(screen.queryByText("En cours")).toBeNull();
    expect(titlesIn(screen, "À lire")).toEqual(["Astérix et ses amis"]);
  });

  it("shows every ouvrage À lire, with nothing after the last", async () => {
    // Given
    const readings = new FakeReadingsApi(ouvrages)
      .readerHasSet({ state: "TO_READ", rating: null }, asterixLeGaulois)
      .readerHasSet({ state: "TO_READ", rating: null }, asterixEtSesAmis)
      .readerHasSet({ state: "TO_READ", rating: null }, lePetitPrince)
      .readerHasSet({ state: "TO_READ", rating: null }, romanceDawn);
    const wrapper = mountHomeView(chloe, [], undefined, undefined, readings);

    // When
    await flushPromises();

    // Then
    const screen = within(wrapper.element as HTMLElement);
    expect(titlesIn(screen, "À lire")).toEqual([
      "Romance dawn",
      "Le Petit Prince",
      "Astérix et ses amis",
      "Astérix le Gaulois",
    ]);
    expect(offersSeeAll(screen)).toBe(false);
  });

  it("shows every ouvrage En cours, with no Voir tout", async () => {
    // Given
    const readings = new FakeReadingsApi(ouvrages)
      .readerHasSet({ state: "READING", rating: null }, asterixLeGaulois)
      .readerHasSet({ state: "READING", rating: null }, asterixEtSesAmis)
      .readerHasSet({ state: "READING", rating: null }, lePetitPrince)
      .readerHasSet({ state: "READING", rating: null }, romanceDawn);
    const wrapper = mountHomeView(chloe, [], undefined, undefined, readings);

    // When
    await flushPromises();

    // Then
    const screen = within(wrapper.element as HTMLElement);
    expect(titlesIn(screen, "En cours")).toEqual([
      "Romance dawn",
      "Le Petit Prince",
      "Astérix et ses amis",
      "Astérix le Gaulois",
    ]);
    expect(offersSeeAll(screen)).toBe(false);
  });

  it("says the readings cannot load above Mes bibliothèques when Libris does not answer", async () => {
    // Given
    const readings = new FakeReadingsApi(ouvrages)
      .readerHasSet({ state: "READING", rating: null }, romanceDawn)
      .doesNotAnswer();
    const wrapper = mountHomeView(
      chloe,
      [{ bookshelf: salon, role: "VIEWER" }],
      undefined,
      undefined,
      readings,
    );

    // When
    await flushPromises();

    // Then
    const screen = within(wrapper.element as HTMLElement);
    const message = screen.getByText(
      "Erreur lors du chargement, veuillez réessayer plus tard.",
    );
    expect(screen.queryByRole("list", { name: "En cours" })).toBeNull();
    expect(screen.queryByRole("list", { name: "À lire" })).toBeNull();
    expect(
      screen.getByRole("list", { name: "Mes bibliothèques" }),
    ).toBeDefined();
    expect(
      message.compareDocumentPosition(screen.getByText("Mes bibliothèques")) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });

  it("shows Derniers ajouts under the reading lists and above Mes bibliothèques, in the order Libris answers", async () => {
    // Given
    const readings = new FakeReadingsApi(ouvrages).readerHasSet(
      { state: "READING", rating: null },
      romanceDawn,
    );
    const catalogue = new FakeCatalogueApi([]).latestAre([
      lePetitPrince,
      asterixLeGaulois,
    ]);
    const wrapper = mountHomeView(
      chloe,
      [],
      undefined,
      undefined,
      readings,
      catalogue,
    );

    // When
    await flushPromises();

    // Then
    const screen = within(wrapper.element as HTMLElement);
    expect(
      screen
        .getAllByRole("heading", { level: 2 })
        .map((heading) => heading.textContent?.trim()),
    ).toEqual(["En cours", "Derniers ajouts", "Mes bibliothèques"]);
    expect(wordsIn(screen, "Derniers ajouts")).toEqual([
      "Le Petit Prince",
      "Astérix le Gaulois",
    ]);
  });

  it("draws nothing in the strip's place while the latest ouvrages come", async () => {
    // Given
    const wrapper = mountHomeView(
      chloe,
      [{ bookshelf: salon, role: "VIEWER" }],
      undefined,
      undefined,
      undefined,
      new LatestNotAnswering([]),
    );

    // When
    await flushPromises();

    // Then
    const screen = within(wrapper.element as HTMLElement);
    expect(screen.queryByText("Derniers ajouts")).toBeNull();
    expect(
      screen.getByRole("list", { name: "Mes bibliothèques" }),
    ).toBeDefined();
  });

  it("asks Libris for the latest ouvrages once as it opens", async () => {
    // Given
    const catalogue = new FakeCatalogueApi([]).latestAre([lePetitPrince]);
    const latest = vi.spyOn(catalogue, "latest");

    // When
    mountHomeView(chloe, [], undefined, undefined, undefined, catalogue);
    await flushPromises();

    // Then
    expect(latest).toHaveBeenCalledTimes(1);
  });

  it("says the latest ouvrages cannot load under the reading lists and above Mes bibliothèques when Libris does not answer", async () => {
    // Given
    const readings = new FakeReadingsApi(ouvrages).readerHasSet(
      { state: "READING", rating: null },
      romanceDawn,
    );
    const catalogue = new FakeCatalogueApi([]).latestDoNotAnswer();
    const wrapper = mountHomeView(
      chloe,
      [{ bookshelf: salon, role: "VIEWER" }],
      undefined,
      undefined,
      readings,
      catalogue,
    );

    // When
    await flushPromises();

    // Then
    const screen = within(wrapper.element as HTMLElement);
    const messages = screen.getAllByText(
      "Erreur lors du chargement, veuillez réessayer plus tard.",
    );
    expect(messages).toHaveLength(1);
    expect(
      precedes(screen.getByRole("list", { name: "En cours" }), messages[0]!),
    ).toBe(true);
    expect(precedes(messages[0]!, screen.getByText("Mes bibliothèques"))).toBe(
      true,
    );
    expect(screen.queryByRole("list", { name: "Derniers ajouts" })).toBeNull();
    expect(screen.queryByText("Derniers ajouts")).toBeNull();
  });

  it("says it once, in the readings' place, when Libris answers neither", async () => {
    // Given
    const readings = new FakeReadingsApi(ouvrages)
      .readerHasSet({ state: "READING", rating: null }, romanceDawn)
      .doesNotAnswer();
    const catalogue = new FakeCatalogueApi([]).latestDoNotAnswer();
    const wrapper = mountHomeView(
      chloe,
      [{ bookshelf: salon, role: "VIEWER" }],
      undefined,
      undefined,
      readings,
      catalogue,
    );

    // When
    await flushPromises();

    // Then
    const screen = within(wrapper.element as HTMLElement);
    const messages = screen.getAllByText(
      "Erreur lors du chargement, veuillez réessayer plus tard.",
    );
    expect(messages).toHaveLength(1);
    expect(precedes(messages[0]!, screen.getByText("Mes bibliothèques"))).toBe(
      true,
    );
    expect(screen.queryByRole("list", { name: "En cours" })).toBeNull();
    expect(screen.queryByRole("list", { name: "À lire" })).toBeNull();
    expect(screen.queryByRole("list", { name: "Derniers ajouts" })).toBeNull();
  });

  it("shows Derniers ajouts under the readings' message when only the readings fail", async () => {
    // Given
    const readings = new FakeReadingsApi(ouvrages)
      .readerHasSet({ state: "READING", rating: null }, romanceDawn)
      .doesNotAnswer();
    const catalogue = new FakeCatalogueApi([]).latestAre([lePetitPrince]);
    const wrapper = mountHomeView(
      chloe,
      [{ bookshelf: salon, role: "VIEWER" }],
      undefined,
      undefined,
      readings,
      catalogue,
    );

    // When
    await flushPromises();

    // Then
    const screen = within(wrapper.element as HTMLElement);
    const message = screen.getByText(
      "Erreur lors du chargement, veuillez réessayer plus tard.",
    );
    const latest = screen.getByRole("list", { name: "Derniers ajouts" });
    expect(wordsIn(screen, "Derniers ajouts")).toEqual(["Le Petit Prince"]);
    expect(precedes(message, latest)).toBe(true);
    expect(precedes(latest, screen.getByText("Mes bibliothèques"))).toBe(true);
  });

  function seen(wrapper: ReturnType<typeof mountHomeView>) {
    const screen = within(wrapper.element as HTMLElement);
    return {
      label: wrapper.text().includes("Mes bibliothèques"),
      list: screen.queryByRole("list", { name: "Mes bibliothèques" }) !== null,
      skeletonRows: wrapper.findAllComponents(BookshelfRowSkeleton).length,
    };
  }

  function offersNew(wrapper: ReturnType<typeof mountHomeView>) {
    return (
      within(wrapper.element as HTMLElement).queryByRole("button", {
        name: "Nouvelle bibliothèque",
      }) !== null
    );
  }

  function rows(screen: ReturnType<typeof within>) {
    return listItems(screen).map(normalised);
  }

  function rowOf(screen: ReturnType<typeof within>, name: string) {
    return within(
      listItems(screen).find(
        (item) => within(item).queryByText(name) !== null,
      )!,
    );
  }

  function listItems(screen: ReturnType<typeof within>) {
    return within(
      screen.getByRole("list", { name: "Mes bibliothèques" }),
    ).getAllByRole("listitem");
  }

  function starOf(screen: ReturnType<typeof within>, name: string) {
    return rowOf(screen, name).getByRole<HTMLButtonElement>("button", {
      name: "Choisir comme bibliothèque par défaut",
    });
  }

  async function nameNewBookshelf(
    screen: ReturnType<typeof within>,
    name: string,
  ) {
    await fireEvent.click(
      screen.getByRole("button", { name: "Nouvelle bibliothèque" }),
    );
    await fireEvent.input(
      screen.getByRole("textbox", { name: "Nom de la bibliothèque" }),
      { target: { value: name } },
    );
  }

  function wordsIn(screen: ReturnType<typeof within>, label: string) {
    return within(screen.getByRole("list", { name: label }))
      .getAllByRole("link")
      .map(normalised);
  }

  function titlesIn(screen: ReturnType<typeof within>, label: string) {
    return within(screen.getByRole("list", { name: label }))
      .getAllByRole("link")
      .map(
        (item) =>
          ouvrages.find(
            ({ id }) =>
              item.getAttribute("href") === `/catalogue/ouvrages/${id}`,
          )?.title,
      );
  }

  function offersSeeAll(screen: ReturnType<typeof within>) {
    return screen.queryByRole("button", { name: "Voir tout" }) !== null;
  }

  function precedes(first: HTMLElement, second: HTMLElement) {
    return (
      (first.compareDocumentPosition(second) &
        Node.DOCUMENT_POSITION_FOLLOWING) !==
      0
    );
  }
});

const ouvrages = [
  asterixLeGaulois,
  asterixEtSesAmis,
  lePetitPrince,
  romanceDawn,
];

class LatestNotAnswering extends FakeCatalogueApi {
  override latest(): Promise<Book[]> {
    return new Promise(() => {});
  }
}
