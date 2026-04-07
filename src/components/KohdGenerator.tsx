"use client";

import { useCallback, useEffect, useState } from "react";
import {
  encodeKohdPhrase,
  svgToRasterBlob,
  triggerDownload,
  KohdExportError,
  type KohdWordGlyph,
} from "@/lib/kohd";
import { useLocale } from "@/locales/context";
import type { MessageKey } from "@/locales/messages";
import type { Locale } from "@/locales/types";

const EXPORT_ERROR_KEYS: Record<string, MessageKey> = {
  browser_only: "exportErrorBrowserOnly",
  no_canvas: "exportErrorNoCanvas",
  svg_load: "exportErrorSvgLoad",
  blob: "exportErrorBlob",
};

function wordIssueMessage(w: KohdWordGlyph, t: (key: MessageKey) => string): string {
  if (w.errorKey === "word_no_letters") return t("errorWordNoLetters");
  if (w.errorKey === "word_generation_failed") return t("errorWordGenerationFailed");
  return t("errorWordNoLetters");
}

export function KohdGenerator() {
  const { locale, setLocale, t } = useLocale();
  const [text, setText] = useState("hope light");
  const [lastEncodedText, setLastEncodedText] = useState("hope light");
  const [result, setResult] = useState(() => encodeKohdPhrase("hope light", { locale: "it" }));
  const [showWordLabels, setShowWordLabels] = useState(false);
  const [exportBusy, setExportBusy] = useState(false);
  const [exportError, setExportError] = useState<string | null>(null);
  const [exportFormat, setExportFormat] = useState<"png" | "jpeg">("png");

  useEffect(() => {
    setResult(encodeKohdPhrase(lastEncodedText, { locale }));
  }, [lastEncodedText, locale]);

  const run = useCallback(() => {
    setLastEncodedText(text);
    setShowWordLabels(false);
    setExportError(null);
  }, [text]);

  const drawableWords = result.words.filter((w) => w.sourceWord.length > 0 && !w.errorKey);

  const phraseErrorMessage =
    result.errorKey === "phrase_no_tokens"
      ? t("errorPhraseNoTokens")
      : result.errorKey === "phrase_no_letters"
        ? t("errorPhraseNoLetters")
        : null;

  const downloadBaseName = useCallback(() => {
    const slug = drawableWords
      .map((w) => w.sourceWord)
      .join("-")
      .slice(0, 72)
      .toLowerCase();
    const safe = slug.replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    return safe || "khod";
  }, [drawableWords]);

  const handleDownload = useCallback(async () => {
    if (!result.sentenceSvg) return;
    setExportError(null);
    setExportBusy(true);
    try {
      if (exportFormat === "png") {
        const blob = await svgToRasterBlob(result.sentenceSvg, { format: "png", scale: 2 });
        triggerDownload(blob, `${downloadBaseName()}-khod.png`);
      } else {
        const blob = await svgToRasterBlob(result.sentenceSvg, {
          format: "jpeg",
          scale: 2,
          jpegBackground: "#ffffff",
          jpegQuality: 0.92,
        });
        triggerDownload(blob, `${downloadBaseName()}-khod.jpg`);
      }
    } catch (e) {
      if (e instanceof KohdExportError) {
        const key = EXPORT_ERROR_KEYS[e.code];
        setExportError(key ? t(key) : t("errorExportFailed"));
      } else {
        setExportError(t("errorExportFailed"));
      }
    } finally {
      setExportBusy(false);
    }
  }, [exportFormat, result.sentenceSvg, downloadBaseName, t]);

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-8 px-4 py-10 sm:px-6">
      <header className="space-y-2">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
            {t("appTitle")}
          </h1>
          <div className="flex flex-col gap-1 sm:min-w-[10rem]">
            <label htmlFor="kohd-locale" className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
              {t("language")}
            </label>
            <select
              id="kohd-locale"
              value={locale}
              onChange={(e) => setLocale(e.target.value as Locale)}
              className="h-9 rounded-lg border border-zinc-300 bg-white px-3 text-sm text-zinc-800 shadow-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/30 dark:border-zinc-600 dark:bg-zinc-900 dark:text-zinc-100"
            >
              <option value="it">{t("langIt")}</option>
              <option value="en">{t("langEn")}</option>
            </select>
          </div>
        </div>
        <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
          {t("appIntro")}{" "}
          <a
            href="https://github.com/Kezzryn/KohdToSVG"
            className="text-emerald-700 underline decoration-emerald-700/30 underline-offset-2 hover:decoration-emerald-700 dark:text-emerald-400 dark:decoration-emerald-400/30"
            target="_blank"
            rel="noreferrer"
          >
            KohdToSVG
          </a>
          .
        </p>
      </header>

      <div className="flex flex-col gap-3">
        <label htmlFor="kohd-input" className="text-sm font-medium text-zinc-800 dark:text-zinc-200">
          {t("formLabel")}
        </label>
        <textarea
          id="kohd-input"
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={3}
          className="w-full resize-y rounded-xl border border-zinc-200 bg-white px-3 py-2 text-zinc-900 shadow-sm outline-none ring-emerald-500/40 placeholder:text-zinc-400 focus:border-emerald-500 focus:ring-2 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:placeholder:text-zinc-500"
          placeholder={t("formPlaceholder")}
        />
        <button
          type="button"
          onClick={run}
          className="inline-flex h-10 items-center justify-center rounded-xl bg-emerald-600 px-4 text-sm font-medium text-white shadow-sm transition hover:bg-emerald-500 active:bg-emerald-700"
        >
          {t("generate")}
        </button>
      </div>

      {phraseErrorMessage ? (
        <p className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/40 dark:text-amber-100">
          {phraseErrorMessage}
        </p>
      ) : null}

      {result.skippedChars.length > 0 ? (
        <p className="text-xs text-zinc-500 dark:text-zinc-400">
          {t("skippedLabel")}{" "}
          <span className="font-mono">{result.skippedChars.join(", ")}</span>
        </p>
      ) : null}

      {!result.errorKey && drawableWords.length > 0 ? (
        <section
          className="rounded-xl border border-zinc-300 bg-zinc-100 p-4 shadow-sm"
          aria-label={t("glifsAria")}
        >
          <div className="flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-zinc-600">
              {t("glifsHeading")} · {drawableWords.length}{" "}
              {drawableWords.length === 1 ? t("wordSingular") : t("wordPlural")}
            </h2>
            <div className="flex min-w-[min(100%,16rem)] rounded-lg border border-zinc-200 bg-white px-3 py-3 sm:min-w-56">
              <ToggleSwitch
                id="kohd-switch-words"
                label={t("showWordsOnGlyphs")}
                checked={showWordLabels}
                onCheckedChange={setShowWordLabels}
              />
            </div>
          </div>

          <div className="mt-4 rounded-lg border border-zinc-200 bg-white p-4">
            <div className="overflow-x-auto">
              <div
                className="inline-block min-w-0 [&_svg]:block [&_svg]:max-h-[min(420px,55vh)] [&_svg]:w-auto [&_svg]:max-w-none"
                dangerouslySetInnerHTML={{ __html: result.sentenceSvg }}
              />
            </div>
            {showWordLabels && drawableWords.length > 0 ? (
              <p className="mt-3 border-t border-zinc-100 pt-3 text-center font-mono text-sm text-zinc-800">
                {drawableWords.map((w) => w.sourceWord).join(" · ")}
              </p>
            ) : null}
            {result.words.some((w) => w.errorKey || w.sourceWord.length === 0) ? (
              <ul className="mt-3 list-inside list-disc border-t border-zinc-100 pt-3 text-sm text-amber-900">
                {result.words
                  .map((w, i) => ({ w, i }))
                  .filter(({ w }) => w.errorKey || w.sourceWord.length === 0)
                  .map(({ w, i }) => (
                    <li key={`err-${i}-${w.rawToken}`}>
                      <span className="font-mono">{w.rawToken}</span>: {wordIssueMessage(w, t)}
                    </li>
                  ))}
              </ul>
            ) : null}

            <div className="mt-4 flex flex-col gap-3 border-t border-zinc-100 pt-4 sm:flex-row sm:flex-wrap sm:items-end">
              <div className="flex flex-col gap-1">
                <label htmlFor="kohd-export-format" className="text-xs font-medium text-zinc-600">
                  {t("formatLabel")}
                </label>
                <select
                  id="kohd-export-format"
                  value={exportFormat}
                  onChange={(e) => setExportFormat(e.target.value as "png" | "jpeg")}
                  disabled={exportBusy}
                  className="h-9 min-w-[12rem] rounded-lg border border-zinc-300 bg-white px-3 text-sm text-zinc-800 shadow-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/30 disabled:opacity-50 dark:border-zinc-600 dark:bg-zinc-900 dark:text-zinc-100"
                >
                  <option value="png">{t("formatPng")}</option>
                  <option value="jpeg">{t("formatJpeg")}</option>
                </select>
              </div>
              <button
                type="button"
                disabled={exportBusy}
                onClick={() => void handleDownload()}
                className="inline-flex h-9 items-center justify-center rounded-lg border border-zinc-300 bg-white px-4 text-sm font-medium text-zinc-800 shadow-sm transition hover:bg-zinc-50 disabled:opacity-50 sm:mb-0"
              >
                {t("download")}
              </button>
              {exportBusy ? (
                <span className="text-xs text-zinc-500 sm:ml-1">{t("exportInProgress")}</span>
              ) : null}
            </div>
            {exportError ? (
              <p className="mt-2 text-sm text-red-700 dark:text-red-400">{exportError}</p>
            ) : null}
          </div>
        </section>
      ) : null}

      <KohdRulesPanel />

      <footer className="border-t border-zinc-200 pt-6 text-xs text-zinc-500 dark:border-zinc-800 dark:text-zinc-500">
        {t("footer")}
        <a
          href="https://creativecommons.org/licenses/by-sa/4.0/"
          className="underline underline-offset-2 hover:text-zinc-700 dark:hover:text-zinc-300"
          target="_blank"
          rel="noreferrer"
        >
          {t("licenseLink")}
        </a>
        .
      </footer>
    </div>
  );
}

