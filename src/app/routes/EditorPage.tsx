import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";

export function EditorPage() {
  const { t } = useTranslation();

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <h1 className="text-2xl font-bold">{t("app.editor")}</h1>
      <p className="mt-2 text-gray-600">Pattern editor will be here.</p>
      <Link
        to="/tutorial"
        className="mt-4 inline-block rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
      >
        {t("app.startTutorial")}
      </Link>
    </div>
  );
}
