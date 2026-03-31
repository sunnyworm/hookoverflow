import {
  type PatternDefinition,
  type Round,
  type Stitch,
  StitchType,
  createDefaultPattern,
} from "@/shared/types/pattern";
import { getStitchCountForRound } from "@/shared/utils/roundCalculation";

export type TemplatePreset =
  | "solid"
  | "concentric_rings"
  | "stripes"
  | "checkerboard"
  | "spiral";

export interface TemplatePresetInfo {
  id: TemplatePreset;
  nameKey: string;
  descriptionKey: string;
}

export const TEMPLATE_PRESETS: TemplatePresetInfo[] = [
  {
    id: "solid",
    nameKey: "templates.solid",
    descriptionKey: "templates.solidDesc",
  },
  {
    id: "concentric_rings",
    nameKey: "templates.concentricRings",
    descriptionKey: "templates.concentricRingsDesc",
  },
  {
    id: "stripes",
    nameKey: "templates.stripes",
    descriptionKey: "templates.stripesDesc",
  },
  {
    id: "checkerboard",
    nameKey: "templates.checkerboard",
    descriptionKey: "templates.checkerboardDesc",
  },
  {
    id: "spiral",
    nameKey: "templates.spiral",
    descriptionKey: "templates.spiralDesc",
  },
];

function buildRound(
  roundNumber: number,
  getColor: (roundIndex: number, stitchIndex: number, stitchCount: number) => number,
): Round {
  const stitchCount = getStitchCountForRound(roundNumber);
  const stitches: Stitch[] = Array.from({ length: stitchCount }, (_, index) => ({
    type: roundNumber === 1 ? StitchType.CH : StitchType.SC,
    colorIndex: getColor(roundNumber - 1, index, stitchCount),
  }));

  return {
    roundNumber,
    stitches,
    joinMethod: "spiral",
  };
}

export function generateTemplatePattern(
  preset: TemplatePreset,
  rounds: number,
  numColors: number,
): PatternDefinition {
  const pattern = createDefaultPattern(rounds);

  const defaultHexes = ["#F87171", "#60A5FA", "#34D399", "#FBBF24", "#A78BFA"];
  while (pattern.palette.colors.length < numColors) {
    const index = pattern.palette.colors.length;
    pattern.palette.colors.push({
      index,
      name: `Color ${index + 1}`,
      hex: defaultHexes[index % defaultHexes.length] ?? "#888888",
    });
  }

  const getColor = (roundIndex: number, stitchIndex: number, stitchCount: number): number => {
    switch (preset) {
      case "solid":
        return 0;
      case "concentric_rings":
        return roundIndex % numColors;
      case "stripes":
        return stitchIndex % numColors;
      case "checkerboard":
        return (stitchIndex + roundIndex) % numColors;
      case "spiral": {
        const angle = stitchIndex / stitchCount;
        const offset = roundIndex / rounds;
        return Math.floor((angle + offset) * numColors) % numColors;
      }
    }
  };

  pattern.rounds = Array.from({ length: rounds }, (_, index) => buildRound(index + 1, getColor));

  return pattern;
}
