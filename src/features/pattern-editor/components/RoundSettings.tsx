import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import type { ChangeEvent } from "react";

interface RoundSettingsProps {
  roundCount: number;
  totalStitches: number;
  hookSize: string;
  yarnWeight: string;
  onRoundCountChange: (count: number) => void;
}

export function RoundSettings({
  roundCount,
  totalStitches,
  hookSize,
  yarnWeight,
  onRoundCountChange,
}: RoundSettingsProps) {
  const { t } = useTranslation();
  const [inputValue, setInputValue] = useState(String(roundCount));

  useEffect(() => {
    setInputValue(String(roundCount));
  }, [roundCount]);

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const nextValue = event.target.value;
    setInputValue(nextValue);

    const value = parseInt(nextValue, 10);
    if (Number.isNaN(value)) {
      return;
    }

    onRoundCountChange(Math.max(1, Math.min(20, value)));
  };

  return (
    <div className="rounded-lg border border-gray-200 bg-white p-4">
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <label htmlFor="round-count" className="text-sm font-medium text-gray-700">
            {t("settings.rounds")}
          </label>
          <input
            id="round-count"
            type="number"
            min={1}
            max={20}
            value={inputValue}
            onChange={handleChange}
            className="w-16 rounded border border-gray-300 px-2 py-1 text-right text-sm"
          />
        </div>
        <div className="flex items-center justify-between">
          <span className="text-sm text-gray-600">{t("settings.totalStitches")}</span>
          <span className="text-sm font-medium">{totalStitches}</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-sm text-gray-600">{t("settings.hookSize")}</span>
          <span className="text-sm font-medium">{hookSize}</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-sm text-gray-600">{t("settings.yarnWeight")}</span>
          <span className="text-sm font-medium">{yarnWeight}</span>
        </div>
      </div>
    </div>
  );
}
