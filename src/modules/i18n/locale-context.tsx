"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useSyncExternalStore,
} from "react";
import {
  DEFAULT_LOCALE,
  detectDeviceLocale,
  getOppositeLocale,
  isValidLocale,
  LOCALE_COOKIE_NAME,
  LOCALE_META,
  LOCALE_STORAGE_KEY,
  type Locale,
  type LocaleMeta,
} from "./config";
import { DICTIONARY, type Dictionary } from "./dictionary";

interface LocaleContextValue {
  locale: Locale;
  meta: LocaleMeta;
  dir: "rtl" | "ltr";
  t: Dictionary;
  setLocale: (next: Locale) => void;
  toggleLocale: () => void;
}

const listeners = new Set<() => void>();

function emitChange() {
  listeners.forEach((listener) => listener());
}

function readStoredLocale(): Locale | null {
  if (typeof window === "undefined") return null;
  try {
    const stored = window.localStorage.getItem(LOCALE_STORAGE_KEY);
    if (isValidLocale(stored)) return stored;
  } catch {
    // قد يمنع التصفح الخاص الوصول إلى localStorage
  }
  return readCookieLocale();
}

function readCookieLocale(): Locale | null {
  if (typeof document === "undefined") return null;
  const match = document.cookie
    .split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${LOCALE_COOKIE_NAME}=`));
  if (!match) return null;
  const value = match.slice(LOCALE_COOKIE_NAME.length + 1);
  return isValidLocale(value) ? value : null;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (event: StorageEvent) => {
    if (event.key === LOCALE_STORAGE_KEY) {
      listener();
    }
  };
  const onLanguageChange = () => {
    if (!readStoredLocale()) {
      listener();
    }
  };
  if (typeof window !== "undefined") {
    window.addEventListener("storage", onStorage);
    window.addEventListener("languagechange", onLanguageChange);
  }
  return () => {
    listeners.delete(listener);
    if (typeof window !== "undefined") {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("languagechange", onLanguageChange);
    }
  };
}

function getClientSnapshot(): Locale {
  if (typeof window === "undefined") return DEFAULT_LOCALE;
  const saved = readStoredLocale();
  if (saved) return saved;
  const nav = window.navigator;
  return detectDeviceLocale(
    nav.languages && nav.languages.length > 0 ? nav.languages : nav.language
  );
}

function getServerSnapshot(): Locale {
  return DEFAULT_LOCALE;
}

function persistLocale(next: Locale) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(LOCALE_STORAGE_KEY, next);
  } catch {
    // تجاهل أخطاء التخزين المحلي في الوضع الخاص
  }
  try {
    document.cookie = `${LOCALE_COOKIE_NAME}=${next}; path=/; max-age=31536000; SameSite=Lax`;
  } catch {
    // تجاهل خطأ الكوكي إن تعذر
  }
  emitChange();
}

const LocaleContext = createContext<LocaleContextValue | null>(null);

export function LocaleProvider({ children }: { children: React.ReactNode }) {
  const locale = useSyncExternalStore(
    subscribe,
    getClientSnapshot,
    getServerSnapshot
  );

  useEffect(() => {
    if (typeof document === "undefined") return;
    const meta = LOCALE_META[locale];
    document.documentElement.lang = meta.htmlLang;
    document.documentElement.dir = meta.dir;
  }, [locale]);

  const setLocale = useCallback((next: Locale) => {
    persistLocale(next);
  }, []);

  const toggleLocale = useCallback(() => {
    const current = getClientSnapshot();
    persistLocale(getOppositeLocale(current));
  }, []);

  const value = useMemo<LocaleContextValue>(() => {
    const meta = LOCALE_META[locale];
    return {
      locale,
      meta,
      dir: meta.dir,
      t: DICTIONARY[locale],
      setLocale,
      toggleLocale,
    };
  }, [locale, setLocale, toggleLocale]);

  return (
    <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>
  );
}

export function useLocale(): LocaleContextValue {
  const ctx = useContext(LocaleContext);
  if (!ctx) {
    throw new Error("useLocale must be used within LocaleProvider");
  }
  return ctx;
}
