import { fireEvent, within } from "@testing-library/dom";
import { CircleAlert, Plus, X } from "@lucide/vue";
import { mount } from "@vue/test-utils";
import { describe, expect, it } from "vitest";
import type { Photo } from "../../domain/Photo";
import { createLibrisI18n } from "../i18n";
import BusySpinner from "./BusySpinner.vue";
import PhotoBlock from "./PhotoBlock.vue";

describe("PhotoBlock", () => {
  it("gives its advice on the photos to take", () => {
    // When
    const { screen } = show();

    // Then
    expect(
      screen.getByText(
        "Jusqu'à quatre photos. Les plus utiles\u00a0: la couverture, la page de titre, la page des mentions légales et le dos.",
        { normalizer: (text) => text },
      ),
    ).toBeDefined();
  });

  it("offers a tile that adds a photo", () => {
    // When
    const { wrapper, screen } = show();

    // Then
    const tile = screen.getByRole("button", { name: "Ajouter une photo" });
    expect(tile.contains(wrapper.findComponent(Plus).element)).toBe(true);
  });

  it("hands up a tap on the tile that adds a photo", async () => {
    // Given
    const { wrapper, screen } = show();

    // When
    await fireEvent.click(
      screen.getByRole("button", { name: "Ajouter une photo" }),
    );

    // Then
    expect(wrapper.emitted("add")).toEqual([[]]);
  });

  it("accepts no tap on the tile that adds a photo while busy", async () => {
    // Given
    const { wrapper, screen } = show(photos(1), true);
    const tile = screen.getByRole<HTMLButtonElement>("button", {
      name: "Ajouter une photo",
    });

    // When
    await fireEvent.click(tile);

    // Then
    expect(tile.disabled).toBe(true);
    expect(wrapper.emitted("add")).toBeUndefined();
  });

  it("offers no tile that adds a photo at four photos", () => {
    // When
    const { screen } = show(photos(4));

    // Then
    expect(
      screen.queryByRole("button", { name: "Ajouter une photo" }),
    ).toBeNull();
  });

  it("shows each photo in a tile with its cross", () => {
    // When
    const { wrapper, screen } = show(photos(2));

    // Then
    const crosses = screen.getAllByRole("button", { name: "Retirer la photo" });
    const icons = wrapper.findAllComponents(X);
    expect(crosses).toHaveLength(2);
    expect(icons).toHaveLength(2);
    crosses.forEach((cross, index) =>
      expect(cross.contains(icons[index].element)).toBe(true),
    );
    expect(
      screen
        .getAllByRole("presentation")
        .map((image) => image.getAttribute("src")),
    ).toEqual(["blob:photo-1", "blob:photo-2"]);
  });

  it("hands up the photo whose cross is tapped", async () => {
    // Given
    const taken = photos(2);
    const { wrapper, screen } = show(taken);

    // When
    await fireEvent.click(
      screen.getAllByRole("button", { name: "Retirer la photo" })[1],
    );

    // Then
    expect(wrapper.emitted("remove")).toEqual([[taken[1]]]);
  });

  it("accepts no tap on a cross while busy", async () => {
    // Given
    const { wrapper, screen } = show(photos(2), true);
    const crosses = screen.getAllByRole<HTMLButtonElement>("button", {
      name: "Retirer la photo",
    });

    // When
    await fireEvent.click(crosses[1]);

    // Then
    expect(crosses.map((cross) => cross.disabled)).toEqual([true, true]);
    expect(wrapper.emitted("remove")).toBeUndefined();
  });

  it("accepts no read while it holds no photo", () => {
    // When
    const { screen } = show();

    // Then
    expect(
      screen.getByRole<HTMLButtonElement>("button", { name: "Lire les photos" })
        .disabled,
    ).toBe(true);
  });

  it("accepts a read from one photo", () => {
    // When
    const { screen } = show(photos(1));

    // Then
    expect(
      screen.getByRole<HTMLButtonElement>("button", { name: "Lire les photos" })
        .disabled,
    ).toBe(false);
  });

  it("hands up a tap on Lire les photos", async () => {
    // Given
    const { wrapper, screen } = show(photos(1));
    const read = screen.getByRole<HTMLButtonElement>("button", {
      name: "Lire les photos",
    });

    // When
    await fireEvent.click(read);

    // Then
    expect(read.disabled).toBe(false);
    expect(wrapper.emitted("read")).toEqual([[]]);
  });

  it("is busy while the photo scan runs", () => {
    // When
    const { wrapper, screen } = show(photos(1), true);

    // Then
    const button = screen.getByRole<HTMLButtonElement>("button", {
      name: "Lecture en cours…",
    });
    expect(button.disabled).toBe(true);
    expect(button.contains(wrapper.findComponent(BusySpinner).element)).toBe(
      true,
    );
    expect(
      screen.queryByRole("button", { name: "Lire les photos" }),
    ).toBeNull();
  });

  it("hands up no read while busy", async () => {
    // Given
    const { wrapper, screen } = show(photos(1), true);

    // When
    await fireEvent.click(
      screen.getByRole("button", { name: "Lecture en cours…" }),
    );

    // Then
    expect(wrapper.emitted("read")).toBeUndefined();
  });

  it("says the photos go to an external service", () => {
    // When
    const { screen } = show();

    // Then
    expect(
      screen.getByText(
        "Les photos sont envoyées à un service extérieur pour être lues, puis effacées.",
      ),
    ).toBeDefined();
  });

  it("says the photo scan is unavailable between its button and the external line", () => {
    // When
    const { screen } = show(photos(1), false, "unavailable");

    // Then
    const sentence = screen.getByText(
      "Erreur lors de la lecture, veuillez réessayer plus tard.",
    );
    const button = screen.getByRole("button", { name: "Lire les photos" });
    const external = screen.getByText(
      "Les photos sont envoyées à un service extérieur pour être lues, puis effacées.",
    );
    expect(
      button.compareDocumentPosition(sentence) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    expect(
      sentence.compareDocumentPosition(external) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });

  it("says the photos were refused", () => {
    // When
    const { screen } = show(photos(1), false, "refused");

    // Then
    expect(
      screen.getByText("Photos refusées. Reprenez-les et réessayez."),
    ).toBeDefined();
  });

  it("says nothing could be read on the photos", () => {
    // When
    const { screen } = show(photos(1), false, "nothingRead");

    // Then
    expect(
      screen.getByText("Rien n'a pu être lu sur ces photos."),
    ).toBeDefined();
  });

  it("says no failure while the photo scan has not failed", () => {
    // When
    const { wrapper } = show(photos(1));

    // Then
    expect(wrapper.findAllComponents(CircleAlert)).toHaveLength(0);
  });
});

function show(
  photos: Photo[] = [],
  busy = false,
  failure: "unavailable" | "refused" | "nothingRead" | null = null,
) {
  const wrapper = mount(PhotoBlock, {
    props: { photos, busy, failure },
    global: { plugins: [createLibrisI18n()] },
  });
  return { wrapper, screen: within(wrapper.element as HTMLElement) };
}

function photos(count: number): Photo[] {
  return Array.from({ length: count }, (_, index) => ({
    jpeg: new Blob([`photo ${index + 1}`], { type: "image/jpeg" }),
    preview: `blob:photo-${index + 1}`,
  }));
}
