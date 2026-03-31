import { useTranslation } from "react-i18next";
import { TEMPLATE_PRESETS, type TemplatePreset } from "../utils/templates";

interface TemplateSelectorProps {
  onSelect: (preset: TemplatePreset) => void;
}

export function TemplateSelector({ onSelect }: TemplateSelectorProps) {
  const { t } = useTranslation();

  return (
    <div className="rounded-lg border border-gray-200 bg-white p-3">
      <h4 className="mb-2 text-sm font-semibold text-gray-700">{t("templates.title")}</h4>
      <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
        {TEMPLATE_PRESETS.map((preset) => (
          <button
            key={preset.id}
            onClick={() => onSelect(preset.id)}
            className="rounded border border-gray-200 px-2 py-1.5 text-xs text-gray-700 transition-colors hover:border-blue-300 hover:bg-blue-50"
            title={t(preset.descriptionKey)}
          >
            {t(preset.nameKey)}
          </button>
        ))}
      </div>
    </div>
  );
}
