import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import * as Localization from "expo-localization";

import en from "../locales/en.json";
import ny from "../locales/ny.json";

const resources = {
  en: { translation: en },
  ny: { translation: ny },
};

// Get device locale safely
let deviceLanguage = "en"; // default
if (Localization.locale) {
  deviceLanguage = Localization.locale.split("-")[0]; // "en-US" → "en"
}

i18n.use(initReactI18next).init({
  compatibilityJSON: "v3",
  resources,
  lng: deviceLanguage,
  fallbackLng: "en",
  interpolation: { escapeValue: false },
});

export default i18n;
