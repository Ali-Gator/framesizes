"use client";

import { usePathname } from "next/navigation";
import type { ComponentProps } from "react";

import { localeByCode, localeOf, translatedPage } from "@/lib/locales";

/**
 * The root `<html>`, its `lang` taken from the path: a translated page's language, else English.
 * No `dir`: it would flip the English header and footer. Never import the picker or its copy here:
 * this loads on every page.
 * {@link openspec/specs/localization/spec.md#requirement-a-language-version-marks-its-own-language}
 */
export function LocaleHtml(props: Omit<ComponentProps<"html">, "lang">) {
  const { locale, path } = localeOf(usePathname() ?? "");
  const lang = (translatedPage(path) && localeByCode(locale)?.hreflang) || "en";
  return <html lang={lang} {...props} suppressHydrationWarning />;
}
