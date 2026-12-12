import { fireEvent, within } from "@testing-library/dom";
import { X } from "@lucide/vue";
import { flushPromises, mount } from "@vue/test-utils";
import { afterEach, describe, expect, it } from "vitest";
import { nextTick } from "vue";
import type { Tag } from "../../domain/Tag";
import { createLibrisI18n } from "../i18n";
import { createLibrisRouter } from "../router";
import BusySpinner from "./BusySpinner.vue";
import CardTags from "./CardTags.vue";

describe("CardTags", () => {
  afterEach(() => {
    window.history.replaceState(null, "", "/");
  });

  it("shows the label and the plus alone with no tags", async () => {
    // When
    const { screen } = await show([]);

    // Then
    expect([
      screen.getAllByText("Tags").length,
      screen.queryByRole("list", { name: "Tags" }),
      screen
        .getAllByRole("button")
        .map((button) => button.getAttribute("aria-label")),
    ]).toEqual([1, null, ["Ajouter un tag"]]);
  });

  it("shows each tag as a link to the catalogue narrowed to it", async () => {
    // When
    const { screen } = await show([aLire, manga]);

    // Then
    const links = within(
      screen.getByRole("list", { name: "Tags" }),
    ).getAllByRole("link");
    expect([
      links.map((link) => link.textContent.trim()),
      screen.getByRole("link", { name: "manga" }).getAttribute("href"),
    ]).toEqual([["à lire", "manga"], "/catalogue?tag=manga"]);
  });

  it("draws the tags in the order of their names", async () => {
    // When
    const { screen } = await show([manga, aLire]);

    // Then
    expect(
      screen.getAllByRole("link").map((link) => link.textContent.trim()),
    ).toEqual(["à lire", "manga"]);
  });

  it("follows a tag to the catalogue narrowed to it", async () => {
    // Given
    const { router, screen } = await show([manga, aLire]);

    // When
    fireEvent.click(screen.getByRole("link", { name: "manga" }));
    await flushPromises();

    // Then
    expect(router.currentRoute.value.fullPath).toBe("/catalogue?tag=manga");
  });

  it("puts a cross on the reader's tags alone", async () => {
    // When
    const { screen } = await show([manga, aLire]);

    // Then
    expect(
      screen
        .getAllByRole("button", { name: /^Retirer le tag / })
        .map((button) => button.getAttribute("aria-label")),
    ).toEqual(["Retirer le tag manga"]);
  });

  it("opens the field on the plus, the plus gone", async () => {
    // Given
    const { screen } = await show([]);

    // When
    await tapThePlus(screen);

    // Then
    expect([
      screen
        .getByRole("textbox", { name: "Ajouter un tag" })
        .getAttribute("placeholder"),
      screen.queryByRole("button", { name: "Ajouter un tag" }),
    ]).toEqual(["Ajouter un tag", null]);
  });

  it("asks for the names as the field opens", async () => {
    // Given
    const { wrapper, screen } = await show([]);

    // When
    await tapThePlus(screen);

    // Then
    expect(wrapper.emitted("open")).toEqual([[]]);
  });

  it("suggests the names that contain the text, five at most, by name", async () => {
    // Given
    const { screen } = await show([], {
      names: [
        "sport",
        "politique",
        "manga",
        "Pôle Nord",
        "policier",
        "Épopée",
        "pop",
        "Apocalypse",
      ],
    });
    await tapThePlus(screen);

    // When
    await typeTheName(screen, "po");

    // Then
    expect(suggestions(screen)).toEqual([
      "Apocalypse",
      "Épopée",
      "Pôle Nord",
      "policier",
      "politique",
    ]);
  });

  it("suggests none of the reader's tags on the ouvrage", async () => {
    // Given
    const { screen } = await show([policier, poleNord], {
      names: ["policier", "politique", "Pôle Nord"],
    });
    await tapThePlus(screen);

    // When
    await typeTheName(screen, "pol");

    // Then
    expect(suggestions(screen)).toEqual(["Pôle Nord", "politique"]);
  });

  it("puts the name tapped", async () => {
    // Given
    const { wrapper, screen } = await show([], { names: policeNames });
    await tapThePlus(screen);
    await typeTheName(screen, "po");

    // When
    await tapTheSuggestion(screen, "policier");

    // Then
    expect(wrapper.emitted("put")).toEqual([["policier"]]);
  });

  it("fills the field with the name tapped", async () => {
    // Given
    const { screen } = await show([], { names: policeNames });
    await tapThePlus(screen);
    await typeTheName(screen, "po");

    // When
    await tapTheSuggestion(screen, "policier");

    // Then
    expect(
      (
        screen.getByRole("textbox", {
          name: "Ajouter un tag",
        }) as HTMLInputElement
      ).value,
    ).toBe("policier");
  });

  it("closes the suggestions on a tap", async () => {
    // Given
    const { screen } = await show([], { names: policeNames });
    await tapThePlus(screen);
    await typeTheName(screen, "po");

    // When
    await tapTheSuggestion(screen, "policier");

    // Then
    expect(suggestions(screen)).toEqual([]);
  });

  it("suggests again on the next keystroke", async () => {
    // Given
    const { screen } = await show([], { names: policeNames });
    await tapThePlus(screen);
    await typeTheName(screen, "po");
    await tapTheSuggestion(screen, "policier");

    // When
    await typeTheName(screen, "pol");

    // Then
    expect(suggestions(screen)).toEqual(["Pôle Nord", "policier", "politique"]);
  });

  it("closes the suggestions as the field is left", async () => {
    // Given
    const { screen } = await show([], { names: policeNames });
    await tapThePlus(screen);
    await typeTheName(screen, "po");

    // When
    fireEvent.blur(screen.getByRole("textbox", { name: "Ajouter un tag" }));
    await nextTick();

    // Then
    expect(suggestions(screen)).toEqual([]);
  });

  it("suggests again as the field takes the focus anew", async () => {
    // Given
    const { screen } = await show([], { names: policeNames });
    await tapThePlus(screen);
    await typeTheName(screen, "po");
    const field = screen.getByRole("textbox", { name: "Ajouter un tag" });
    fireEvent.blur(field);
    await nextTick();

    // When
    fireEvent.focus(field);
    await nextTick();

    // Then
    expect(suggestions(screen)).toEqual(["Pôle Nord", "policier", "politique"]);
  });

  it("shows no suggestion while a tag is sent", async () => {
    // Given
    const { wrapper, screen } = await show([], { names: policeNames });
    await tapThePlus(screen);
    await typeTheName(screen, "po");

    // When
    await wrapper.setProps({ putting: true });

    // Then
    expect(suggestions(screen)).toEqual([]);
  });

  it("shows no suggestion while a tag is removed", async () => {
    // Given
    const { wrapper, screen } = await show([manga], { names: policeNames });
    await tapThePlus(screen);
    await typeTheName(screen, "po");

    // When
    await wrapper.setProps({ removing: "manga" });

    // Then
    expect(suggestions(screen)).toEqual([]);
  });

  it("gives the field the focus as it opens", async () => {
    // Given
    const { wrapper, screen } = await show([], { attachTo: document.body });

    // When
    await tapThePlus(screen);

    // Then
    expect(document.activeElement).toBe(
      screen.getByRole("textbox", { name: "Ajouter un tag" }),
    );
    wrapper.unmount();
  });

  it("takes at most 30 characters", async () => {
    // Given
    const { screen } = await show([]);

    // When
    await tapThePlus(screen);

    // Then
    expect(
      screen
        .getByRole("textbox", { name: "Ajouter un tag" })
        .getAttribute("maxlength"),
    ).toBe("30");
  });

  it("offers the check once the field holds text", async () => {
    // Given
    const { screen } = await show([]);
    await tapThePlus(screen);
    const before = screen.queryByRole("button", { name: "Ajouter le tag" });

    // When
    await typeTheName(screen, "manga");

    // Then
    expect([
      before,
      screen.getAllByRole("button", { name: "Ajouter le tag" }).length,
    ]).toEqual([null, 1]);
  });

  it("puts the name trimmed on the keyboard's key", async () => {
    // Given
    const { wrapper, screen } = await show([]);
    await tapThePlus(screen);
    await typeTheName(screen, " à prêter ");

    // When
    await pressTheKey(screen);

    // Then
    expect(wrapper.emitted("put")).toEqual([["à prêter"]]);
  });

  it("puts the name trimmed on the check", async () => {
    // Given
    const { wrapper, screen } = await show([]);
    await tapThePlus(screen);
    await typeTheName(screen, " à prêter ");

    // When
    fireEvent.click(screen.getByRole("button", { name: "Ajouter le tag" }));
    await nextTick();

    // Then
    expect(wrapper.emitted("put")).toEqual([["à prêter"]]);
  });

  it("closes the field put empty", async () => {
    // Given
    const { wrapper, screen } = await show([]);
    await tapThePlus(screen);
    await typeTheName(screen, "   ");

    // When
    await pressTheKey(screen);

    // Then
    expect([
      wrapper.emitted("put"),
      screen.queryByRole("textbox"),
      screen.getAllByRole("button", { name: "Ajouter un tag" }).length,
    ]).toEqual([undefined, null, 1]);
  });

  it("turns a spinner in the check's place while a tag is sent", async () => {
    // Given
    const { wrapper, screen } = await show([]);
    await tapThePlus(screen);
    await typeTheName(screen, "manga");

    // When
    await wrapper.setProps({ putting: true });

    // Then
    const check = screen.getByRole("button", { name: "Ajouter le tag" });
    expect(
      wrapper
        .findAllComponents(BusySpinner)
        .map((spinner) => check.contains(spinner.element)),
    ).toEqual([true]);
  });

  it("accepts nothing while a tag is sent", async () => {
    // Given
    const { wrapper, screen } = await show([manga, aLire]);
    await tapThePlus(screen);
    await typeTheName(screen, "à prêter");

    // When
    await wrapper.setProps({ putting: true });

    // Then
    expect([
      [
        screen.getByRole("textbox", { name: "Ajouter un tag" }),
        screen.getByRole("button", { name: "Ajouter le tag" }),
        ...screen.getAllByRole("button", { name: /^Retirer le tag / }),
      ].map((control) => (control as HTMLButtonElement).disabled),
      screen
        .getAllByRole("link")
        .map((link) => link.getAttribute("aria-disabled")),
    ]).toEqual([
      [true, true, true],
      ["true", "true"],
    ]);
  });

  it("follows no tag while a tag is sent", async () => {
    // Given
    const { router, screen } = await show([manga, aLire], { putting: true });

    // When
    fireEvent.click(screen.getByRole("link", { name: "manga" }));
    await flushPromises();

    // Then
    expect(router.currentRoute.value.fullPath).toBe("/");
  });

  it("closes the field once Libris answers", async () => {
    // Given
    const { wrapper, screen } = await show([]);
    await tapThePlus(screen);
    await typeTheName(screen, "manga");
    await wrapper.setProps({ putting: true });

    // When
    await wrapper.setProps({ putting: false });

    // Then
    expect([
      screen.queryByRole("textbox"),
      screen.getAllByRole("button", { name: "Ajouter un tag" }).length,
    ]).toEqual([null, 1]);
  });

  it("opens the field empty after a tag is put", async () => {
    // Given
    const { wrapper, screen } = await show([]);
    await tapThePlus(screen);
    await typeTheName(screen, "manga");
    await wrapper.setProps({ putting: true });
    await wrapper.setProps({ putting: false });

    // When
    await tapThePlus(screen);

    // Then
    expect(
      (
        screen.getByRole("textbox", {
          name: "Ajouter un tag",
        }) as HTMLInputElement
      ).value,
    ).toBe("");
  });

  it("removes a tag on its cross's tap", async () => {
    // Given
    const { wrapper, screen } = await show([manga, aLire]);
    const cross = screen.getByRole("button", {
      name: "Retirer le tag manga",
    }) as HTMLButtonElement;

    // When
    fireEvent.click(cross);
    await nextTick();

    // Then
    expect([wrapper.emitted("remove"), cross.disabled]).toEqual([
      [["manga"]],
      false,
    ]);
  });

  it("turns a spinner in the cross's place while its tag is removed", async () => {
    // Given
    const { wrapper, screen } = await show([manga, aLire]);

    // When
    await wrapper.setProps({ removing: "manga" });

    // Then
    const cross = screen.getByRole("button", { name: "Retirer le tag manga" });
    expect([
      wrapper
        .findAllComponents(BusySpinner)
        .map((spinner) => cross.contains(spinner.element)),
      wrapper.findAllComponents(X).length,
    ]).toEqual([[true], 0]);
  });

  it("follows no tag while a tag is removed", async () => {
    // Given
    const { router, screen } = await show([manga, aLire], {
      removing: "manga",
    });

    // When
    fireEvent.click(screen.getByRole("link", { name: "à lire" }));
    await flushPromises();

    // Then
    expect(router.currentRoute.value.fullPath).toBe("/");
  });

  it("accepts nothing while a tag is removed", async () => {
    // Given
    const { wrapper, screen } = await show([manga, aLire]);
    await tapThePlus(screen);
    await typeTheName(screen, "po");

    // When
    await wrapper.setProps({ removing: "manga" });

    // Then
    expect([
      [
        screen.getByRole("textbox", { name: "Ajouter un tag" }),
        screen.getByRole("button", { name: "Ajouter le tag" }),
        ...screen.getAllByRole("button", { name: /^Retirer le tag / }),
      ].map((control) => (control as HTMLButtonElement).disabled),
      screen
        .getAllByRole("link")
        .map((link) => link.getAttribute("aria-disabled")),
    ]).toEqual([
      [true, true, true],
      ["true", "true"],
    ]);
  });

  it("accepts nothing on the plus while a tag is removed", async () => {
    // When
    const { screen } = await show([manga, aLire], { removing: "manga" });

    // Then
    expect(
      (
        screen.getByRole("button", {
          name: "Ajouter un tag",
        }) as HTMLButtonElement
      ).disabled,
    ).toBe(true);
  });

  it("keeps the field as it was once a removal is answered", async () => {
    // Given
    const { wrapper, screen } = await show([manga, aLire]);
    await tapThePlus(screen);
    await typeTheName(screen, "po");
    await wrapper.setProps({ removing: "manga" });

    // When
    await wrapper.setProps({ removing: null });

    // Then
    expect(
      (
        screen.getByRole("textbox", {
          name: "Ajouter un tag",
        }) as HTMLInputElement
      ).value,
    ).toBe("po");
  });

  it("says the tags were not saved, last in the piece", async () => {
    // Given
    const { wrapper, screen } = await show([manga]);
    await tapThePlus(screen);
    await typeTheName(screen, "po");

    // When
    await wrapper.setProps({ failed: true });

    // Then
    const sentence = screen.getByText(
      "Erreur lors de l'enregistrement, veuillez réessayer plus tard.",
    );
    expect(
      screen
        .getByRole("textbox", { name: "Ajouter un tag" })
        .compareDocumentPosition(sentence) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
  });

  it("says nothing while nothing failed", async () => {
    // When
    const { screen } = await show([manga], { failed: false });

    // Then
    expect(
      screen.queryByText(
        "Erreur lors de l'enregistrement, veuillez réessayer plus tard.",
      ),
    ).toBeNull();
  });

  it("keeps the field and its text once a put fails", async () => {
    // Given
    const { wrapper, screen } = await show([manga]);
    await tapThePlus(screen);
    await typeTheName(screen, "à prêter");
    await wrapper.setProps({ putting: true });

    // When
    await wrapper.setProps({ putting: false, failed: true });

    // Then
    expect(
      (
        screen.queryByRole("textbox", {
          name: "Ajouter un tag",
        }) as HTMLInputElement | null
      )?.value,
    ).toBe("à prêter");
  });

  it("offers no plus with ten tags of the reader's", async () => {
    // When
    const { screen } = await show(tenTagsOfTheReader);

    // Then
    expect([
      screen.queryByRole("button", { name: "Ajouter un tag" }),
      screen.getAllByRole("button", { name: /^Retirer le tag / }).length,
    ]).toEqual([null, 10]);
  });

  async function show(
    tags: Tag[],
    {
      putting = false,
      removing = null as string | null,
      failed = false,
      names = null as string[] | null,
      attachTo = undefined as HTMLElement | undefined,
    } = {},
  ) {
    const router = createLibrisRouter();
    await router.push("/");
    await router.isReady();
    const wrapper = mount(CardTags, {
      props: { tags, putting, removing, failed, names },
      attachTo,
      global: { plugins: [createLibrisI18n(), router] },
    });
    return { wrapper, router, screen: within(wrapper.element as HTMLElement) };
  }
});

async function tapThePlus(screen: ReturnType<typeof within>) {
  fireEvent.click(screen.getByRole("button", { name: "Ajouter un tag" }));
  await nextTick();
}

async function typeTheName(screen: ReturnType<typeof within>, name: string) {
  fireEvent.input(screen.getByRole("textbox", { name: "Ajouter un tag" }), {
    target: { value: name },
  });
  await nextTick();
}

function suggestions(screen: ReturnType<typeof within>) {
  return screen
    .queryAllByRole("button")
    .map((button: HTMLElement) => button.textContent.trim())
    .filter((text: string) => text !== "");
}

async function tapTheSuggestion(
  screen: ReturnType<typeof within>,
  name: string,
) {
  fireEvent.click(screen.getByRole("button", { name }));
  await nextTick();
}

async function pressTheKey(screen: ReturnType<typeof within>) {
  fireEvent.submit(
    (
      screen.getByRole("textbox", {
        name: "Ajouter un tag",
      }) as HTMLInputElement
    ).form!,
  );
  await nextTick();
}

const manga: Tag = { name: "manga", mine: true };
const aLire: Tag = { name: "à lire", mine: false };
const policier: Tag = { name: "policier", mine: true };
const poleNord: Tag = { name: "Pôle Nord", mine: false };
const policeNames = ["policier", "politique", "Pôle Nord"];
const tenTagsOfTheReader: Tag[] = [
  "aventure",
  "BD",
  "Gaule",
  "humour",
  "jeunesse",
  "pirates",
  "potion",
  "romains",
  "classique",
  "à relire",
].map((name) => ({ name, mine: true }));
