import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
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
  const { t } = useTranslation("common");
  const pattern = usePatternStore((state) => state.pattern);
  const currentStepIndex = usePatternStore((state) => state.currentStepIndex);
  const goToStep = usePatternStore((state) => state.goToStep);
  const steps = useTutorialSteps(pattern);
  const player = useAnimationPlayer();
  const [stepProgress, setStepProgress] = useState(0);
  const stepProgressRef = useRef(0);
  const [autoPlay, setAutoPlay] = useState(true);
  const [showText, setShowText] = useState(true);
  const [roundPause, setRoundPause] = useState(true);
  const [mobileTab, setMobileTab] = useState<"pattern" | "3d" | "instructions">("3d");
  const restoredRef = useRef(false);
  const lastPatternIdRef = useRef(pattern.id);

  const clampedStepIndex = useMemo(
    () => Math.max(0, Math.min(currentStepIndex, Math.max(steps.length - 1, 0))),
    [currentStepIndex, steps.length],
  );
  const currentStep = steps[clampedStepIndex] ?? null;

  const { savedStepIndex } = useTutorialProgress({
    patternId: pattern.id,
    currentStepIndex: clampedStepIndex,
    totalSteps: steps.length,
    totalRounds: pattern.rounds.length,
  });

  // Reset restore guard when pattern changes
  useEffect(() => {
    if (lastPatternIdRef.current !== pattern.id) {
      lastPatternIdRef.current = pattern.id;
      restoredRef.current = false;
    }
  }, [pattern.id]);

  useEffect(() => {
    if (restoredRef.current || savedStepIndex === null || steps.length === 0) {
      return;
    }

    restoredRef.current = true;
    goToStep(Math.max(0, Math.min(savedStepIndex, steps.length - 1)));
  }, [goToStep, savedStepIndex, steps.length]);

  useEffect(() => {
    setStepProgress(0);
    stepProgressRef.current = 0;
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
    const startedAt = performance.now() - stepProgressRef.current * durationMs;
    let frameId = 0;

    const advance = (timestamp: number) => {
      const nextProgress = Math.min(1, (timestamp - startedAt) / durationMs);
      stepProgressRef.current = nextProgress;
      setStepProgress(nextProgress);

      if (nextProgress >= 1) {
        if (player.currentStepIndex < player.totalSteps - 1) {
          stepProgressRef.current = 0;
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
  ]);

  const handlePrev = useCallback(() => {
    stepProgressRef.current = 0;
    setStepProgress(0);
    goToStep(clampedStepIndex - 1);
  }, [clampedStepIndex, goToStep]);

  const handleNext = useCallback(() => {
    stepProgressRef.current = 0;
    setStepProgress(0);
    goToStep(clampedStepIndex + 1);
  }, [clampedStepIndex, goToStep]);

  const handleReplay = useCallback(() => {
    stepProgressRef.current = 0;
    setStepProgress(0);
    player.replay();
  }, [player]);

  const handlePrevAnimationStep = useCallback(() => {
    stepProgressRef.current = 0;
    setStepProgress(0);
    player.prevStep();
  }, [player]);

  const handleNextAnimationStep = useCallback(() => {
    stepProgressRef.current = 0;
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
    <>
      {/* Desktop Layout */}
      <div className="hidden md:flex flex-col gap-4 lg:flex-row">
        {/* Left: Pattern grid */}
        <div className="lg:w-1/3 space-y-4">
          <div className="flex items-center justify-center rounded-lg border border-gray-200 bg-white p-4">
            <RadialCanvas
              pattern={pattern}
              onCellClick={handleCanvasClick}
              highlightCell={highlightCell}
              width={500}
              height={500}
            />
          </div>
          <ProgressBar
            currentStep={clampedStepIndex}
            totalSteps={steps.length}
            completedRounds={completedRounds}
            totalRounds={pattern.rounds.length}
          />
        </div>
        
        {/* Center: 3D player */}
        <div className="flex-1 space-y-4">
          <div className="overflow-hidden rounded-lg border border-gray-200 bg-white">
            <StitchScene
              step={player.currentStep}
              stepProgress={stepProgress}
              yarnColor={yarnColorA}
              yarnBColor={yarnColorB}
              className="h-[500px] w-full"
            />
          </div>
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
        </div>
        
        {/* Right: Step info + controls */}
        <div className="space-y-4 lg:w-1/4">
          {showText && currentStep && <StepDescription step={currentStep} />}
          <StepNavigator
            currentStep={clampedStepIndex}
            totalSteps={steps.length}
            onPrev={handlePrev}
            onNext={handleNext}
          />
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
        </div>
      </div>

      {/* Mobile Layout */}
      <div className="md:hidden flex flex-col pb-16">
        <div className="p-2 space-y-4">
          {mobileTab === "pattern" && (
            <>
              <div className="flex items-center justify-center rounded-lg border border-gray-200 bg-white p-4">
                <RadialCanvas
                  pattern={pattern}
                  onCellClick={handleCanvasClick}
                  highlightCell={highlightCell}
                  width={500}
                  height={500}
                />
              </div>
              <ProgressBar
                currentStep={clampedStepIndex}
                totalSteps={steps.length}
                completedRounds={completedRounds}
                totalRounds={pattern.rounds.length}
              />
            </>
          )}
          {mobileTab === "3d" && (
            <>
              <div className="overflow-hidden rounded-lg border border-gray-200 bg-white">
                <StitchScene
                  step={player.currentStep}
                  stepProgress={stepProgress}
                  yarnColor={yarnColorA}
                  yarnBColor={yarnColorB}
                  className="h-[300px] w-full"
                />
              </div>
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
            </>
          )}
          {mobileTab === "instructions" && (
            <>
              {currentStep && <StepDescription step={currentStep} />}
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
            </>
          )}
        </div>
        
        {/* Step navigator always visible */}
        <div className="px-2 py-1">
          <StepNavigator
            currentStep={clampedStepIndex}
            totalSteps={steps.length}
            onPrev={handlePrev}
            onNext={handleNext}
          />
        </div>
        
        {/* Fixed bottom tab bar */}
        <div className="fixed bottom-0 left-0 right-0 flex border-t border-gray-200 bg-white">
          <button
            type="button"
            onClick={() => setMobileTab("pattern")}
            className={`flex-1 py-3 text-center text-xs font-medium ${mobileTab === "pattern" ? "border-t-2 border-blue-600 text-blue-600" : "text-gray-500"}`}
          >
            🧶 {t("tabs.pattern")}
          </button>
          <button
            type="button"
            onClick={() => setMobileTab("3d")}
            className={`flex-1 py-3 text-center text-xs font-medium ${mobileTab === "3d" ? "border-t-2 border-blue-600 text-blue-600" : "text-gray-500"}`}
          >
            🎬 {t("tabs.3d")}
          </button>
          <button
            type="button"
            onClick={() => setMobileTab("instructions")}
            className={`flex-1 py-3 text-center text-xs font-medium ${mobileTab === "instructions" ? "border-t-2 border-blue-600 text-blue-600" : "text-gray-500"}`}
          >
            📖 {t("tabs.instructions")}
          </button>
        </div>
      </div>
    </>
  );
}
