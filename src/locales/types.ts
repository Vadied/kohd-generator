export type Locale = "it" | "en";

export const LOCALES: Locale[] = ["it", "en"];

export const LOCALE_STORAGE_KEY = "kohd-locale";

export function isLocale(x: string): x is Locale {
  return x === "it" || x === "en";
}
