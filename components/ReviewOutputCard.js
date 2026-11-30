"use client";

import { useState } from "react";
import ReactMarkdown from "react-markdown";
import {
  AlertCircle,
  Bug,
  Check,
  Copy,
  Gauge,
  Loader2,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react";
import { REVIEW_MODES } from "@/lib/constants";

const TILE_ICONS = {
  bugs: Bug,
  complexity: Gauge,
  security: ShieldCheck,
  explain: Sparkles,
};

const EMPTY_TILE_ORDER = ["bugs", "security", "complexity", "explain"];

const markdownComponents = {
  h2: ({ children }) => (
    <h2 className="mt-5 mb-2.5 border-b border-slate-200 pb-1.5 text-base font-bold text-slate-900 first:mt-0">
      {children}
    </h2>
  ),
  h3: ({ children }) => (
    <h3 className="mt-5 mb-2 border-b border-slate-100 pb-1.5 text-sm font-bold tracking-tight text-slate-900 first:mt-0">
      {children}
    </h3>
  ),
  p: ({ children }) => (
    <p className="mb-3 text-sm leading-relaxed text-slate-700 last:mb-0">
      {children}
    </p>
  ),
  ul: ({ children }) => (
    <ul className="mb-3 list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-slate-700">
      {children}
    </ul>
  ),
  ol: ({ children }) => (
    <ol className="mb-3 list-decimal space-y-1.5 pl-5 text-sm leading-relaxed text-slate-700">
      {children}
    </ol>
  ),
  li: ({ children }) => <li className="pl-0.5">{children}</li>,
  strong: ({ children }) => (
    <strong className="font-semibold text-slate-900">{children}</strong>
  ),
  blockquote: ({ children }) => (
    <blockquote className="my-3 border-l-4 border-[#5C6BC0] bg-slate-50 py-2 pr-3 pl-4 text-sm text-slate-700">
      {children}
    </blockquote>
  ),
  pre: ({ children }) => (
    <pre className="my-3 overflow-x-auto rounded-lg bg-slate-900 p-4 font-mono text-xs leading-relaxed text-slate-100 shadow-inner sm:text-[13px] [&_code]:bg-transparent [&_code]:p-0 [&_code]:text-inherit">
      {children}
    </pre>
  ),
  code: ({ children }) => (
    <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[0.85em] font-medium text-pink-600">
      {children}
    </code>
  ),
};

export default function ReviewOutputCard({
  activeModeConfig,
  onSelectMode,
  reviewText,
  isLoading,
  error,
  onDismissError,
}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    if (!reviewText) return;
    try {
      await navigator.clipboard.writeText(reviewText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      const textarea = document.createElement("textarea");
      textarea.value = reviewText;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const orderedTiles = EMPTY_TILE_ORDER.map((id) =>
    REVIEW_MODES.find((mode) => mode.id === id)
  ).filter(Boolean);

  const showError = Boolean(error);
  const showLoading = !showError && isLoading && !reviewText;
  const showContent = !showError && Boolean(reviewText);
  const showEmpty = !showError && !showLoading && !showContent;

  return (
    <section className="flex flex-col overflow-hidden rounded-lg border border-slate-200/80 bg-white shadow-sm">
      {/* Dynamic Mode Accent Bar */}
      <div
        className="h-1 w-full transition-colors duration-200"
        style={{ backgroundColor: activeModeConfig.accent }}
      />

      {/* Card Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-3.5">
        <div className="flex items-center gap-2.5">
          <span
            className="h-2.5 w-2.5 rounded-full"
            style={{ backgroundColor: activeModeConfig.accent }}
          />
          <h2 className="text-sm font-semibold text-slate-800">
            {activeModeConfig.label}
          </h2>
        </div>

        <button
          type="button"
          onClick={handleCopy}
          disabled={!reviewText}
          className="inline-flex h-8 items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900 disabled:cursor-not-allowed disabled:opacity-45"
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5 text-emerald-600" />
              <span className="text-emerald-700">Copied!</span>
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" />
              <span>Copy Review</span>
            </>
          )}
        </button>
      </div>

      {/* Card Body — Four Distinct States */}
      <div className="min-h-[430px] flex-1 overflow-y-auto p-5">
        {/* Error State */}
        {showError && (
          <div
            role="alert"
            className="flex items-start justify-between gap-3 rounded-lg border border-red-300 bg-red-50 p-4 text-red-700"
          >
            <div className="flex items-start gap-3">
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />
              <div>
                <h3 className="text-sm font-semibold text-red-800">
                  Unable to Complete Review
                </h3>
                <p className="mt-1 text-sm leading-relaxed text-red-700">
                  {error}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onDismissError}
              className="inline-flex shrink-0 items-center gap-1 rounded-md border border-red-200 bg-white px-2.5 py-1 text-xs font-semibold text-red-700 transition-colors hover:bg-red-100"
            >
              <X className="h-3.5 w-3.5" />
              <span>Dismiss</span>
            </button>
          </div>
        )}

        {/* Loading State */}
        {showLoading && (
          <div className="space-y-5">
            <div className="flex items-center gap-2.5 rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-medium text-slate-700">
              <Loader2
                className="h-4 w-4 animate-spin"
                style={{ color: activeModeConfig.accent }}
              />
              <span>Reviewing your code...</span>
            </div>

            <div className="animate-pulse space-y-4">
              <div className="space-y-2">
                <div className="h-4 w-44 rounded bg-slate-200" />
                <div className="h-3 w-full rounded bg-slate-100" />
                <div className="h-3 w-5/6 rounded bg-slate-100" />
              </div>
              <div className="space-y-2 pt-2">
                <div className="h-4 w-36 rounded bg-slate-200" />
                <div className="h-3 w-11/12 rounded bg-slate-100" />
                <div className="h-3 w-4/5 rounded bg-slate-100" />
              </div>
              <div className="h-32 w-full rounded-lg bg-slate-200/80" />
            </div>
          </div>
        )}

        {/* Streaming / Completed State */}
        {showContent && (
          <div className="max-w-none">
            <ReactMarkdown components={markdownComponents}>
              {reviewText}
            </ReactMarkdown>
          </div>
        )}

        {/* Empty State */}
        {showEmpty && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {orderedTiles.map((tile) => {
              const Icon = TILE_ICONS[tile.id] || Bug;
              const isCurrent = tile.id === activeModeConfig.id;
              return (
                <button
                  key={tile.id}
                  type="button"
                  onClick={() => onSelectMode(tile.label)}
                  className={`overflow-hidden rounded-lg border text-left transition-all ${
                    isCurrent
                      ? "border-slate-300 bg-slate-50/90 shadow-xs"
                      : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/50"
                  }`}
                >
                  <div
                    className="h-1 w-full"
                    style={{ backgroundColor: tile.accent }}
                  />
                  <div className="p-4">
                    <div className="flex items-center gap-2.5">
                      <span
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md"
                        style={{
                          backgroundColor: `${tile.accent}18`,
                          color: tile.accent,
                        }}
                      >
                        <Icon className="h-4 w-4" />
                      </span>
                      <span className="text-sm font-semibold text-slate-800">
                        {tile.tileTitle}
                      </span>
                    </div>
                    <p className="mt-2.5 text-xs font-medium text-slate-500">
                      {tile.description}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
