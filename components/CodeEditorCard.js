"use client";

import { AlertTriangle, Code, Eraser, Loader2, Play } from "lucide-react";
import { LANGUAGES, MAX_CODE_LENGTH } from "@/lib/constants";

export default function CodeEditorCard({
  code,
  onCodeChange,
  language,
  onLanguageChange,
  onClear,
  onRunReview,
  isStreaming,
}) {
  const trimmedEmpty = code.trim().length === 0;
  const isOverLimit = code.length > MAX_CODE_LENGTH;
  const isSubmitDisabled = trimmedEmpty || isOverLimit || isStreaming;

  return (
    <section className="flex flex-col overflow-hidden rounded-lg border border-slate-200/80 bg-white shadow-sm">
      {/* OneUI Top Accent Bar */}
      <div className="h-1 w-full bg-[#313A46]" />

      {/* Card Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-3.5">
        <div className="flex items-center gap-2">
          <Code className="h-4 w-4 text-[#313A46]" />
          <h2 className="text-sm font-semibold text-slate-800">
            Source Code Input
          </h2>
        </div>

        <div className="flex items-center gap-2">
          <label htmlFor="language-select" className="sr-only">
            Programming Language
          </label>
          <select
            id="language-select"
            value={language}
            onChange={(e) => onLanguageChange(e.target.value)}
            disabled={isStreaming}
            className="h-8 rounded-md border border-slate-200 bg-[#F8FAFC] px-2.5 text-xs font-medium text-slate-700 transition-colors focus:border-[#5C6BC0] focus:ring-2 focus:ring-[#5C6BC0]/20 focus:outline-none disabled:opacity-60"
          >
            {LANGUAGES.map((lang) => (
              <option key={lang} value={lang}>
                {lang}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={onClear}
            disabled={isStreaming || code.length === 0}
            className="inline-flex h-8 items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900 disabled:cursor-not-allowed disabled:opacity-45"
          >
            <Eraser className="h-3.5 w-3.5" />
            <span>Clear</span>
          </button>
        </div>
      </div>

      {/* Monospace Code Editor */}
      <div className="flex-1 p-5 pb-3">
        <textarea
          value={code}
          onChange={(e) => onCodeChange(e.target.value)}
          spellCheck={false}
          aria-label="Source code input"
          placeholder="Paste your code here, or choose a quick sample from the sidebar..."
          className={`min-h-[380px] w-full resize-y rounded-lg border bg-[#F8FAFC] p-4 font-mono text-sm leading-relaxed text-slate-800 placeholder:text-slate-400 focus:bg-white focus:ring-2 focus:outline-none ${
            isOverLimit
              ? "border-red-400 focus:border-red-500 focus:ring-red-200"
              : "border-[#CBD5E1] focus:border-[#5C6BC0] focus:ring-[#5C6BC0]/20"
          }`}
        />
      </div>

      {/* Validation & Submit Footer */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 bg-slate-50/60 px-5 py-3.5">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span
            className={
              isOverLimit
                ? "font-bold text-red-600"
                : "font-medium text-slate-500"
            }
          >
            {code.length.toLocaleString()} / 8,000 chars
          </span>

          {trimmedEmpty && (
            <span className="inline-flex items-center gap-1 font-medium text-amber-600">
              <AlertTriangle className="h-3.5 w-3.5" />
              <span>Enter code to enable review</span>
            </span>
          )}

          {isOverLimit && (
            <span className="inline-flex items-center gap-1 font-semibold text-red-600">
              <AlertTriangle className="h-3.5 w-3.5" />
              <span>Exceeds 8,000 character limit</span>
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={onRunReview}
          disabled={isSubmitDisabled}
          className="inline-flex items-center gap-2 rounded-md bg-[#5C6BC0] px-4 py-2 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#4F5EB3] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isStreaming ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Reviewing...</span>
            </>
          ) : (
            <>
              <Play className="h-4 w-4 fill-current" />
              <span>Run AI Review</span>
            </>
          )}
        </button>
      </div>
    </section>
  );
}