function ToggleSwitch({
  id,
  label,
  checked,
  onCheckedChange,
}: {
  id: string;
  label: string;
  checked: boolean;
  onCheckedChange: (value: boolean) => void;
}) {
  return (
    <label className="flex w-full cursor-pointer items-center justify-between gap-4 select-none">
      <span id={`${id}-text`} className="text-sm text-zinc-800">
        {label}
      </span>
      <button
        type="button"
        id={id}
        role="switch"
        aria-checked={checked}
        aria-labelledby={`${id}-text`}
        onClick={() => onCheckedChange(!checked)}
        className={`flex h-7 w-12 shrink-0 items-center rounded-full p-0.5 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 ${
          checked ? "justify-end bg-emerald-600" : "justify-start bg-zinc-300"
        }`}
      >
        <span className="block h-6 w-6 rounded-full bg-white shadow-sm" aria-hidden />
      </button>
    </label>
  );
}

function KohdRulesPanel() {
  const { t } = useLocale();
  return (
    <details className="group rounded-xl border border-zinc-200 bg-zinc-50 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/40">
      <summary className="cursor-pointer list-none px-4 py-3 text-sm font-medium text-zinc-800 dark:text-zinc-200 [&::-webkit-details-marker]:hidden">
        <span className="flex items-center justify-between gap-2">
          {t("rulesTitle")}
          <span className="text-zinc-400 transition group-open:rotate-180 dark:text-zinc-500" aria-hidden>
            ▼
          </span>
        </span>
      </summary>
      <div className="border-t border-zinc-200 px-4 pb-4 pt-3 text-sm leading-relaxed text-zinc-700 dark:border-zinc-700 dark:text-zinc-300">
        <ul className="list-inside list-disc space-y-2">
          <li>
            <span className="font-medium text-zinc-800 dark:text-zinc-200">{t("rulesGridTitle")}</span>{" "}
            {t("rulesGridBody")}
          </li>
          <li>
            <span className="font-medium text-zinc-800 dark:text-zinc-200">{t("rulesWordTitle")}</span>{" "}
            {t("rulesWordBody")}
          </li>
          <li>
            <span className="font-medium text-zinc-800 dark:text-zinc-200">{t("rulesChargeTitle")}</span>{" "}
            {t("rulesChargeBody")}
          </li>
          <li>
            <span className="font-medium text-zinc-800 dark:text-zinc-200">{t("rulesDotsTitle")}</span> {t("rulesDotsBody")}
          </li>
          <li>
            <span className="font-medium text-zinc-800 dark:text-zinc-200">{t("rulesGroundTitle")}</span>{" "}
            {t("rulesGroundBody")}
          </li>
          <li>
            <span className="font-medium text-zinc-800 dark:text-zinc-200">{t("rulesNullTitle")}</span> {t("rulesNullBody")}
          </li>
          <li>
            <span className="font-medium text-zinc-800 dark:text-zinc-200">{t("rulesSentenceTitle")}</span>{" "}
            {t("rulesSentenceBody")}
          </li>
          <li>
            <span className="font-medium text-zinc-800 dark:text-zinc-200">{t("rulesToolTitle")}</span> {t("rulesToolBody")}
          </li>
        </ul>
      </div>
    </details>
  );
}
