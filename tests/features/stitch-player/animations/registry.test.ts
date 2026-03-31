import { describe, it, expect } from "vitest";
import { getAnimation, ALL_ANIMATION_IDS } from "@/features/stitch-player/animations";

describe("animation registry", () => {
  it("has 12 total animations", () => {
    expect(ALL_ANIMATION_IDS).toHaveLength(12);
  });

  it("includes all 5 basic stitch animations", () => {
    expect(ALL_ANIMATION_IDS).toContain("sc");
    expect(ALL_ANIMATION_IDS).toContain("hdc");
    expect(ALL_ANIMATION_IDS).toContain("dc");
    expect(ALL_ANIMATION_IDS).toContain("ch");
    expect(ALL_ANIMATION_IDS).toContain("sl_st");
  });

  it("includes all 5 color change animations", () => {
    expect(ALL_ANIMATION_IDS).toContain("sc_color");
    expect(ALL_ANIMATION_IDS).toContain("hdc_color");
    expect(ALL_ANIMATION_IDS).toContain("dc_color");
    expect(ALL_ANIMATION_IDS).toContain("ch_color");
    expect(ALL_ANIMATION_IDS).toContain("sl_st_color");
  });

  it("includes magic_ring and increase", () => {
    expect(ALL_ANIMATION_IDS).toContain("magic_ring");
    expect(ALL_ANIMATION_IDS).toContain("increase");
  });

  it("getAnimation returns animation data for valid id", () => {
    const anim = getAnimation("sc");
    expect(anim).toBeDefined();
    expect(anim!.id).toBe("sc");
    expect(anim!.steps.length).toBeGreaterThan(0);
  });

  it("getAnimation returns undefined for invalid id", () => {
    expect(getAnimation("invalid")).toBeUndefined();
  });

  it("each animation has non-zero total duration", () => {
    for (const id of ALL_ANIMATION_IDS) {
      const anim = getAnimation(id);
      expect(anim).toBeDefined();
      expect(anim!.totalDuration).toBeGreaterThan(0);
    }
  });
});
