import { describe, it, expect } from "vitest";
import {
  StitchType,
  type Stitch,
  type Round,
  type ColorEntry,
  type ColorPalette,
  type PatternDefinition,
  type TutorialStep,
  type TutorialProgress,
  createDefaultPattern,
} from "@/shared/types/pattern";

void ({} as Stitch);
void ({} as Round);
void ({} as ColorEntry);
void ({} as ColorPalette);
void ({} as PatternDefinition);
void ({} as TutorialStep);
void ({} as TutorialProgress);

describe("StitchType enum", () => {
  it("has exactly 5 stitch types", () => {
    const values = Object.values(StitchType);
    expect(values).toHaveLength(5);
  });

  it("maps to correct abbreviations", () => {
    expect(StitchType.CH).toBe("ch");
    expect(StitchType.SL_ST).toBe("sl_st");
    expect(StitchType.SC).toBe("sc");
    expect(StitchType.HDC).toBe("hdc");
    expect(StitchType.DC).toBe("dc");
  });
});

describe("createDefaultPattern", () => {
  it("creates a pattern with 6 rounds by default", () => {
    const pattern = createDefaultPattern();
    expect(pattern.rounds).toHaveLength(6);
    expect(pattern.shape).toBe("circle");
    expect(pattern.palette.colors).toHaveLength(1);
  });

  it("creates correct stitch counts per round", () => {
    const pattern = createDefaultPattern();
    expect(pattern.rounds[0]!.stitches).toHaveLength(6);
    expect(pattern.rounds[1]!.stitches).toHaveLength(12);
    expect(pattern.rounds[2]!.stitches).toHaveLength(18);
    expect(pattern.rounds[3]!.stitches).toHaveLength(24);
    expect(pattern.rounds[4]!.stitches).toHaveLength(30);
    expect(pattern.rounds[5]!.stitches).toHaveLength(36);
  });

  it("allows specifying number of rounds", () => {
    const pattern = createDefaultPattern(3);
    expect(pattern.rounds).toHaveLength(3);
    expect(pattern.metadata.totalRounds).toBe(3);
    expect(pattern.metadata.totalStitches).toBe(6 + 12 + 18);
  });

  it("defaults all stitches to sc with colorIndex 0", () => {
    const pattern = createDefaultPattern(1);
    for (const stitch of pattern.rounds[0]!.stitches) {
      expect(stitch.type).toBe(StitchType.SC);
      expect(stitch.colorIndex).toBe(0);
    }
  });

  it("generates a unique id", () => {
    const p1 = createDefaultPattern();
    const p2 = createDefaultPattern();
    expect(p1.id).not.toBe(p2.id);
  });
});
