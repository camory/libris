import { within } from "@testing-library/dom";
import { flushPromises, mount, type VueWrapper } from "@vue/test-utils";
import { afterEach, describe, expect, it } from "vitest";
import { meApiKey } from "../../../application/MeApi";
import { wishesApiKey } from "../../../application/WishesApi";
import { asterixLeGaulois } from "../../../fixture/Editions";
import { FakeMeApi } from "../../../fixture/FakeMeApi";
import { FakeWishesApi } from "../../../fixture/FakeWishesApi";
import { later } from "../../../fixture/later";
import { lea } from "../../../fixture/Readers";
import CatalogueRowSkeleton from "../../components/CatalogueRowSkeleton.vue";
import { createLibrisI18n } from "../../i18n";
import { createLibrisRouter } from "../../router";
import WishesView from "./WishesView.vue";

describe("WishesView", () => {
  afterEach(() => {
    window.history.replaceState(null, "", "/");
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
  });

  it("shows no message once the wishes have come", async () => {
    // Given
    const wishes = new FakeWishesApi(lea).readerHasWished(
      asterixLeGaulois,
      new Date("2026-12-29T18:30:00Z"),
    );

    // When
    const wrapper = await open(wishes);

    // Then
    expect(wrapper.text()).not.toContain("Erreur lors du chargement");
  });

  it("draws no list when nobody wishes anything", async () => {
    // When
    const wrapper = await open(new FakeWishesApi(lea));

    // Then
    expect(within(wrapper.element).queryByRole("list")).toBeNull();
  });

  async function open(wishes: FakeWishesApi) {
    const router = createLibrisRouter();
    await router.push("/wishes");
    await router.isReady();
    const wrapper = mount(WishesView, {
      global: {
        plugins: [createLibrisI18n(), router],
        provide: {
          [meApiKey as symbol]: new FakeMeApi(lea),
          [wishesApiKey as symbol]: wishes,
        },
      },
    });
    await flushPromises();
    return wrapper;
  }

  function readersLine(wrapper: VueWrapper) {
    return within(wrapper.element).getByRole("button", {
      name: "Lecteur",
    });
  }
});
