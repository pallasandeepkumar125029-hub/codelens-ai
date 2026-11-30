"use client";

import { Clock, History, Trash2 } from "lucide-react";
import { REVIEW_MODES } from "@/lib/constants";

function getModeAccent(modeLabel) {
  return (
    REVIEW_MODES.find((m) => m.label === modeLabel)?.accent || "#5C6BC0"
  );
}

function getPreviewLine(code) {
  const firstNonEmpty = code
    .split("\n")
    .map((line) => line.trim())
    .find((line) => line.length > 0);
  return firstNonEmpty || "Code snippet";
}

export default function HistorySection({
  history,
  activeHistoryId,
  onSelectHistory,
  onClearHistory,
}) {
  if (!history || history.length === 0) return null;

  return (
    <section
      id="recent-history"
      className="mx-auto max-w-7xl px-6 pb-8"
      aria-label="Recent session history"
    >
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <History className="h-4 w-4 text-slate-500" />
          <h3 className="text-sm font-semibold text-slate-700">
            Recent Session History
          </h3>
          <span className="rounded-full bg-slate-200/80 px-2 py-0.5 text-[11px] font-semibold text-slate-600">
            {history.length}
          </span>
        </div>

        <button
          type="button"
          onClick={onClearHistory}
          className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 transition-colors hover:text-red-600"
        >
          <Trash2 className="h-3.5 w-3.5" />
          <span>Clear History</span>
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {history.map((item) => {
          const accent = getModeAccent(item.reviewMode);
          const isSelected = activeHistoryId === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectHistory(item)}
              className={`group overflow-hidden rounded-lg border bg-white text-left shadow-sm transition-all hover:shadow-md ${
                isSelected
                  ? "border-[#5C6BC0] ring-2 ring-[#5C6BC0]/20"
                  : "border-slate-200/80"
              }`}
            >
              <div className="h-1 w-full" style={{ backgroundColor: accent }} />
              <div className="p-4">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className="truncate text-xs font-semibold"
                    style={{ color: accent }}
                  >
                    {item.reviewMode}
                  </span>
                  <span className="shrink-0 rounded bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                    {item.language}
                  </span>
                </div>

                <p className="mt-2 truncate rounded bg-[#F8FAFC] px-2.5 py-1.5 font-mono text-xs text-slate-700">
                  {getPreviewLine(item.code)}
                </p>

                <div className="mt-2.5 flex items-center justify-between text-[11px] text-slate-400">
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    <span>{item.timestampLabel}</span>
                  </span>
                  <span className="font-medium text-[#5C6BC0] group-hover:underline">
                    Load review →
                  </span>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}

