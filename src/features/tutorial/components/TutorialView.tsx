import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { RadialCanvas } from "@/features/pattern-editor";
import type { CellHit } from "@/features/pattern-editor/hooks/useRadialGrid";
import {
  PlaybackControls,
  StitchScene,
  useAnimationPlayer,
} from "@/features/stitch-player";
import { usePatternStore } from "@/shared/store/patternStore";
import { ProgressBar } from "./ProgressBar";
import { StepDescription } from "./StepDescription";
import { StepNavigator } from "./StepNavigator";
import { TutorialSettings } from "./TutorialSettings";
import { useTutorialProgress } from "../hooks/useTutorialProgress";
import { useTutorialSteps } from "../hooks/useTutorialSteps";

export function TutorialView() {
  const pattern = usePatternStore((state) => state.pattern);
  const currentStepIndex = usePatternStore((state) => state.currentStepIndex);
  const goToStep = usePatternStore((state) => state.goToStep);
  const steps = useTutorialSteps(pattern);
  const player = useAnimationPlayer();
  const [stepProgress, setStepProgress] = useState(0);
  const [autoPlay, setAutoPlay] = useState(true);
  const [showText, setShowText] = useState(true);
  const [roundPause, setRoundPause] = useState(true);
  const restoredRef = useRef(false);

  const clampedStepIndex = useMemo(
    () => Math.max(0, Math.min(currentStepIndex, Math.max(steps.length - 1, 0))),
    [currentStepIndex, steps.length],
  );
  const currentStep = steps[clampedStepIndex] ?? null;

  const { savedStepIndex, clearProgress } = useTutorialProgress({
    patternId: pattern.id,
    currentStepIndex: clampedStepIndex,
    totalSteps: steps.length,
    totalRounds: pattern.rounds.length,
  });

  useEffect(() => {
    if (restoredRef.current || savedStepIndex === null || steps.length === 0) {
      return;
    }

    restoredRef.current = true;
    goToStep(Math.max(0, Math.min(savedStepIndex, steps.length - 1)));
  }, [goToStep, savedStepIndex, steps.length]);

  useEffect(() => {
    setStepProgress(0);
    player.loadAnimation(currentStep?.animationId ?? "");
  }, [currentStep?.animationId, player.loadAnimation]);

  useEffect(() => {
    const shouldPauseAtRoundStart =
      currentStep !== null &&
      currentStep.roundNumber > 0 &&
      currentStep.stitchIndex === -1;

    if (!player.animation) {
      return;
    }

    if (autoPlay && !(roundPause && shouldPauseAtRoundStart)) {
      player.play();
      return;
    }

    player.pause();
  }, [autoPlay, currentStep, player.animation, player.pause, player.play, roundPause]);

  useEffect(() => {
    if (player.state !== "playing" || !player.currentStep) {
      return;
    }

    const durationMs = Math.max(1, (player.currentStep.duration * 1000) / player.speed);
    const startedAt = performance.now() - stepProgress * durationMs;
    let frameId = 0;

    const advance = (timestamp: number) => {
      const nextProgress = Math.min(1, (timestamp - startedAt) / durationMs);
      setStepProgress(nextProgress);

      if (nextProgress >= 1) {
        if (player.currentStepIndex < player.totalSteps - 1) {
          setStepProgress(0);
          player.nextStep();
          return;
        }

        player.pause();
        return;
      }

      frameId = requestAnimationFrame(advance);
    };

    frameId = requestAnimationFrame(advance);
    return () => cancelAnimationFrame(frameId);
  }, [
    player.currentStep,
    player.currentStepIndex,
    player.nextStep,
    player.pause,
    player.speed,
    player.state,
    player.totalSteps,
    stepProgress,
  ]);

  const handlePrev = useCallback(() => {
    setStepProgress(0);
    goToStep(clampedStepIndex - 1);
  }, [clampedStepIndex, goToStep]);

  const handleNext = useCallback(() => {
    setStepProgress(0);
    goToStep(clampedStepIndex + 1);
  }, [clampedStepIndex, goToStep]);

  const handleReplay = useCallback(() => {
    setStepProgress(0);
    player.replay();
  }, [player]);

  const handlePrevAnimationStep = useCallback(() => {
    setStepProgress(0);
    player.prevStep();
  }, [player]);

  const handleNextAnimationStep = useCallback(() => {
    setStepProgress(0);
    player.nextStep();
  }, [player]);

  const handleCanvasClick = useCallback((_cell: CellHit) => {}, []);

  const highlightCell = useMemo<CellHit | null>(() => {
    if (!currentStep || currentStep.stitchIndex < 0) {
      return null;
    }

    return {
      round: currentStep.roundNumber,
      stitchIndex: currentStep.stitchIndex,
    };
  }, [currentStep]);

  const yarnColorA = currentStep?.color.hex ?? pattern.palette.colors[0]?.hex ?? "#ef4444";
  const yarnColorB =
    currentStep?.colorChange?.toColor.hex ?? pattern.palette.colors[1]?.hex ?? yarnColorA;
  const completedRounds = Math.max(
    0,
    Math.min(pattern.rounds.length, (currentStep?.roundNumber ?? 1) - 1),
  );

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <div className="space-y-4">
        <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <div className="flex items-center justify-center rounded-lg border border-gray-200 bg-white p-4">
            <RadialCanvas
              pattern={pattern}
              onCellClick={handleCanvasClick}
              highlightCell={highlightCell}
              width={500}
              height={500}
            />
          </div>
          <div className="overflow-hidden rounded-lg border border-gray-200 bg-white">
            <StitchScene
              step={player.currentStep}
              stepProgress={stepProgress}
              yarnColor={yarnColorA}
              yarnBColor={yarnColorB}
              className="h-[500px]"
            />
          </div>
        </div>

        <ProgressBar
          currentStep={clampedStepIndex}
          totalSteps={steps.length}
          completedRounds={completedRounds}
          totalRounds={pattern.rounds.length}
        />

        <StepNavigator
          currentStep={clampedStepIndex}
          totalSteps={steps.length}
          onPrev={handlePrev}
          onNext={handleNext}
        />

        <PlaybackControls
          stepDescriptionKey={currentStep?.textInstruction ?? null}
          currentStepIndex={player.currentStepIndex}
          totalSteps={player.totalSteps}
          state={player.state}
          speed={player.speed}
          onPrevStep={handlePrevAnimationStep}
          onNextStep={handleNextAnimationStep}
          onPlayPause={player.state === "playing" ? player.pause : player.play}
          onReplay={handleReplay}
          onSpeedChange={player.setSpeed}
        />

        {showText ? <StepDescription step={currentStep} /> : null}
      </div>

      <div className="space-y-4">
        <TutorialSettings
          autoPlay={autoPlay}
          showText={showText}
          roundPause={roundPause}
          speed={player.speed}
          onAutoPlayChange={setAutoPlay}
          onShowTextChange={setShowText}
          onRoundPauseChange={setRoundPause}
          onSpeedChange={player.setSpeed}
        />

        <button
          type="button"
          onClick={clearProgress}
          className="w-full rounded border border-gray-300 bg-white px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
        >
          Clear saved progress
        </button>
      </div>
    </div>
  );
}
