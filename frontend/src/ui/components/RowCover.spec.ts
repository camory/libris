import { BookOpen } from "@lucide/vue";
import { within } from "@testing-library/dom";
import { mount } from "@vue/test-utils";
import { describe, expect, it } from "vitest";
import { nextTick } from "vue";
import RowCover from "./RowCover.vue";

describe("RowCover", () => {
  it("shows its picture, named after its alt", () => {
    // When
    const { screen } = show(romanceDawnCover, "Couverture de Romance dawn");

    // Then
    const picture = screen.getByRole("img", {
      name: "Couverture de Romance dawn",
    });
    expect(picture.getAttribute("src")).toBe(romanceDawnCover);
  });

  it("shows a BookOpen icon when it has no picture", () => {
    // When
    const { wrapper, screen } = show(null, "Couverture du Petit Prince");

    // Then
    expect(screen.queryByRole("img")).toBeNull();
    expect(wrapper.findAllComponents(BookOpen)).toHaveLength(1);
  });

  it("shows a BookOpen icon when the picture does not load", async () => {
    // Given
    const { wrapper, screen } = show(
      romanceDawnCover,
      "Couverture de Romance dawn",
    );

    // When
    screen.getByRole("img").dispatchEvent(new Event("error"));
    await nextTick();

    // Then
    expect(screen.queryByRole("img")).toBeNull();
    expect(wrapper.findAllComponents(BookOpen)).toHaveLength(1);
  });

  it("shows another picture after one that did not load", async () => {
    // Given
    const { wrapper, screen } = show(
      romanceDawnCover,
      "Couverture de Romance dawn",
    );
    screen.getByRole("img").dispatchEvent(new Event("error"));
    await nextTick();

    // When
    await wrapper.setProps({ url: asterixCover });

    // Then
    expect(screen.getByRole("img").getAttribute("src")).toBe(asterixCover);
  });
});

function show(url: string | null, alt: string) {
  const wrapper = mount(RowCover, { props: { url, alt } });
  return { wrapper, screen: within(wrapper.element as HTMLElement) };
}

const romanceDawnCover =
  "/api/v1/covers/51aa137dfc73ec01925c94b5951649898ac8e50e911a392afb7af90baae87535";

const asterixCover =
  "/api/v1/covers/63dacaf17234db7995b80673af35f7cebb45ba7c0b514c11ffd8b143fc05ec27";
