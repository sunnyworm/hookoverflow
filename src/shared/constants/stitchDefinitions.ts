import { StitchType } from "@/shared/types/pattern";

export interface StitchStep {
  descriptionKey: string;
  isColorChangePoint: boolean;
}

export interface StitchDefinition {
  type: StitchType;
  nameKey: string;
  steps: StitchStep[];
}

export const STITCH_DEFINITIONS: Record<StitchType, StitchDefinition> = {
  [StitchType.CH]: {
    type: StitchType.CH,
    nameKey: "types.ch.name",
    steps: [
      { descriptionKey: "steps.yarnOver", isColorChangePoint: false },
      { descriptionKey: "steps.pullThrough", isColorChangePoint: true },
    ],
  },
  [StitchType.SL_ST]: {
    type: StitchType.SL_ST,
    nameKey: "types.sl_st.name",
    steps: [
      { descriptionKey: "steps.insert", isColorChangePoint: false },
      { descriptionKey: "steps.yarnOver", isColorChangePoint: false },
      { descriptionKey: "steps.pullThroughAll", isColorChangePoint: true },
    ],
  },
  [StitchType.SC]: {
    type: StitchType.SC,
    nameKey: "types.sc.name",
    steps: [
      { descriptionKey: "steps.insert", isColorChangePoint: false },
      { descriptionKey: "steps.pullThrough", isColorChangePoint: false },
      { descriptionKey: "steps.pullThroughAll", isColorChangePoint: true },
    ],
  },
  [StitchType.HDC]: {
    type: StitchType.HDC,
    nameKey: "types.hdc.name",
    steps: [
      { descriptionKey: "steps.yarnOver", isColorChangePoint: false },
      { descriptionKey: "steps.insert", isColorChangePoint: false },
      { descriptionKey: "steps.pullThrough", isColorChangePoint: false },
      { descriptionKey: "steps.pullThroughAll", isColorChangePoint: true },
    ],
  },
  [StitchType.DC]: {
    type: StitchType.DC,
    nameKey: "types.dc.name",
    steps: [
      { descriptionKey: "steps.yarnOver", isColorChangePoint: false },
      { descriptionKey: "steps.insert", isColorChangePoint: false },
      { descriptionKey: "steps.pullThrough", isColorChangePoint: false },
      { descriptionKey: "steps.pullThrough2", isColorChangePoint: false },
      { descriptionKey: "steps.pullThrough2", isColorChangePoint: true },
    ],
  },
};

export function getStitchDefinition(type: StitchType): StitchDefinition {
  return STITCH_DEFINITIONS[type];
}

export function getAnimationId(
  type: StitchType,
  hasColorChange: boolean,
  special?: "magic_ring" | "increase",
): string {
  if (special) {
    return special;
  }

  const base = type === StitchType.SL_ST ? "sl_st" : type;
  return hasColorChange ? `${base}_color` : base;
}
