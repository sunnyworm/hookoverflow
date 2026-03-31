import { describe, it, expect } from "vitest";
import {
  TEMPLATE_PRESETS,
  generateTemplatePattern,
} from "@/features/pattern-editor/utils/templates";

describe("pattern templates", () => {
  it("has 5 preset templates", () => {
    expect(TEMPLATE_PRESETS).toHaveLength(5);
  });

  it("solid template fills all stitches with color 0", () => {
    const pattern = generateTemplatePattern("solid", 4, 2);
    for (const round of pattern.rounds) {
      for (const stitch of round.stitches) {
        expect(stitch.colorIndex).toBe(0);
      }
    }
  });

  it("concentric rings template alternates colors per round", () => {
    const pattern = generateTemplatePattern("concentric_rings", 4, 2);
    expect(pattern.rounds[0]!.stitches[0]!.colorIndex).toBe(0);
    expect(pattern.rounds[1]!.stitches[0]!.colorIndex).toBe(1);
    expect(pattern.rounds[2]!.stitches[0]!.colorIndex).toBe(0);
    expect(pattern.rounds[3]!.stitches[0]!.colorIndex).toBe(1);
  });

  it("stripes template alternates colors per stitch within a round", () => {
    const pattern = generateTemplatePattern("stripes", 3, 2);
    const round2 = pattern.rounds[1]!;
    for (let index = 0; index < round2.stitches.length; index++) {
      expect(round2.stitches[index]!.colorIndex).toBe(index % 2);
    }
  });

  it("checkerboard template offsets pattern each round", () => {
    const pattern = generateTemplatePattern("checkerboard", 3, 2);
    const round2 = pattern.rounds[1]!;
    const round3 = pattern.rounds[2]!;
    expect(round2.stitches[0]!.colorIndex).not.toBe(round3.stitches[0]!.colorIndex);
  });

  it("spiral template creates gradual color spiral", () => {
    const pattern = generateTemplatePattern("spiral", 4, 3);
    expect(pattern.rounds).toHaveLength(4);
    for (const round of pattern.rounds) {
      for (const stitch of round.stitches) {
        expect(stitch.colorIndex).toBeGreaterThanOrEqual(0);
        expect(stitch.colorIndex).toBeLessThan(3);
      }
    }
  });

  it("respects numColors parameter", () => {
    const pattern = generateTemplatePattern("concentric_rings", 6, 3);
    const colorsUsed = new Set<number>();
    for (const round of pattern.rounds) {
      for (const stitch of round.stitches) {
        colorsUsed.add(stitch.colorIndex);
      }
    }
    expect(colorsUsed.size).toBeLessThanOrEqual(3);
  });
});
