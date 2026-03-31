import { useTranslation } from "react-i18next";

interface StepNavigatorProps {
  currentStep: number;
  totalSteps: number;
  onPrev: () => void;
  onNext: () => void;
}

export function StepNavigator({
  currentStep,
  totalSteps,
  onPrev,
  onNext,
}: StepNavigatorProps) {
  const { t } = useTranslation("tutorial");
  const isFirstStep = currentStep <= 0;
  const isLastStep = totalSteps === 0 || currentStep >= totalSteps - 1;

  return (
    <div className="rounded-lg border border-gray-200 bg-white p-4">
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onPrev}
          disabled={isFirstStep}
          aria-label={t("controls.prevStep")}
          className="rounded border border-gray-300 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
        >
          ◀
        </button>
        <p className="text-sm font-medium text-gray-700">
          {Math.min(currentStep + 1, Math.max(totalSteps, 1))} / {Math.max(totalSteps, 1)}
        </p>
        <button
          type="button"
          onClick={onNext}
          disabled={isLastStep}
          aria-label={t("controls.nextStep")}
          className="rounded border border-gray-300 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
        >
          ▶
        </button>
      </div>
    </div>
  );
}
