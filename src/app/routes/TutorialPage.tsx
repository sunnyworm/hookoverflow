import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";

export function TutorialPage() {
  const { t } = useTranslation();

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <h1 className="text-2xl font-bold">{t("app.tutorial")}</h1>
      <p className="mt-2 text-gray-600">Tutorial will be here.</p>
      <Link
        to="/"
        className="mt-4 inline-block rounded bg-gray-600 px-4 py-2 text-white hover:bg-gray-700"
      >
        {t("app.backToEditor")}
      </Link>
    </div>
  );
}
