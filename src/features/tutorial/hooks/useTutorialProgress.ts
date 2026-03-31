import { useCallback, useEffect, useMemo } from "react";
import type { TutorialProgress } from "@/shared/types/pattern";

interface UseTutorialProgressOptions {
  patternId: string;
  currentStepIndex: number;
  totalSteps: number;
  totalRounds: number;
}

const STORAGE_PREFIX = "crochet_progress_";

export function useTutorialProgress({
  patternId,
  currentStepIndex,
  totalSteps,
  totalRounds,
}: UseTutorialProgressOptions) {
  const storageKey = `${STORAGE_PREFIX}${patternId}`;

  const progress: TutorialProgress = useMemo(
    () => ({
      currentStepIndex,
      totalSteps,
      completedRounds: 0,
      totalRounds,
      percentComplete:
        totalSteps > 0 ? Math.round((currentStepIndex / totalSteps) * 100) : 0,
    }),
    [currentStepIndex, totalRounds, totalSteps],
  );

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(progress));
    } catch {}
  }, [progress, storageKey]);

  const savedStepIndex = useMemo(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) {
        const parsed = JSON.parse(saved) as TutorialProgress;
        return parsed.currentStepIndex;
      }
    } catch {}

    return null;
  }, [storageKey]);

  const clearProgress = useCallback(() => {
    try {
      localStorage.removeItem(storageKey);
    } catch {}
  }, [storageKey]);

  return { progress, savedStepIndex, clearProgress };
}
