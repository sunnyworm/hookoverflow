import { describe, it, expect, beforeEach } from "vitest";
import { usePatternStore } from "@/shared/store/patternStore";

describe("patternStore", () => {
  beforeEach(() => {
    usePatternStore.setState(usePatternStore.getInitialState());
  });

  describe("pattern management", () => {
    it("initializes with a default 6-round pattern", () => {
      const state = usePatternStore.getState();
      expect(state.pattern.rounds).toHaveLength(6);
      expect(state.pattern.shape).toBe("circle");
    });

    it("setRoundCount updates rounds and recalculates", () => {
      usePatternStore.getState().setRoundCount(3);
      const state = usePatternStore.getState();
      expect(state.pattern.rounds).toHaveLength(3);
      expect(state.pattern.metadata.totalRounds).toBe(3);
      expect(state.pattern.metadata.totalStitches).toBe(36);
    });

    it("setRoundCount preserves existing stitch colors when shrinking", () => {
      usePatternStore.getState().setStitchColor(1, 0, 1);
      usePatternStore.getState().setRoundCount(3);
      const state = usePatternStore.getState();
      expect(state.pattern.rounds[0]!.stitches[0]!.colorIndex).toBe(1);
    });

    it("setRoundCount preserves existing stitch colors when growing", () => {
      usePatternStore.getState().setStitchColor(1, 0, 2);
      usePatternStore.getState().setRoundCount(8);
      const state = usePatternStore.getState();
      expect(state.pattern.rounds[0]!.stitches[0]!.colorIndex).toBe(2);
      expect(state.pattern.rounds).toHaveLength(8);
    });
  });

  describe("stitch color", () => {
    it("setStitchColor updates a specific stitch", () => {
      usePatternStore.getState().setStitchColor(1, 2, 1);
      const state = usePatternStore.getState();
      expect(state.pattern.rounds[0]!.stitches[2]!.colorIndex).toBe(1);
    });

    it("setStitchColor does nothing for out-of-bounds round", () => {
      usePatternStore.getState().setStitchColor(99, 0, 1);
      const state = usePatternStore.getState();
      expect(state.pattern.rounds).toHaveLength(6);
    });
  });

  describe("palette", () => {
    it("addColor adds a new color to palette", () => {
      usePatternStore.getState().addColor("#FF0000", "Red");
      const state = usePatternStore.getState();
      expect(state.pattern.palette.colors).toHaveLength(2);
      expect(state.pattern.palette.colors[1]!.hex).toBe("#FF0000");
    });

    it("addColor caps at 3 colors", () => {
      usePatternStore.getState().addColor("#FF0000", "Red");
      usePatternStore.getState().addColor("#0000FF", "Blue");
      usePatternStore.getState().addColor("#00FF00", "Green");
      const state = usePatternStore.getState();
      expect(state.pattern.palette.colors).toHaveLength(3);
    });

    it("removeColor removes a color and resets stitches using it", () => {
      usePatternStore.getState().addColor("#FF0000", "Red");
      usePatternStore.getState().setStitchColor(1, 0, 1);
      usePatternStore.getState().removeColor(1);
      const state = usePatternStore.getState();
      expect(state.pattern.palette.colors).toHaveLength(1);
      expect(state.pattern.rounds[0]!.stitches[0]!.colorIndex).toBe(0);
    });

    it("updateColor changes hex and name", () => {
      usePatternStore.getState().updateColor(0, "#000000", "Black");
      const state = usePatternStore.getState();
      expect(state.pattern.palette.colors[0]!.hex).toBe("#000000");
      expect(state.pattern.palette.colors[0]!.name).toBe("Black");
    });
  });

  describe("active color", () => {
    it("defaults activeColorIndex to 0", () => {
      expect(usePatternStore.getState().activeColorIndex).toBe(0);
    });

    it("setActiveColorIndex updates active color", () => {
      usePatternStore.getState().addColor("#FF0000", "Red");
      usePatternStore.getState().setActiveColorIndex(1);
      expect(usePatternStore.getState().activeColorIndex).toBe(1);
    });
  });

  describe("tutorial state", () => {
    it("starts in editor mode", () => {
      expect(usePatternStore.getState().mode).toBe("editor");
    });

    it("startTutorial switches to tutorial mode", () => {
      usePatternStore.getState().startTutorial();
      expect(usePatternStore.getState().mode).toBe("tutorial");
      expect(usePatternStore.getState().currentStepIndex).toBe(0);
    });

    it("exitTutorial returns to editor mode", () => {
      usePatternStore.getState().startTutorial();
      usePatternStore.getState().exitTutorial();
      expect(usePatternStore.getState().mode).toBe("editor");
    });

    it("nextStep increments currentStepIndex", () => {
      usePatternStore.getState().startTutorial();
      usePatternStore.getState().nextStep();
      expect(usePatternStore.getState().currentStepIndex).toBe(1);
    });

    it("prevStep decrements currentStepIndex", () => {
      usePatternStore.getState().startTutorial();
      usePatternStore.getState().nextStep();
      usePatternStore.getState().nextStep();
      usePatternStore.getState().prevStep();
      expect(usePatternStore.getState().currentStepIndex).toBe(1);
    });

    it("prevStep does not go below 0", () => {
      usePatternStore.getState().startTutorial();
      usePatternStore.getState().prevStep();
      expect(usePatternStore.getState().currentStepIndex).toBe(0);
    });

    it("goToStep sets a specific step index", () => {
      usePatternStore.getState().startTutorial();
      usePatternStore.getState().goToStep(5);
      expect(usePatternStore.getState().currentStepIndex).toBe(5);
    });
  });
});
