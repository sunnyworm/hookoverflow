import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import type { TutorialStep } from "@/shared/types/pattern";
import { getStitchCountForRound } from "@/shared/utils/roundCalculation";

interface StepDescriptionProps {
  step: TutorialStep | null;
}

export function StepDescription({ step }: StepDescriptionProps) {
  const { t } = useTranslation(["tutorial", "stitches"]);

  const description = useMemo(() => {
    if (!step) {
      return "—";
    }

    const stitchName = t(`types.${step.stitchType}.name`, { ns: "stitches" });
    const abbr = t(`types.${step.stitchType}.abbr`, { ns: "stitches" });
    const stitchCount = step.roundNumber > 0 ? getStitchCountForRound(step.roundNumber) : 0;

    return t(step.textInstruction, {
      round: step.roundNumber,
      stitchCount,
      interval: step.roundNumber <= 1 ? stitchCount : step.roundNumber,
      stitchName,
      abbr,
      color: step.color.name,
    });
  }, [step, t]);

  return (
    <div className="rounded-lg border border-gray-200 bg-white p-4">
      <p className="text-sm text-gray-800">{description}</p>
      {step?.colorChange ? (
        <p className="mt-2 text-sm text-blue-700">
          {t("steps.colorChange", {
            fromColor: step.colorChange.fromColor.name,
            toColor: step.colorChange.toColor.name,
          })}
        </p>
      ) : null}
    </div>
  );
}
