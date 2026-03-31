import { useCallback } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import { TutorialView } from "@/features/tutorial";
import { usePatternStore } from "@/shared/store/patternStore";

export function TutorialPage() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const exitTutorial = usePatternStore((state) => state.exitTutorial);

  const handleBack = useCallback(() => {
    exitTutorial();
    navigate("/");
  }, [exitTutorial, navigate]);

  const toggleLanguage = useCallback(() => {
    const next = i18n.language === "zh-TW" ? "en" : "zh-TW";
    i18n.changeLanguage(next);
  }, [i18n]);

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="border-b border-gray-200 bg-white px-4 py-3">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-bold text-gray-900">{t("app.tutorial")}</h1>
          <div className="flex items-center gap-2">
            <button
              onClick={toggleLanguage}
              className="rounded px-3 py-1 text-sm text-gray-600 hover:bg-gray-100"
            >
              {i18n.language === "zh-TW" ? "EN" : "中文"}
            </button>
            <button
              onClick={handleBack}
              className="rounded px-3 py-1.5 text-sm text-gray-600 hover:bg-gray-100"
            >
              ◀ {t("app.backToEditor")}
            </button>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl p-4">
        <TutorialView />
      </main>
    </div>
  );
}
