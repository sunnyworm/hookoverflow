import { describe, it, expect } from "vitest";
import {
  STITCH_DEFINITIONS,
  getStitchDefinition,
  getAnimationId,
} from "@/shared/constants/stitchDefinitions";
import { StitchType } from "@/shared/types/pattern";

describe("STITCH_DEFINITIONS", () => {
  it("has definitions for all 5 stitch types", () => {
    const types = Object.values(StitchType);
    for (const type of types) {
      expect(STITCH_DEFINITIONS[type]).toBeDefined();
    }
  });

  it("each definition has steps array with at least 1 step", () => {
    for (const definition of Object.values(STITCH_DEFINITIONS)) {
      expect(definition.steps.length).toBeGreaterThanOrEqual(1);
    }
  });

  it("sc has 3 steps", () => {
    expect(STITCH_DEFINITIONS[StitchType.SC]!.steps).toHaveLength(3);
  });

  it("hdc has 4 steps", () => {
    expect(STITCH_DEFINITIONS[StitchType.HDC]!.steps).toHaveLength(4);
  });

  it("dc has 5 steps", () => {
    expect(STITCH_DEFINITIONS[StitchType.DC]!.steps).toHaveLength(5);
  });

  it("ch has 2 steps", () => {
    expect(STITCH_DEFINITIONS[StitchType.CH]!.steps).toHaveLength(2);
  });

  it("sl_st has 3 steps", () => {
    expect(STITCH_DEFINITIONS[StitchType.SL_ST]!.steps).toHaveLength(3);
  });
});

describe("getStitchDefinition", () => {
  it("returns the definition for a valid stitch type", () => {
    const definition = getStitchDefinition(StitchType.SC);
    expect(definition.type).toBe(StitchType.SC);
    expect(definition.steps).toHaveLength(3);
  });
});

describe("getAnimationId", () => {
  it("returns base animation id for stitch without color change", () => {
    expect(getAnimationId(StitchType.SC, false)).toBe("sc");
  });

  it("returns color change animation id when color change is true", () => {
    expect(getAnimationId(StitchType.SC, true)).toBe("sc_color");
  });

  it("returns magic_ring for special animation", () => {
    expect(getAnimationId(StitchType.SC, false, "magic_ring")).toBe("magic_ring");
  });

  it("returns increase for special animation", () => {
    expect(getAnimationId(StitchType.SC, false, "increase")).toBe("increase");
  });
});
