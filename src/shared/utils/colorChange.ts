import type { Stitch } from "@/shared/types/pattern";

export interface ColorChangeInfo {
  stitchIndex: number;
  fromColorIndex: number;
  toColorIndex: number;
}

export function detectColorChanges(
  stitches: Stitch[],
  nextRoundFirstColorIndex?: number,
): ColorChangeInfo[] {
  const changes: ColorChangeInfo[] = [];

  for (let index = 0; index < stitches.length - 1; index++) {
    const current = stitches[index]!;
    const next = stitches[index + 1]!;

    if (current.colorIndex !== next.colorIndex) {
      changes.push({
        stitchIndex: index,
        fromColorIndex: current.colorIndex,
        toColorIndex: next.colorIndex,
      });
    }
  }

  if (
    nextRoundFirstColorIndex !== undefined &&
    stitches.length > 0 &&
    stitches[stitches.length - 1]!.colorIndex !== nextRoundFirstColorIndex
  ) {
    changes.push({
      stitchIndex: stitches.length - 1,
      fromColorIndex: stitches[stitches.length - 1]!.colorIndex,
      toColorIndex: nextRoundFirstColorIndex,
    });
  }

  return changes;
}
