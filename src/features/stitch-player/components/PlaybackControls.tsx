import { useTranslation } from "react-i18next";
import type { PlayerState } from "../hooks/useAnimationPlayer";

interface PlaybackControlsProps {
  stepDescriptionKey: string | null;
  currentStepIndex: number;
  totalSteps: number;
  state: PlayerState;
  speed: number;
  onPrevStep: () => void;
  onNextStep: () => void;
  onPlayPause: () => void;
  onReplay: () => void;
  onSpeedChange: (speed: number) => void;
}

export function PlaybackControls({
  stepDescriptionKey,
  currentStepIndex,
  totalSteps,
  state,
  speed,
  onPrevStep,
  onNextStep,
  onPlayPause,
  onReplay,
  onSpeedChange,
}: PlaybackControlsProps) {
  const { t } = useTranslation("tutorial");
  const currentStep = totalSteps === 0 ? 0 : currentStepIndex + 1;
  const progressPercent = totalSteps <= 1 ? 0 : (currentStepIndex / (totalSteps - 1)) * 100;
  const isPlaying = state === "playing";

  return (
    <div className="rounded-lg border border-gray-200 bg-white p-4">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-wide text-gray-500">
            {t("progress.stitch", { current: currentStep, total: Math.max(totalSteps, 1) })}
          </p>
          <p className="mt-1 text-sm font-medium text-gray-900">
            {stepDescriptionKey ? t(stepDescriptionKey) : "—"}
          </p>
        </div>
        <label className="flex items-center gap-2 text-sm text-gray-600">
          <span>{t("controls.speed")}</span>
          <select
            value={String(speed)}
            onChange={(event) => onSpeedChange(Number(event.target.value))}
            className="rounded border border-gray-300 px-2 py-1 text-sm"
          >
            <option value="0.5">0.5x</option>
            <option value="1">1x</option>
            <option value="2">2x</option>
          </select>
        </label>
      </div>

      <div className="mt-4 h-2 overflow-hidden rounded-full bg-gray-200">
        <div
          className="h-full rounded-full bg-blue-500 transition-[width] duration-200"
          style={{ width: `${progressPercent}%` }}
        />
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={onPrevStep}
          aria-label={t("controls.prevStep")}
          className="rounded border border-gray-300 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50"
        >
          ◀
        </button>
        <button
          type="button"
          onClick={onPlayPause}
          aria-label={t(isPlaying ? "controls.pause" : "controls.play")}
          className="rounded bg-blue-600 px-3 py-2 text-sm text-white hover:bg-blue-700"
        >
          {isPlaying ? "❚❚" : "▶"}
        </button>
        <button
          type="button"
          onClick={onNextStep}
          aria-label={t("controls.nextStep")}
          className="rounded border border-gray-300 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50"
        >
          ▶
        </button>
        <button
          type="button"
          onClick={onReplay}
          aria-label={t("controls.replay")}
          className="rounded border border-gray-300 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50"
        >
          ↺
        </button>
      </div>
    </div>
  );
}
