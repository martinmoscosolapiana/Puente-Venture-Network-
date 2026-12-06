"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import en from "@/locales/en.json";
import es from "@/locales/es.json";
import type { Bilingual, Locale } from "@/types";

const dictionaries = { en, es } as const;
// Bumped when the default changed to English, so earlier visits saved under Spanish start in English too.
const STORAGE_KEY = "puente.locale.v2";

/** Pages for job seekers in Colombia start in Spanish unless the visitor already picked a language. */
export const SPANISH_FIRST = ["/empleos", "/startups", "/mapa", "/primer-empleo", "/startup-o-corporativo", "/historias", "/embajadores", "/fellows"];

type Vars = Record<string, string | number>;

interface I18nValue {
  locale: Locale;
  setLocale: (l: Locale) => void;
  /** Look up a dotted key, e.g. t("home.title"), and fill {placeholders}. */
  t: (key: string, vars?: Vars) => string;
  /** Look up a key whose value is a list of strings. */
  list: (key: string) => string[];
  /** Pick the current language from a bilingual field. */
  pick: (b: Bilingual) => string;
}

const I18nContext = createContext<I18nValue | null>(null);

function lookup(locale: Locale, key: string): unknown {
  return key.split(".").reduce<unknown>((node, part) => {
    if (node && typeof node === "object") return (node as Record<string, unknown>)[part];
    return undefined;
  }, dictionaries[locale]);
}

export function fill(template: string, vars?: Vars) {
  if (!vars) return template;
  return template.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? String(vars[k]) : m));
}

export function I18nProvider({ children }: { children: React.ReactNode }) {
  // English first: the site defaults to English until the visitor picks Spanish.
  const [locale, setLocaleState] = useState<Locale>("en");

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === "en" || saved === "es") setLocaleState(saved);
      else if (SPANISH_FIRST.some((p) => window.location.pathname.startsWith(p))) setLocaleState("es");
    } catch {
      /* storage unavailable: stay on English */
    }
  }, []);

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  const setLocale = useCallback((l: Locale) => {
    setLocaleState(l);
    try {
      localStorage.setItem(STORAGE_KEY, l);
    } catch {
      /* ignore */
    }
  }, []);

  const value = useMemo<I18nValue>(
    () => ({
      locale,
      setLocale,
      t: (key, vars) => {
        const v = lookup(locale, key) ?? lookup("en", key);
        return typeof v === "string" ? fill(v, vars) : key;
      },
      list: (key) => {
        const v = lookup(locale, key) ?? lookup("en", key);
        return Array.isArray(v) ? (v as string[]) : [];
      },
      pick: (b) => b[locale] ?? b.en,
    }),
    [locale, setLocale],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n must be used inside I18nProvider");
  return ctx;
}
