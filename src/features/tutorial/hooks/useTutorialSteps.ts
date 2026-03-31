import { useMemo } from "react";
import type { PatternDefinition, TutorialStep } from "@/shared/types/pattern";
import { StitchType } from "@/shared/types/pattern";
import { getAnimationId } from "@/shared/constants/stitchDefinitions";
import { detectColorChanges } from "@/shared/utils/colorChange";
import { isIncreasePosition } from "@/shared/utils/roundCalculation";

export function generateTutorialSteps(pattern: PatternDefinition): TutorialStep[] {
  const steps: TutorialStep[] = [];
  const defaultColor = pattern.palette.colors[0]!;
  let globalStitchIndex = 1;

  steps.push({
    roundNumber: 0,
    stitchIndex: -1,
    globalStitchIndex: 0,
    stitchType: StitchType.SC,
    color: defaultColor,
    isIncrease: false,
    textInstruction: "steps.magicRing",
    animationId: "magic_ring",
  });

  for (let roundIndex = 0; roundIndex < pattern.rounds.length; roundIndex += 1) {
    const round = pattern.rounds[roundIndex]!;
    const roundNumber = roundIndex + 1;
    const stitchCount = round.stitches.length;
    const nextRoundFirstColor = pattern.rounds[roundIndex + 1]?.stitches[0]?.colorIndex;
    const colorChanges = detectColorChanges(round.stitches, nextRoundFirstColor);
    const colorChangeMap = new Map(colorChanges.map((change) => [change.stitchIndex, change]));

    steps.push({
      roundNumber,
      stitchIndex: -1,
      globalStitchIndex: 0,
      stitchType: StitchType.SC,
      color: defaultColor,
      isIncrease: false,
      textInstruction: "steps.roundStart",
      animationId: "",
    });

    for (let stitchIndex = 0; stitchIndex < stitchCount; stitchIndex += 1) {
      const stitch = round.stitches[stitchIndex]!;
      const color = pattern.palette.colors[stitch.colorIndex] ?? defaultColor;
      const isIncrease = isIncreasePosition(roundNumber, stitchIndex);
      const colorChange = colorChangeMap.get(stitchIndex);

      const step: TutorialStep = {
        roundNumber,
        stitchIndex,
        globalStitchIndex,
        stitchType: stitch.type,
        color,
        isIncrease,
        textInstruction: isIncrease ? "steps.increase" : "steps.normalStitch",
        animationId: getAnimationId(
          stitch.type,
          Boolean(colorChange),
          isIncrease ? "increase" : undefined,
        ),
      };

      if (colorChange) {
        step.colorChange = {
          fromColor: pattern.palette.colors[colorChange.fromColorIndex] ?? defaultColor,
          toColor: pattern.palette.colors[colorChange.toColorIndex] ?? defaultColor,
          method: "last_pull_through",
        };
      }

      steps.push(step);
      globalStitchIndex += 1;
    }

    steps.push({
      roundNumber,
      stitchIndex: -1,
      globalStitchIndex: 0,
      stitchType: StitchType.SL_ST,
      color: defaultColor,
      isIncrease: false,
      textInstruction:
        round.joinMethod === "spiral"
          ? "steps.roundJoinSpiral"
          : "steps.roundJoinSlipStitch",
      animationId: round.joinMethod === "slip_stitch_join" ? "sl_st" : "",
    });
  }

  steps.push({
    roundNumber: pattern.rounds.length + 1,
    stitchIndex: -1,
    globalStitchIndex: 0,
    stitchType: StitchType.CH,
    color: defaultColor,
    isIncrease: false,
    textInstruction: "steps.finishing",
    animationId: "",
  });

  return steps;
}

export function useTutorialSteps(pattern: PatternDefinition) {
  return useMemo(() => generateTutorialSteps(pattern), [pattern]);
}
