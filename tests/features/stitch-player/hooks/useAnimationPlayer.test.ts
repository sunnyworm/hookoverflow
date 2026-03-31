import { describe, it, expect, vi } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { useAnimationPlayer } from "@/features/stitch-player/hooks/useAnimationPlayer";

vi.mock("@/features/stitch-player/animations", () => ({
  getAnimation: (id: string) => {
    if (id === "sc") {
      return {
        id: "sc",
        hasColorChange: false,
        totalDuration: 3.0,
        steps: [
          { descriptionKey: "step1", duration: 1.0, keyframes: [] },
          { descriptionKey: "step2", duration: 1.0, keyframes: [] },
          { descriptionKey: "step3", duration: 1.0, keyframes: [] },
        ],
      };
    }
    return undefined;
  },
}));

describe("useAnimationPlayer", () => {
  it("initializes in idle state with no animation", () => {
    const { result } = renderHook(() => useAnimationPlayer());
    expect(result.current.state).toBe("idle");
    expect(result.current.currentStepIndex).toBe(0);
    expect(result.current.animation).toBeNull();
  });

  it("loads an animation by id", () => {
    const { result } = renderHook(() => useAnimationPlayer());
    act(() => {
      result.current.loadAnimation("sc");
    });
    expect(result.current.animation).not.toBeNull();
    expect(result.current.animation!.id).toBe("sc");
    expect(result.current.state).toBe("paused");
    expect(result.current.currentStepIndex).toBe(0);
    expect(result.current.totalSteps).toBe(3);
  });

  it("returns idle state for invalid animation id", () => {
    const { result } = renderHook(() => useAnimationPlayer());
    act(() => {
      result.current.loadAnimation("invalid");
    });
    expect(result.current.animation).toBeNull();
    expect(result.current.state).toBe("idle");
  });

  it("nextStep advances to next step", () => {
    const { result } = renderHook(() => useAnimationPlayer());
    act(() => result.current.loadAnimation("sc"));
    act(() => result.current.nextStep());
    expect(result.current.currentStepIndex).toBe(1);
  });

  it("nextStep does not go past last step", () => {
    const { result } = renderHook(() => useAnimationPlayer());
    act(() => result.current.loadAnimation("sc"));
    act(() => result.current.nextStep());
    act(() => result.current.nextStep());
    act(() => result.current.nextStep());
    act(() => result.current.nextStep());
    expect(result.current.currentStepIndex).toBe(2);
  });

  it("prevStep goes back", () => {
    const { result } = renderHook(() => useAnimationPlayer());
    act(() => result.current.loadAnimation("sc"));
    act(() => result.current.nextStep());
    act(() => result.current.prevStep());
    expect(result.current.currentStepIndex).toBe(0);
  });

  it("prevStep does not go below 0", () => {
    const { result } = renderHook(() => useAnimationPlayer());
    act(() => result.current.loadAnimation("sc"));
    act(() => result.current.prevStep());
    expect(result.current.currentStepIndex).toBe(0);
  });

  it("play sets state to playing", () => {
    const { result } = renderHook(() => useAnimationPlayer());
    act(() => result.current.loadAnimation("sc"));
    act(() => result.current.play());
    expect(result.current.state).toBe("playing");
  });

  it("pause sets state to paused", () => {
    const { result } = renderHook(() => useAnimationPlayer());
    act(() => result.current.loadAnimation("sc"));
    act(() => result.current.play());
    act(() => result.current.pause());
    expect(result.current.state).toBe("paused");
  });

  it("replay resets to step 0", () => {
    const { result } = renderHook(() => useAnimationPlayer());
    act(() => result.current.loadAnimation("sc"));
    act(() => result.current.nextStep());
    act(() => result.current.nextStep());
    act(() => result.current.replay());
    expect(result.current.currentStepIndex).toBe(0);
    expect(result.current.state).toBe("paused");
  });

  it("setSpeed updates playback speed", () => {
    const { result } = renderHook(() => useAnimationPlayer());
    act(() => result.current.setSpeed(2.0));
    expect(result.current.speed).toBe(2.0);
  });
});
