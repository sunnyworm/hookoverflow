import { describe, it, expect } from "vitest";
import { detectColorChanges, type ColorChangeInfo } from "@/shared/utils/colorChange";
import { StitchType, type Stitch } from "@/shared/types/pattern";

void ({} as ColorChangeInfo);

function makeStitch(colorIndex: number): Stitch {
  return { type: StitchType.SC, colorIndex };
}

describe("detectColorChanges", () => {
  it("returns empty array for single-color round", () => {
    const stitches: Stitch[] = [makeStitch(0), makeStitch(0), makeStitch(0)];
    expect(detectColorChanges(stitches)).toEqual([]);
  });

  it("detects color change between two adjacent stitches", () => {
    const stitches: Stitch[] = [makeStitch(0), makeStitch(1), makeStitch(1)];
    const changes = detectColorChanges(stitches);
    expect(changes).toHaveLength(1);
    expect(changes[0]).toEqual({
      stitchIndex: 0,
      fromColorIndex: 0,
      toColorIndex: 1,
    });
  });

  it("detects multiple color changes", () => {
    const stitches: Stitch[] = [
      makeStitch(0),
      makeStitch(1),
      makeStitch(0),
      makeStitch(2),
    ];
    const changes = detectColorChanges(stitches);
    expect(changes).toHaveLength(3);
    expect(changes[0]).toEqual({ stitchIndex: 0, fromColorIndex: 0, toColorIndex: 1 });
    expect(changes[1]).toEqual({ stitchIndex: 1, fromColorIndex: 1, toColorIndex: 0 });
    expect(changes[2]).toEqual({ stitchIndex: 2, fromColorIndex: 0, toColorIndex: 2 });
  });

  it("detects wrap-around color change (last stitch to first of next round)", () => {
    const stitches: Stitch[] = [makeStitch(0), makeStitch(0), makeStitch(0)];
    const nextRoundFirstColor = 1;
    const changes = detectColorChanges(stitches, nextRoundFirstColor);
    expect(changes).toHaveLength(1);
    expect(changes[0]).toEqual({
      stitchIndex: 2,
      fromColorIndex: 0,
      toColorIndex: 1,
    });
  });

  it("does NOT detect wrap-around when last stitch matches next round color", () => {
    const stitches: Stitch[] = [makeStitch(0), makeStitch(1), makeStitch(1)];
    const nextRoundFirstColor = 1;
    const changes = detectColorChanges(stitches, nextRoundFirstColor);
    expect(changes).toHaveLength(1);
    expect(changes[0]).toEqual({
      stitchIndex: 0,
      fromColorIndex: 0,
      toColorIndex: 1,
    });
  });

  it("returns empty for empty stitches array", () => {
    expect(detectColorChanges([])).toEqual([]);
  });

  it("returns empty for single stitch", () => {
    expect(detectColorChanges([makeStitch(0)])).toEqual([]);
  });
});
