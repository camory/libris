import { Gift } from "@lucide/vue";
import { fireEvent, waitFor, within } from "@testing-library/dom";
import { flushPromises, mount, type VueWrapper } from "@vue/test-utils";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { Router } from "vue-router";
import { meApiKey } from "../../../application/MeApi";
import { wishesApiKey } from "../../../application/WishesApi";
import type { Reader } from "../../../domain/Reader";
import {
  asterixLeGaulois,
  lePetitPrince,
  romanceDawn,
} from "../../../fixture/Editions";
import { FakeMeApi } from "../../../fixture/FakeMeApi";
import { FakeWishesApi } from "../../../fixture/FakeWishesApi";
import { later } from "../../../fixture/later";
import { chloe, lea } from "../../../fixture/Readers";
import CatalogueRowSkeleton from "../../components/CatalogueRowSkeleton.vue";
import { createLibrisI18n } from "../../i18n";
import { createLibrisRouter } from "../../router";
import WishesView from "./WishesView.vue";

describe("WishesView", () => {
  afterEach(() => {
    window.history.replaceState(null, "", "/");
    vi.useRealTimers();
  });

  it("shows its title over three skeleton rows while the wishes are coming", async () => {
    // Given
    const wishes = new FakeWishesApi(lea).answersAfter(later<void>().answer);

    // When
    const wrapper = await open(wishes);

    // Then
    const screen = within(wrapper.element);
    screen.getByRole("heading", { level: 1, name: "Souhaits" });
    expect(readersLine(wrapper).textContent).toBe("Tous les lecteurs");
    expect(wrapper.findAllComponents(CatalogueRowSkeleton)).toHaveLength(3);
    expect(wrapper.text()).not.toContain("apparaîtront ici");
  });

  it("asks the wishes on each arrival", async () => {
    // Given
    const wishes = new FakeWishesApi(lea);
    (await open(wishes)).unmount();

    // When
    await open(wishes);

    // Then
    expect(wishes.listed).toBe(2);
  });

  it("shows the wishes of the reader chosen alone, their latest first", async () => {
    // When
    const wrapper = await open(theWishesOfLeaAndChloe(), chloe.id);

    // Then
    expect(readersLine(wrapper).textContent).toBe("Chloé");
    const rows = rowsOf(wrapper);
    expect(rows).toHaveLength(2);
    expect(rows[0]).toContain("Le Petit Prince");
    expect(rows[0]).toContain("Chloé · hier");
    expect(rows[1]).toContain("Romance dawn");
    expect(rows[1]).toContain("Chloé et moi · il y a 3 jours");
  });

  it("reads Moi for the reader's own id", async () => {
    // When
    const wrapper = await open(theWishesOfLeaAndChloe(), lea.id);

    // Then
    expect(readersLine(wrapper).textContent).toBe("Moi");
  });

  it("reads nothing on the line while the reader chosen is not known yet", async () => {
    // Given
    const wishes = theWishesOfLeaAndChloe().answersAfter(later<void>().answer);

    // When
    const wrapper = await open(wishes, chloe.id);

    // Then
    expect(readersLine(wrapper).textContent).toBe("");
  });

  it("shows everyone's wishes for a reader who does not share with them", async () => {
    // When
    const wrapper = await open(theWishesOfLeaAndChloe(), strangerId);

    // Then
    expect(readersLine(wrapper).textContent).toBe("Tous les lecteurs");
    expect(rowsOf(wrapper)).toHaveLength(3);
  });

  it("shows the rows alone once the wishes have come", async () => {
    // Given
    const wishes = new FakeWishesApi(lea).readerHasWished(
      asterixLeGaulois,
      new Date("2026-12-29T18:30:00Z"),
    );

    // When
    const wrapper = await open(wishes);

    // Then
    expect(wrapper.text()).not.toContain("Erreur lors du chargement");
    expect(wrapper.findAllComponents(CatalogueRowSkeleton)).toHaveLength(0);
    expect(wrapper.text()).not.toContain("apparaîtront ici");
  });

  it("shows the gift and no list when nobody wishes anything", async () => {
    // When
    const wrapper = await open(new FakeWishesApi(lea));

    // Then
    expect(wrapper.findAllComponents(Gift)).toHaveLength(1);
    expect(within(wrapper.element).queryByRole("list")).toBeNull();
  });

  it("says a chosen reader's wishes will come while others have some", async () => {
    // Given
    const wishes = new FakeWishesApi(lea)
      .sharingReadersAre([chloe])
      .readerHasWished(romanceDawn, today);

    // When
    const wrapper = await open(wishes, chloe.id);

    // Then
    const screen = within(wrapper.element);
    screen.getByText("Les souhaits de Chloé apparaîtront ici.");
    expect(screen.queryByRole("list")).toBeNull();
  });

  it("says everyone's wishes will come for a reader who does not share with them", async () => {
    // When
    const wrapper = await open(new FakeWishesApi(lea), strangerId);

    // Then
    within(wrapper.element).getByText(
      "Les souhaits des lecteurs de vos bibliothèques apparaîtront ici.",
    );
  });

  it("shows its message alone when Libris does not answer", async () => {
    // When
    const wrapper = await open(new FakeWishesApi(lea).doesNotAnswer());

    // Then
    expect(wrapper.text()).toContain("Erreur lors du chargement");
    expect(wrapper.text()).not.toContain("apparaîtront ici");
  });

  it("offers everyone, the reader, then the readers who share by name", async () => {
    // Given
    const wishes = new FakeWishesApi(lea).sharingReadersAre([
      zoe,
      chloe,
      emile,
    ]);
    const wrapper = await open(wishes);

    // When
    await fireEvent.click(readersLine(wrapper));

    // Then
    expect(choicesOf(wrapper).map(({ textContent }) => textContent)).toEqual([
      "Tous les lecteurs",
      "Moi",
      "Chloé",
      "émile",
      "Zoé",
    ]);
  });

  it("checks the reader chosen alone", async () => {
    // Given
    const wrapper = await open(theWishesOfLeaAndChloe(), chloe.id);

    // When
    await fireEvent.click(readersLine(wrapper));

    // Then
    expect(checkedIn(wrapper)).toEqual(["Chloé"]);
  });

  it("checks everyone for a reader who does not share with them", async () => {
    // Given
    const wrapper = await open(theWishesOfLeaAndChloe(), strangerId);

    // When
    await fireEvent.click(readersLine(wrapper));

    // Then
    expect(checkedIn(wrapper)).toEqual(["Tous les lecteurs"]);
  });

  it("asks Libris nothing when a reader is chosen", async () => {
    // Given
    const wishes = theWishesOfLeaAndChloe();
    const wrapper = await open(wishes);

    // When
    await choose(wrapper, "Chloé");

    // Then
    expect(window.location.search).toBe(`?reader=${chloe.id}`);
    expect(wishes.listed).toBe(1);
  });

  it("comes back from an ouvrage's page to the reader chosen last, then to where the reader was", async () => {
    // Given
    const router = await routerOn("/catalogue", "/wishes");
    const wrapper = await open(theWishesOfLeaAndChloe(), "", router);
    await choose(wrapper, "Chloé");
    await choose(wrapper, "Moi");
    await router.push(`/wishes/editions/${romanceDawn.id}`);

    // When
    router.back();

    // Then
    await waitFor(() => expect(address()).toBe(`/wishes?reader=${lea.id}`));

    // When
    router.back();

    // Then
    await waitFor(() => expect(address()).toBe("/catalogue"));
  });

  async function open(wishes: FakeWishesApi, readerId = "", router?: Router) {
    const wrapper = mount(WishesView, {
      props: { readerId },
      global: {
        plugins: [createLibrisI18n(), router ?? (await routerOn("/wishes"))],
        provide: {
          [meApiKey as symbol]: new FakeMeApi(lea),
          [wishesApiKey as symbol]: wishes,
        },
      },
    });
    await flushPromises();
    return wrapper;
  }

  async function routerOn(...paths: string[]) {
    const router = createLibrisRouter();
    for (const path of paths) await router.push(path);
    await router.isReady();
    return router;
  }

  function readersLine(wrapper: VueWrapper) {
    return within(wrapper.element).getByRole("button", {
      name: "Lecteur",
    });
  }

  function theWishesOfLeaAndChloe() {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(today);
    return new FakeWishesApi(lea)
      .sharingReadersAre([chloe])
      .readerHasWished(romanceDawn, today)
      .anotherReaderHasWished(romanceDawn, [
        { reader: chloe, wishedAt: daysAgo(3) },
      ])
      .anotherReaderHasWished(lePetitPrince, [
        { reader: chloe, wishedAt: daysAgo(1) },
      ])
      .readerHasWished(asterixLeGaulois, daysAgo(2));
  }

  function rowsOf(wrapper: VueWrapper) {
    return within(wrapper.element)
      .queryAllByRole("listitem")
      .map((row: HTMLElement) => row.textContent);
  }

  function choicesOf(wrapper: VueWrapper): HTMLElement[] {
    return within(wrapper.element).getAllByRole("radio");
  }

  function checkedIn(wrapper: VueWrapper) {
    return choicesOf(wrapper)
      .filter((choice) => choice.getAttribute("aria-checked") === "true")
      .map(({ textContent }) => textContent);
  }

  async function choose(wrapper: VueWrapper, words: string) {
    await fireEvent.click(readersLine(wrapper));
    await fireEvent.click(
      within(wrapper.element).getByRole("radio", { name: words }),
    );
    await flushPromises();
  }

  function address() {
    return window.location.pathname + window.location.search;
  }
});

const strangerId = "0199c0de-1000-7000-8000-000000000009";

const today = new Date(2026, 11, 30, 12);

function daysAgo(days: number): Date {
  return new Date(2026, 11, 30 - days, 12);
}

const zoe: Reader = {
  id: "0199c0de-1000-7000-8000-000000000008",
  displayName: "Zoé",
};

const emile: Reader = {
  id: "0199c0de-1000-7000-8000-000000000007",
  displayName: "émile",
};
