export enum StitchType {
  CH = "ch",
  SL_ST = "sl_st",
  SC = "sc",
  HDC = "hdc",
  DC = "dc",
}

export interface Stitch {
  type: StitchType;
  colorIndex: number;
  loopType?: "both" | "front" | "back";
}

export interface Round {
  roundNumber: number;
  stitches: Stitch[];
  joinMethod: "spiral" | "slip_stitch_join";
}

export interface ColorEntry {
  index: number;
  name: string;
  hex: string;
}

export interface ColorPalette {
  colors: ColorEntry[];
}

export interface PatternMetadata {
  totalStitches: number;
  totalRounds: number;
  estimatedDiameter: string;
  hookSize: string;
  yarnWeight: string;
}

export interface PatternDefinition {
  id: string;
  name: string;
  shape: "circle";
  palette: ColorPalette;
  rounds: Round[];
  metadata: PatternMetadata;
}

export interface TutorialStep {
  roundNumber: number;
  stitchIndex: number;
  globalStitchIndex: number;
  stitchType: StitchType;
  color: ColorEntry;
  isIncrease: boolean;
  colorChange?: {
    fromColor: ColorEntry;
    toColor: ColorEntry;
    method: "last_pull_through";
  };
  textInstruction: string;
  animationId: string;
}

export interface TutorialProgress {
  currentStepIndex: number;
  totalSteps: number;
  completedRounds: number;
  totalRounds: number;
  percentComplete: number;
}

export function createDefaultPattern(roundCount: number = 6): PatternDefinition {
  const rounds: Round[] = [];
  let totalStitches = 0;

  for (let roundNumber = 1; roundNumber <= roundCount; roundNumber++) {
    const stitchCount = 6 * roundNumber;
    totalStitches += stitchCount;

    rounds.push({
      roundNumber,
      stitches: Array.from({ length: stitchCount }, () => ({
        type: StitchType.SC,
        colorIndex: 0,
      })),
      joinMethod: "spiral",
    });
  }

  return {
    id: crypto.randomUUID(),
    name: "",
    shape: "circle",
    palette: {
      colors: [{ index: 0, name: "Color 1", hex: "#FFFFFF" }],
    },
    rounds,
    metadata: {
      totalStitches,
      totalRounds: roundCount,
      estimatedDiameter: "",
      hookSize: "3.0mm",
      yarnWeight: "Medium",
    },
  };
}
