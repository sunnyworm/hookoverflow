import { useCallback } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import { usePatternStore } from "@/shared/store/patternStore";
import {
  RadialCanvas,
  ColorPalette,
  RoundSettings,
  TemplateSelector,
} from "@/features/pattern-editor";
import {
  generateTemplatePattern,
  type TemplatePreset,
} from "@/features/pattern-editor/utils/templates";
import type { CellHit } from "@/features/pattern-editor/hooks/useRadialGrid";

export function EditorPage() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const {
    pattern,
    activeColorIndex,
    setStitchColor,
    setRoundCount,
    addColor,
    removeColor,
    updateColor,
    setActiveColorIndex,
    resetPattern,
    loadPattern,
    startTutorial,
  } = usePatternStore();

  const handleCellClick = useCallback(
    (cell: CellHit) => {
      setStitchColor(cell.round, cell.stitchIndex, activeColorIndex);
    },
    [activeColorIndex, setStitchColor],
  );

  const handleStartTutorial = useCallback(() => {
    startTutorial();
    navigate("/tutorial");
  }, [startTutorial, navigate]);

  const handleAddColor = useCallback(() => {
    const defaults = ["#FF6B6B", "#4ECDC4", "#45B7D1"];
    const nextHex = defaults[pattern.palette.colors.length - 1] ?? "#888888";
    addColor(nextHex, `Color ${pattern.palette.colors.length + 1}`);
  }, [addColor, pattern.palette.colors.length]);

  const handleApplyTemplate = useCallback(
    (preset: TemplatePreset) => {
      const templatePattern = generateTemplatePattern(
        preset,
        pattern.rounds.length,
        pattern.palette.colors.length,
      );
      loadPattern(templatePattern);
    },
    [pattern.rounds.length, pattern.palette.colors.length, loadPattern],
  );

  const toggleLanguage = useCallback(() => {
    const next = i18n.language === "zh-TW" ? "en" : "zh-TW";
    i18n.changeLanguage(next);
  }, [i18n]);

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="border-b border-gray-200 bg-white px-4 py-3">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-bold text-gray-900">{t("app.title")}</h1>
          <button
            onClick={toggleLanguage}
            className="rounded px-3 py-1 text-sm text-gray-600 hover:bg-gray-100"
          >
            {i18n.language === "zh-TW" ? "EN" : "中文"}
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-5xl p-4">
        <div className="flex flex-col gap-4 lg:flex-row">
          <div className="flex-1">
            <div className="flex items-center justify-center rounded-lg border border-gray-200 bg-white p-4">
              <RadialCanvas
                pattern={pattern}
                onCellClick={handleCellClick}
                width={500}
                height={500}
              />
            </div>
          </div>

          <div className="w-full space-y-4 lg:w-64">
            <ColorPalette
              colors={pattern.palette.colors}
              activeIndex={activeColorIndex}
              onSelect={setActiveColorIndex}
              onAdd={handleAddColor}
              onRemove={removeColor}
              onUpdate={updateColor}
            />
            <RoundSettings
              roundCount={pattern.rounds.length}
              totalStitches={pattern.metadata.totalStitches}
              hookSize={pattern.metadata.hookSize}
              yarnWeight={pattern.metadata.yarnWeight}
              onRoundCountChange={setRoundCount}
            />
            <TemplateSelector onSelect={handleApplyTemplate} />
          </div>
        </div>

        <div className="mt-4 flex gap-2">
          <button
            onClick={resetPattern}
            className="rounded border border-gray-300 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
          >
            {t("actions.clear")}
          </button>
          <button
            onClick={handleStartTutorial}
            className="rounded bg-blue-600 px-4 py-2 text-sm text-white hover:bg-blue-700"
          >
            {t("app.startTutorial")} ▶
          </button>
        </div>
      </main>
    </div>
  );
}
