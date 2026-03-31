import type { ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";
import { generateTutorialSteps } from "@/features/tutorial/hooks/useTutorialSteps";
import { usePatternStore } from "@/shared/store/patternStore";
import { createDefaultPattern } from "@/shared/types/pattern";

vi.mock("@react-three/fiber", () => ({
  Canvas: ({ children }: { children: ReactNode }) => <div>{children}</div>,
  useFrame: vi.fn(),
}));

vi.mock("@react-three/drei", () => ({
  OrbitControls: () => null,
  PerspectiveCamera: () => null,
}));

describe("Tutorial flow integration", () => {
  it("generates valid steps for a 2-color pattern", () => {
    const pattern = createDefaultPattern(3);
    pattern.palette.colors.push({ index: 1, name: "Blue", hex: "#0000FF" });

    for (let index = 0; index < pattern.rounds[1]!.stitches.length; index += 1) {
      pattern.rounds[1]!.stitches[index]!.colorIndex = index % 2;
    }

    const steps = generateTutorialSteps(pattern);

    expect(steps.length).toBeGreaterThan(0);
    expect(steps[0]!.animationId).toBe("magic_ring");
    expect(steps[steps.length - 1]!.textInstruction).toContain("finishing");

    const round2ColorChanges = steps.filter(
      (step) => step.roundNumber === 2 && step.colorChange,
    );
    expect(round2ColorChanges.length).toBeGreaterThan(0);
  });

  it("store transitions work correctly", () => {
    const store = usePatternStore;
    store.setState(store.getInitialState());

    expect(store.getState().mode).toBe("editor");

    store.getState().setStitchColor(1, 0, 0);
    expect(store.getState().pattern.rounds[0]!.stitches[0]!.colorIndex).toBe(0);

    store.getState().startTutorial();
    expect(store.getState().mode).toBe("tutorial");
    expect(store.getState().currentStepIndex).toBe(0);

    store.getState().nextStep();
    expect(store.getState().currentStepIndex).toBe(1);

    store.getState().exitTutorial();
    expect(store.getState().mode).toBe("editor");
  });
});
