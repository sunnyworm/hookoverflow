import { useTranslation } from "react-i18next";

interface TutorialSettingsProps {
  autoPlay: boolean;
  showText: boolean;
  roundPause: boolean;
  speed: number;
  onAutoPlayChange: (value: boolean) => void;
  onShowTextChange: (value: boolean) => void;
  onRoundPauseChange: (value: boolean) => void;
  onSpeedChange: (speed: number) => void;
}

export function TutorialSettings({
  autoPlay,
  showText,
  roundPause,
  speed,
  onAutoPlayChange,
  onShowTextChange,
  onRoundPauseChange,
  onSpeedChange,
}: TutorialSettingsProps) {
  const { t } = useTranslation("tutorial");

  return (
    <div className="rounded-lg border border-gray-200 bg-white p-4">
      <h3 className="mb-3 text-sm font-semibold text-gray-700">{t("settings.title")}</h3>
      <div className="space-y-3">
        <label className="flex items-center justify-between gap-3 text-sm text-gray-700">
          <span>{t("settings.autoPlay")}</span>
          <input
            type="checkbox"
            checked={autoPlay}
            onChange={(event) => onAutoPlayChange(event.target.checked)}
          />
        </label>
        <label className="flex items-center justify-between gap-3 text-sm text-gray-700">
          <span>{t("settings.showText")}</span>
          <input
            type="checkbox"
            checked={showText}
            onChange={(event) => onShowTextChange(event.target.checked)}
          />
        </label>
        <label className="flex items-center justify-between gap-3 text-sm text-gray-700">
          <span>{t("settings.roundPause")}</span>
          <input
            type="checkbox"
            checked={roundPause}
            onChange={(event) => onRoundPauseChange(event.target.checked)}
          />
        </label>
        <label className="block text-sm text-gray-700">
          <span className="mb-1 block">{t("settings.speedLabel")}</span>
          <select
            value={String(speed)}
            onChange={(event) => onSpeedChange(Number(event.target.value))}
            className="w-full rounded border border-gray-300 px-2 py-1.5 text-sm"
          >
            <option value="0.5">0.5×</option>
            <option value="1">1×</option>
            <option value="2">2×</option>
          </select>
        </label>
      </div>
    </div>
  );
}
