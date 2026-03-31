import { beforeEach, describe, expect, it, vi } from "vitest";
import { act, renderHook } from "@testing-library/react";
import { useTutorialProgress } from "@/features/tutorial/hooks/useTutorialProgress";

const mockStorage: Record<string, string> = {};

beforeEach(() => {
  vi.restoreAllMocks();

  vi.spyOn(Storage.prototype, "getItem").mockImplementation(
    (key: string) => mockStorage[key] ?? null,
  );
  vi.spyOn(Storage.prototype, "setItem").mockImplementation(
    (key: string, value: string) => {
      mockStorage[key] = value;
    },
  );
  vi.spyOn(Storage.prototype, "removeItem").mockImplementation((key: string) => {
    delete mockStorage[key];
  });

  for (const key of Object.keys(mockStorage)) {
    delete mockStorage[key];
  }
});

describe("useTutorialProgress", () => {
  it("calculates correct progress", () => {
    const { result } = renderHook(() =>
      useTutorialProgress({
        patternId: "test-1",
        currentStepIndex: 5,
        totalSteps: 20,
        totalRounds: 6,
      }),
    );

    expect(result.current.progress.currentStepIndex).toBe(5);
    expect(result.current.progress.totalSteps).toBe(20);
    expect(result.current.progress.percentComplete).toBe(25);
  });

  it("saves progress to localStorage", () => {
    renderHook(() =>
      useTutorialProgress({
        patternId: "test-1",
        currentStepIndex: 10,
        totalSteps: 20,
        totalRounds: 6,
      }),
    );

    expect(mockStorage["crochet_progress_test-1"]).toBeDefined();
    const saved = JSON.parse(mockStorage["crochet_progress_test-1"]!);
    expect(saved.currentStepIndex).toBe(10);
  });

  it("loads saved progress on mount", () => {
    mockStorage["crochet_progress_test-2"] = JSON.stringify({
      currentStepIndex: 7,
      totalSteps: 20,
      completedRounds: 2,
      totalRounds: 6,
      percentComplete: 35,
    });

    const { result } = renderHook(() =>
      useTutorialProgress({
        patternId: "test-2",
        currentStepIndex: 0,
        totalSteps: 20,
        totalRounds: 6,
      }),
    );

    expect(result.current.savedStepIndex).toBe(7);
  });

  it("clearProgress removes from localStorage", () => {
    mockStorage["crochet_progress_test-3"] = JSON.stringify({ currentStepIndex: 5 });

    const { result } = renderHook(() =>
      useTutorialProgress({
        patternId: "test-3",
        currentStepIndex: 0,
        totalSteps: 20,
        totalRounds: 6,
      }),
    );

    act(() => result.current.clearProgress());

    expect(mockStorage["crochet_progress_test-3"]).toBeUndefined();
  });
});
