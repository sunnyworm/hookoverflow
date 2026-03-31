import { describe, it, expect } from "vitest";
import { generateTutorialSteps } from "@/features/tutorial/hooks/useTutorialSteps";
import { createDefaultPattern } from "@/shared/types/pattern";

describe("generateTutorialSteps", () => {
  it("starts with magic ring step", () => {
    const pattern = createDefaultPattern(2);
    const steps = generateTutorialSteps(pattern);
    expect(steps[0]!.animationId).toBe("magic_ring");
    expect(steps[0]!.roundNumber).toBe(0);
  });

  it("generates correct number of steps for a simple pattern", () => {
    const pattern = createDefaultPattern(2);
    const steps = generateTutorialSteps(pattern);
    expect(steps.length).toBe(24);
  });

  it("marks increase positions correctly in round 2", () => {
    const pattern = createDefaultPattern(2);
    const steps = generateTutorialSteps(pattern);
    const round2Stitches = steps.filter(
      (s) => s.roundNumber === 2 && s.stitchIndex >= 0,
    );
    const increaseSteps = round2Stitches.filter((s) => s.isIncrease);
    expect(increaseSteps).toHaveLength(6);
  });

  it("detects color changes and sets correct animationId", () => {
    const pattern = createDefaultPattern(1);
    pattern.palette.colors.push({ index: 1, name: "Blue", hex: "#0000FF" });
    pattern.rounds[0]!.stitches[3]!.colorIndex = 1;

    const steps = generateTutorialSteps(pattern);
    const stitchSteps = steps.filter(
      (s) => s.roundNumber === 1 && s.stitchIndex >= 0,
    );
    const stitch2 = stitchSteps.find((s) => s.stitchIndex === 2);
    expect(stitch2!.colorChange).toBeDefined();
    expect(stitch2!.animationId).toBe("sc_color");
  });

  it("ends with a finishing step", () => {
    const pattern = createDefaultPattern(1);
    const steps = generateTutorialSteps(pattern);
    const lastStep = steps[steps.length - 1]!;
    expect(lastStep.textInstruction).toContain("finishing");
  });

  it("globalStitchIndex increments continuously across rounds", () => {
    const pattern = createDefaultPattern(2);
    const steps = generateTutorialSteps(pattern);
    const stitchSteps = steps.filter((s) => s.stitchIndex >= 0);
    for (let i = 1; i < stitchSteps.length; i++) {
      expect(stitchSteps[i]!.globalStitchIndex).toBeGreaterThan(
        stitchSteps[i - 1]!.globalStitchIndex,
      );
    }
  });
});
