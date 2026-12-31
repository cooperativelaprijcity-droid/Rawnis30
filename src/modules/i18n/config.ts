export type Locale = "ar" | "fr";

export const DEFAULT_LOCALE: Locale = "ar";
export const SUPPORTED_LOCALES: readonly Locale[] = ["ar", "fr"] as const;
export const LOCALE_STORAGE_KEY = "rawnis30_locale_v1";
export const LOCALE_COOKIE_NAME = "rawnis30_locale";

export interface LocaleMeta {
  code: Locale;
  dir: "rtl" | "ltr";
  htmlLang: string;
  intlLocale: string;
  nativeName: string;
  shortLabel: string;
  currencyLabel: string;
}

export const LOCALE_META: Record<Locale, LocaleMeta> = {
  ar: {
    code: "ar",
    dir: "rtl",
    htmlLang: "ar",
    intlLocale: "ar-MA",
    nativeName: "العربية",
    shortLabel: "AR",
    currencyLabel: "د.م.",
  },
  fr: {
    code: "fr",
    dir: "ltr",
    htmlLang: "fr",
    intlLocale: "fr-MA",
    nativeName: "Français",
    shortLabel: "FR",
    currencyLabel: "MAD",
  },
};

export function isValidLocale(value: unknown): value is Locale {
  return value === "ar" || value === "fr";
}

export function normalizeLocale(value: unknown): Locale {
  if (typeof value !== "string") return DEFAULT_LOCALE;
  const cleaned = value.trim().toLowerCase();
  if (cleaned === "fr" || cleaned.startsWith("fr-")) return "fr";
  return "ar";
}

export function getOppositeLocale(locale: Locale): Locale {
  return locale === "ar" ? "fr" : "ar";
}

/**
 * يكتشف لغة جهاز/متصفح المستخدم المفضلة من قائمة اللغات (`navigator.languages`).
 * يختار أول لغة مدعومة (`fr` أو `ar`) وإلا يعود إلى اللغة الافتراضية (`ar`).
 */
export function detectDeviceLocale(
  languages?: readonly string[] | string | null
): Locale {
  if (!languages) return DEFAULT_LOCALE;
  const list = typeof languages === "string" ? [languages] : languages;

  for (const raw of list) {
    if (typeof raw !== "string") continue;
    const cleaned = raw.trim().toLowerCase();
    if (!cleaned) continue;
    if (cleaned === "fr" || cleaned.startsWith("fr-")) return "fr";
    if (cleaned === "ar" || cleaned.startsWith("ar-")) return "ar";
  }

  return DEFAULT_LOCALE;
}
