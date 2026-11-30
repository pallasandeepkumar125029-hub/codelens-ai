"use client";

import {
  Bug,
  Code2,
  FileCode2,
  Gauge,
  LayoutDashboard,
  ListTree,
  ShieldCheck,
  X,
} from "lucide-react";
import { REVIEW_MODES } from "@/lib/constants";

const MODE_ICONS = {
  bugs: Bug,
  complexity: Gauge,
  security: ShieldCheck,
  explain: ListTree,
};

function SidebarContent({
  activeMode,
  onSelectMode,
  samples,
  activeSampleId,
  onSelectSample,
  onCloseMobile,
  historyCount,
  onScrollToWorkspace,
  onScrollToHistory,
}) {
  return (
    <div className="flex h-full flex-col bg-[#272E38] text-slate-300 select-none">
      {/* Top Brand Header */}
      <div className="flex h-16 shrink-0 items-center justify-between border-b border-white/10 px-5">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white text-[#272E38] shadow-sm">
            <Code2 className="h-5 w-5" strokeWidth={2.25} />
          </div>
          <span className="text-base font-semibold tracking-tight text-white">
            CodeLens AI
          </span>
        </div>
        {onCloseMobile && (
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation menu"
            className="rounded-md p-1 text-slate-400 transition-colors hover:bg-white/10 hover:text-white lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        )}
      </div>

      {/* Scrollable Navigation Sections */}
      <nav className="flex-1 space-y-6 overflow-y-auto px-3 py-5">
        {/* WORKSPACE Section */}
        <div>
          <p className="mb-2 px-3 text-xs font-semibold tracking-wider text-slate-400 uppercase">
            WORKSPACE
          </p>
          <div className="space-y-1">
            <button
              type="button"
              onClick={() => {
                onScrollToWorkspace?.();
                onCloseMobile?.();
              }}
              className="relative flex w-full items-center gap-2.5 rounded-md bg-[#313A46] px-3 py-2 text-left text-sm font-medium text-white transition-colors"
            >
              <span
                className="absolute inset-y-1.5 left-0 w-[3px] rounded-r bg-[#5C6BC0]"
                aria-hidden="true"
              />
              <LayoutDashboard className="h-4 w-4 shrink-0 text-[#5C6BC0]" />
              <span>Code Reviewer</span>
            </button>

            {historyCount > 0 && (
              <button
                type="button"
                onClick={() => {
                  onScrollToHistory?.();
                  onCloseMobile?.();
                }}
                className="flex w-full items-center justify-between rounded-md px-3 py-2 text-left text-sm font-medium text-[#94A3B8] transition-colors hover:bg-[#313A46]/60 hover:text-white"
              >
                <span>Recent Sessions</span>
                <span className="rounded-full bg-[#313A46] px-2 py-0.5 text-xs font-semibold text-slate-200">
                  {historyCount}
                </span>
              </button>
            )}
          </div>
        </div>

        {/* REVIEW MODES Section */}
        <div>
          <p className="mb-2 px-3 text-xs font-semibold tracking-wider text-slate-400 uppercase">
            REVIEW MODES
          </p>
          <div className="space-y-1">
            {REVIEW_MODES.map((mode) => {
              const Icon = MODE_ICONS[mode.id] || Bug;
              const isActive = activeMode === mode.label;

              return (
                <button
                  key={mode.id}
                  type="button"
                  onClick={() => {
                    onSelectMode(mode.label);
                    onCloseMobile?.();
                  }}
                  className={`relative flex w-full items-center gap-2.5 rounded-md px-3 py-2 text-left text-sm font-medium transition-colors ${
                    isActive
                      ? "bg-[#313A46] text-white"
                      : "text-[#94A3B8] hover:bg-[#313A46]/60 hover:text-white"
                  }`}
                >
                  {isActive && (
                    <span
                      className="absolute inset-y-1.5 left-0 w-[3px] rounded-r"
                      style={{ backgroundColor: mode.accent }}
                      aria-hidden="true"
                    />
                  )}
                  <Icon
                    className="h-4 w-4 shrink-0"
                    style={{ color: isActive ? mode.accent : undefined }}
                  />
                  <span className="truncate">{mode.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* QUICK SAMPLES Section */}
        <div>
          <p className="mb-2 px-3 text-xs font-semibold tracking-wider text-slate-400 uppercase">
            QUICK SAMPLES
          </p>
          <div className="space-y-1">
            {samples.length === 0 ? (
              <p className="px-3 py-2 text-xs text-slate-500">
                No samples match your filter.
              </p>
            ) : (
              samples.map((sample) => {
                const isActive = activeSampleId === sample.id;
                return (
                  <button
                    key={sample.id}
                    type="button"
                    onClick={() => {
                      onSelectSample(sample);
                      onCloseMobile?.();
                    }}
                    className={`relative flex w-full items-start gap-2.5 rounded-md px-3 py-2 text-left transition-colors ${
                      isActive
                        ? "bg-[#313A46] text-white"
                        : "text-[#94A3B8] hover:bg-[#313A46]/60 hover:text-white"
                    }`}
                  >
                    {isActive && (
                      <span
                        className="absolute inset-y-1.5 left-0 w-[3px] rounded-r bg-[#5C6BC0]"
                        aria-hidden="true"
                      />
                    )}
                    <FileCode2 className="mt-0.5 h-4 w-4 shrink-0 opacity-80" />
                    <div className="min-w-0">
                      <div className="truncate text-sm font-medium">
                        {sample.title}
                      </div>
                      <div className="truncate text-[11px] text-slate-400">
                        {sample.subtitle}
                      </div>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>
      </nav>

      {/* Bottom Spacer */}
      <div className="border-t border-white/10 px-5 py-3 text-[11px] text-slate-500">
        Instant Code Review
      </div>
    </div>
  );
}

export default function Sidebar({
  mobileOpen,
  onCloseMobile,
  ...props
}) {
  return (
    <>
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden w-[240px] shrink-0 lg:block">
        <div className="sticky top-0 h-screen">
          <SidebarContent {...props} />
        </div>
      </aside>

      {/* Mobile Slide-Over Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-[1px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 h-full w-[240px] shrink-0 shadow-xl">
            <SidebarContent {...props} onCloseMobile={onCloseMobile} />
          </aside>
        </div>
      )}
    </>
  );
}

