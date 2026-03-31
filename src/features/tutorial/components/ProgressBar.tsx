import { useTranslation } from "react-i18next";

interface ProgressBarProps {
  currentStep: number;
  totalSteps: number;
  completedRounds: number;
  totalRounds: number;
}

export function ProgressBar({
  currentStep,
  totalSteps,
  completedRounds,
  totalRounds,
}: ProgressBarProps) {
  const { t } = useTranslation("tutorial");
  const percent = totalSteps > 0 ? Math.round((currentStep / totalSteps) * 100) : 0;

  return (
    <div className="rounded-lg border border-gray-200 bg-white p-4">
      <div className="flex items-center justify-between gap-4 text-sm text-gray-600">
        <span>{t("progress.percentDone", { percent })}</span>
        <span>
          {t("progress.round", {
            current: completedRounds,
            total: totalRounds,
          })}
        </span>
      </div>
      <div className="mt-3 h-2 overflow-hidden rounded-full bg-gray-200">
        <div
          data-testid="progress-fill"
          className="h-full rounded-full bg-blue-500 transition-[width] duration-200"
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}
