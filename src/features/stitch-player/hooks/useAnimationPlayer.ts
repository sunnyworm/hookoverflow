import { useState, useCallback } from "react";
import { getAnimation } from "../animations";
import type { StitchAnimation } from "../animations";

export type PlayerState = "idle" | "playing" | "paused";

export function useAnimationPlayer() {
  const [animation, setAnimation] = useState<StitchAnimation | null>(null);
  const [state, setState] = useState<PlayerState>("idle");
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [speed, setSpeed] = useState(1.0);

  const totalSteps = animation?.steps.length ?? 0;

  const loadAnimation = useCallback((id: string) => {
    const anim = getAnimation(id);
    if (anim) {
      setAnimation(anim);
      setCurrentStepIndex(0);
      setState("paused");
      return;
    }

    setAnimation(null);
    setCurrentStepIndex(0);
    setState("idle");
  }, []);

  const play = useCallback(() => {
    if (animation) {
      setState("playing");
    }
  }, [animation]);

  const pause = useCallback(() => {
    setState("paused");
  }, []);

  const nextStep = useCallback(() => {
    setCurrentStepIndex((prev) => Math.min(prev + 1, Math.max(0, totalSteps - 1)));
  }, [totalSteps]);

  const prevStep = useCallback(() => {
    setCurrentStepIndex((prev) => Math.max(0, prev - 1));
  }, []);

  const replay = useCallback(() => {
    setCurrentStepIndex(0);
    setState("paused");
  }, []);

  const currentStep = animation?.steps[currentStepIndex] ?? null;

  return {
    animation,
    state,
    currentStepIndex,
    totalSteps,
    currentStep,
    speed,
    loadAnimation,
    play,
    pause,
    nextStep,
    prevStep,
    replay,
    setSpeed,
  };
}
