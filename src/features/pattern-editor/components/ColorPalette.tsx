import { useTranslation } from "react-i18next";
import type { ColorEntry } from "@/shared/types/pattern";

interface ColorPaletteProps {
  colors: ColorEntry[];
  activeIndex: number;
  onSelect: (index: number) => void;
  onAdd: () => void;
  onRemove: (index: number) => void;
  onUpdate: (index: number, hex: string, name: string) => void;
}

export function ColorPalette({
  colors,
  activeIndex,
  onSelect,
  onAdd,
  onRemove,
  onUpdate,
}: ColorPaletteProps) {
  const { t } = useTranslation();

  return (
    <div className="rounded-lg border border-gray-200 bg-white p-4">
      <h3 className="mb-3 text-sm font-semibold text-gray-700">{t("palette.title")}</h3>
      <div className="space-y-2">
        {colors.map((color) => (
          <div key={color.index} className="flex items-center gap-2">
            <button
              role="button"
              aria-label={`Color ${color.index + 1}: ${color.name}`}
              aria-pressed={activeIndex === color.index}
              className={`h-8 w-8 rounded border-2 ${
                activeIndex === color.index
                  ? "border-blue-500 ring-2 ring-blue-200"
                  : "border-gray-300"
              }`}
              style={{ backgroundColor: color.hex }}
              onClick={() => onSelect(color.index)}
            />
            <input
              type="color"
              value={color.hex}
              onChange={(event) => onUpdate(color.index, event.target.value, color.name)}
              className="h-6 w-6 cursor-pointer"
              aria-label={`Pick color for ${color.name}`}
            />
            <input
              type="text"
              value={color.name}
              onChange={(event) => onUpdate(color.index, color.hex, event.target.value)}
              className="flex-1 rounded border border-gray-200 px-2 py-1 text-sm"
              aria-label={`Name for color ${color.index + 1}`}
            />
            {colors.length > 1 && (
              <button
                onClick={() => onRemove(color.index)}
                className="text-xs text-red-500 hover:text-red-700"
                aria-label={`Remove ${color.name}`}
              >
                {t("palette.removeColor")}
              </button>
            )}
          </div>
        ))}
      </div>
      <button
        onClick={onAdd}
        disabled={colors.length >= 3}
        className="mt-3 w-full rounded border border-dashed border-gray-300 py-1.5 text-sm text-gray-600 hover:border-gray-400 hover:text-gray-800 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {t("palette.addColor")}
      </button>
    </div>
  );
}
