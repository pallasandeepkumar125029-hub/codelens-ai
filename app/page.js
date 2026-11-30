"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { Sparkles } from "lucide-react";
import CodeEditorCard from "@/components/CodeEditorCard";
import Header from "@/components/Header";
import HistorySection from "@/components/HistorySection";
import ReviewOutputCard from "@/components/ReviewOutputCard";
import Sidebar from "@/components/Sidebar";
import {
  MAX_CODE_LENGTH,
  QUICK_SAMPLES,
  REVIEW_MODES,
} from "@/lib/constants";

const HISTORY_STORAGE_KEY = "codelens_ai_recent_reviews_v1";
const HISTORY_EVENT = "codelens-history-change";

function subscribeHistory(callback) {
  window.addEventListener("storage", callback);
  window.addEventListener(HISTORY_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(HISTORY_EVENT, callback);
  };
}

function getHistorySnapshot() {
  try {
    return window.localStorage.getItem(HISTORY_STORAGE_KEY) ?? "[]";
  } catch {
    return "[]";
  }
}

function getServerHistorySnapshot() {
  return "[]";
}

export default function HomePage() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [filterQuery, setFilterQuery] = useState("");
  const [activeMode, setActiveMode] = useState(REVIEW_MODES[0].label);
  const [activeSampleId, setActiveSampleId] = useState(null);

  const [code, setCode] = useState("");
  const [language, setLanguage] = useState("Auto-Detect");

  const [reviewText, setReviewText] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isStreaming, setIsStreaming] = useState(false);
  const [error, setError] = useState(null);

  const [activeHistoryId, setActiveHistoryId] = useState(null);

  const abortControllerRef = useRef(null);
  const workspaceRef = useRef(null);

  const historyRaw = useSyncExternalStore(
    subscribeHistory,
    getHistorySnapshot,
    getServerHistorySnapshot
  );

  const history = useMemo(() => {
    try {
      const parsed = JSON.parse(historyRaw);
      return Array.isArray(parsed) ? parsed.slice(0, 3) : [];
    } catch {
      return [];
    }
  }, [historyRaw]);

  const saveHistory = useCallback((nextHistory) => {
    try {
      window.localStorage.setItem(
        HISTORY_STORAGE_KEY,
        JSON.stringify(nextHistory.slice(0, 3))
      );
      window.dispatchEvent(new Event(HISTORY_EVENT));
    } catch {
      // Ignore storage quota/access errors
    }
  }, []);

  // Cancel any in-flight stream on unmount
  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
    };
  }, []);

  const activeModeConfig = useMemo(() => {
    return (
      REVIEW_MODES.find((mode) => mode.label === activeMode) || REVIEW_MODES[0]
    );
  }, [activeMode]);

  const filteredSamples = useMemo(() => {
    const q = filterQuery.trim().toLowerCase();
    if (!q) return QUICK_SAMPLES;
    return QUICK_SAMPLES.filter(
      (s) =>
        s.title.toLowerCase().includes(q) ||
        s.subtitle.toLowerCase().includes(q) ||
        s.language.toLowerCase().includes(q)
    );
  }, [filterQuery]);

  const filteredHistory = useMemo(() => {
    const q = filterQuery.trim().toLowerCase();
    if (!q) return history;
    return history.filter(
      (item) =>
        item.reviewMode.toLowerCase().includes(q) ||
        item.language.toLowerCase().includes(q) ||
        item.code.toLowerCase().includes(q)
    );
  }, [filterQuery, history]);

  const handleLoadSample = (sample) => {
    abortControllerRef.current?.abort();
    setIsLoading(false);
    setIsStreaming(false);
    setError(null);
    setReviewText("");
    setActiveHistoryId(null);
    setActiveSampleId(sample.id);
    setCode(sample.code);
    setLanguage(sample.language);
    if (sample.recommendedMode) {
      setActiveMode(sample.recommendedMode);
    }
  };

  const handleLoadHeroBuggySample = () => {
    handleLoadSample(QUICK_SAMPLES[0]);
    workspaceRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleClearEditor = () => {
    abortControllerRef.current?.abort();
    setCode("");
    setActiveSampleId(null);
    setActiveHistoryId(null);
    setError(null);
    setReviewText("");
    setIsLoading(false);
    setIsStreaming(false);
  };

  const handleCodeChange = (newCode) => {
    setCode(newCode);
    setActiveSampleId(null);
    setActiveHistoryId(null);
    if (error) setError(null);
  };

  const handleSelectHistory = (item) => {
    abortControllerRef.current?.abort();
    setIsLoading(false);
    setIsStreaming(false);
    setError(null);
    setCode(item.code);
    setLanguage(item.language);
    setActiveMode(item.reviewMode);
    setReviewText(item.reviewText);
    setActiveHistoryId(item.id);
    setActiveSampleId(null);
    workspaceRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleClearHistory = () => {
    setActiveHistoryId(null);
    try {
      window.localStorage.removeItem(HISTORY_STORAGE_KEY);
      window.dispatchEvent(new Event(HISTORY_EVENT));
    } catch {
      // Ignore storage access errors
    }
  };

  const handleRunReview = async () => {
    if (code.trim().length === 0) {
      setError("Input cannot be empty. Please paste some code to review.");
      return;
    }
    if (code.length > MAX_CODE_LENGTH) {
      setError("Code exceeds the maximum limit of 8,000 characters.");
      return;
    }

    abortControllerRef.current?.abort();
    const controller = new AbortController();
    abortControllerRef.current = controller;

    setError(null);
    setReviewText("");
    setActiveHistoryId(null);
    setIsLoading(true);
    setIsStreaming(true);

    try {
      const response = await fetch("/api/review", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          code,
          language,
          reviewMode: activeMode,
        }),
        signal: controller.signal,
      });

      if (!response.ok) {
        let errorMessage = `Request failed with status ${response.status}.`;
        try {
          const payload = await response.json();
          if (payload?.error) {
            errorMessage = payload.error;
          }
        } catch {
          // Keep default error message if body isn't JSON
        }
        throw new Error(errorMessage);
      }

      if (!response.body) {
        throw new Error("Streaming response body is unavailable.");
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder("utf-8");
      let accumulated = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunkText = decoder.decode(value, { stream: true });
        if (chunkText) {
          accumulated += chunkText;
          setIsLoading(false);
          setReviewText(accumulated);
        }
      }

      // Flush remaining buffered bytes
      const trailing = decoder.decode();
      if (trailing) {
        accumulated += trailing;
        setReviewText(accumulated);
      }

      if (!accumulated.trim()) {
        throw new Error("Unable to generate a review. Please try again.");
      }

      const newEntry = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        code,
        language,
        reviewMode: activeMode,
        reviewText: accumulated,
        timestampLabel: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
      };

      saveHistory([newEntry, ...history]);
      setActiveHistoryId(newEntry.id);
    } catch (err) {
      if (err?.name === "AbortError") {
        return;
      }
      setError(
        err?.message || "An unexpected error occurred while reviewing code."
      );
    } finally {
      if (abortControllerRef.current === controller) {
        setIsLoading(false);
        setIsStreaming(false);
      }
    }
  };

  return (
    <div className="flex min-h-screen bg-[#F0F3F6]">
      {/* Left Sidebar (Desktop fixed 240px / Mobile drawer) */}
      <Sidebar
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        activeMode={activeMode}
        onSelectMode={(modeLabel) => setActiveMode(modeLabel)}
        samples={filteredSamples}
        activeSampleId={activeSampleId}
        onSelectSample={handleLoadSample}
        historyCount={history.length}
        onScrollToWorkspace={() =>
          workspaceRef.current?.scrollIntoView({
            behavior: "smooth",
            block: "start",
          })
        }
        onScrollToHistory={() =>
          document
            .getElementById("recent-history")
            ?.scrollIntoView({ behavior: "smooth", block: "start" })
        }
      />

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Header Bar (64px) */}
        <Header
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          filterQuery={filterQuery}
          onFilterChange={setFilterQuery}
        />

        {/* Hero Banner Section */}
        <section className="w-full bg-[#4D5766] px-6 py-9 text-center">
          <div className="mx-auto max-w-3xl">
            <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
              AI Code Review &amp; Optimization
            </h1>
            <p className="mt-2.5 text-sm leading-relaxed text-[#E2E8F0] sm:text-base">
              Detect bugs, security risks, and performance bottlenecks with
              instant refactored code.
            </p>
            <div className="mt-5 flex justify-center">
              <button
                type="button"
                onClick={handleLoadHeroBuggySample}
                className="inline-flex items-center gap-2 rounded-md bg-[#5C6BC0] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#4F5EB3]"
              >
                <Sparkles className="h-4 w-4" />
                <span>Try Sample Code</span>
              </button>
            </div>
          </div>
        </section>

        {/* Main Workspace Canvas */}
        <main ref={workspaceRef} className="flex-1">
          <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 p-6 lg:grid-cols-2">
            <CodeEditorCard
              code={code}
              onCodeChange={handleCodeChange}
              language={language}
              onLanguageChange={setLanguage}
              onClear={handleClearEditor}
              onRunReview={handleRunReview}
              isStreaming={isStreaming}
            />

            <ReviewOutputCard
              activeModeConfig={activeModeConfig}
              onSelectMode={(modeLabel) => setActiveMode(modeLabel)}
              reviewText={reviewText}
              isLoading={isLoading}
              isStreaming={isStreaming}
              error={error}
              onDismissError={() => setError(null)}
            />
          </div>

          {/* Recent Session History */}
          <HistorySection
            history={filteredHistory}
            activeHistoryId={activeHistoryId}
            onSelectHistory={handleSelectHistory}
            onClearHistory={handleClearHistory}
          />
        </main>
      </div>
    </div>
  );
}

