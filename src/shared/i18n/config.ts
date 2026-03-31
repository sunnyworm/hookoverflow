import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import LanguageDetector from "i18next-browser-languagedetector";

import enCommon from "./en/common.json";
import enStitches from "./en/stitches.json";
import enTutorial from "./en/tutorial.json";
import zhTWCommon from "./zh-TW/common.json";
import zhTWStitches from "./zh-TW/stitches.json";
import zhTWTutorial from "./zh-TW/tutorial.json";

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources: {
      en: {
        common: enCommon,
        stitches: enStitches,
        tutorial: enTutorial,
      },
      "zh-TW": {
        common: zhTWCommon,
        stitches: zhTWStitches,
        tutorial: zhTWTutorial,
      },
    },
    fallbackLng: "en",
    defaultNS: "common",
    ns: ["common", "stitches", "tutorial"],
    interpolation: {
      escapeValue: false,
    },
    detection: {
      order: ["navigator", "htmlTag"],
    },
  });

export default i18n;
