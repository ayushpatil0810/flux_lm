"use client";

import * as React from "react";
import {
  ArrowLeft02Icon,
  ArrowRight02Icon,
  Cancel01Icon,
  RefreshIcon,
  Tick02Icon,
} from "@/components/foundations/icons";
import { cx } from "@/utils/cx";

export interface QuizQuestion {
  question: string;
  options: string[];
  correctIndex: number;
  explanation?: string;
}

type QuizMode = "focus" | "all";

const THEME_COUNT = 6;
const OPTION_LETTERS = ["A", "B", "C", "D", "E", "F"] as const;

function StreakSparkGlyph() {
  return (
    <svg viewBox="0 0 16 16" fill="none" className="size-3.5 shrink-0" aria-hidden="true">
      <path
        d="M9.2 1.5L3.8 8.8H7.9L6.8 14.5L12.2 7.2H8.1L9.2 1.5Z"
        fill="currentColor"
      />
    </svg>
  );
}

/** Solid matte vector corner accents echoing each of the 6 stationery themes. */
function QuestionBannerArtwork({ theme }: { theme: number }) {
  switch (theme % THEME_COUNT) {
    case 0:
      return (
        <svg
          aria-hidden="true"
          viewBox="0 0 120 88"
          fill="none"
          className="pointer-events-none absolute -end-2 -top-2 h-22 w-28"
        >
          <circle cx="92" cy="24" r="36" fill="var(--fc-accent-soft)" />
          <circle cx="92" cy="24" r="22" stroke="var(--fc-accent)" strokeWidth="1.5" strokeDasharray="3 5" />
          <path d="M78 20L80.5 27L87.5 29.5L80.5 32L78 39L75.5 32L68.5 29.5L75.5 27L78 20Z" fill="var(--fc-accent)" />
        </svg>
      );
    case 1:
      return (
        <svg
          aria-hidden="true"
          viewBox="0 0 120 88"
          fill="none"
          className="pointer-events-none absolute -end-2 -top-2 h-22 w-28"
        >
          <circle cx="96" cy="20" r="32" fill="var(--fc-accent-soft)" />
          <circle cx="96" cy="20" r="16" fill="var(--fc-accent-alt)" />
          <path d="M68 20H58M75 39L68 46M96 46V56" stroke="var(--fc-accent)" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );
    case 2:
      return (
        <svg
          aria-hidden="true"
          viewBox="0 0 120 88"
          fill="none"
          className="pointer-events-none absolute -end-2 -top-2 h-22 w-28"
        >
          <path d="M110 6C84 6 66 24 66 50C92 50 110 32 110 6Z" fill="var(--fc-accent-soft)" />
          <path d="M110 6C92 24 78 38 66 50" stroke="var(--fc-accent)" strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="58" cy="26" r="4" fill="var(--fc-accent-alt)" />
        </svg>
      );
    case 3:
      return (
        <svg
          aria-hidden="true"
          viewBox="0 0 120 88"
          fill="none"
          className="pointer-events-none absolute -end-1 -top-1 h-22 w-28"
        >
          <circle cx="92" cy="26" r="30" fill="var(--fc-accent-soft)" />
          <path d="M62 38L102 18L88 56L79 42L62 38Z" fill="var(--fc-accent-alt)" />
          <path d="M79 42L102 18" stroke="var(--fc-accent)" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );
    case 4:
      return (
        <svg
          aria-hidden="true"
          viewBox="0 0 120 88"
          fill="none"
          className="pointer-events-none absolute -end-2 -top-2 h-22 w-28"
        >
          <rect x="64" y="-4" width="46" height="46" rx="12" transform="rotate(18 87 19)" fill="var(--fc-accent-soft)" />
          <rect x="74" y="8" width="26" height="26" rx="6" transform="rotate(40 87 21)" stroke="var(--fc-accent)" strokeWidth="1.6" />
        </svg>
      );
    default:
      return (
        <svg
          aria-hidden="true"
          viewBox="0 0 132 88"
          fill="none"
          className="pointer-events-none absolute -end-2 -top-2 h-22 w-32"
        >
          <path d="M18 0H132V50C114 62 96 42 76 52C56 62 36 42 18 32V0Z" fill="var(--fc-accent-soft)" />
          <circle cx="98" cy="28" r="8" fill="var(--fc-accent-alt)" />
          <circle cx="74" cy="20" r="4" fill="var(--fc-accent)" />
        </svg>
      );
  }
}

function ScoreRingIllustration({
  correct,
  total,
}: {
  correct: number;
  total: number;
}) {
  const pct = total > 0 ? Math.round((correct / total) * 100) : 0;
  const radius = 44;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - pct / 100);
  const ringColor =
    pct >= 80
      ? "var(--fc-correct-border)"
      : pct >= 50
        ? "var(--color-accent-600)"
        : "var(--fc-wrong-border)";

  return (
    <div className="relative mx-auto flex size-32 items-center justify-center">
      <svg viewBox="0 0 120 120" fill="none" className="size-full" aria-hidden="true">
        {/* Solid matte confetti dots */}
        <circle cx="16" cy="28" r="4" fill="#d69324" />
        <circle cx="106" cy="24" r="3.5" fill="#de6358" />
        <circle cx="108" cy="86" r="4.5" fill="#2e9a67" />
        <circle cx="14" cy="90" r="3.5" fill="#2667ff" />
        <rect x="26" y="8" width="6" height="6" rx="1.5" transform="rotate(24 29 11)" fill="#8468db" />
        <rect x="88" y="8" width="6" height="6" rx="1.5" transform="rotate(-18 91 11)" fill="#2d95a4" />
        {/* Track */}
        <circle
          cx="60"
          cy="60"
          r={radius}
          stroke="var(--color-background-tertiary-default)"
          strokeWidth="10"
        />
        {/* Progress arc */}
        <circle
          cx="60"
          cy="60"
          r={radius}
          stroke={ringColor}
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          transform="rotate(-90 60 60)"
          className="transition-[stroke-dashoffset] duration-500 ease-out"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-display text-title-1-semibold tracking-tight text-text-primary">
          {pct}%
        </span>
      </div>
    </div>
  );
}

function GlossyActionButton({
  onClick,
  children,
}: {
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group/pixel relative isolate inline-flex h-9 cursor-pointer items-center justify-center gap-1.5 overflow-hidden rounded-full bg-accent-600 px-4 text-caption-1-semibold text-text-white shadow-[var(--shadow-button-primary)] ring-1 ring-button-primary-ring transition-[scale,box-shadow] duration-150 ease-out hover:shadow-[var(--shadow-button-primary-hover)] active:scale-[0.985] focus-visible:ring-3 focus-visible:ring-accent-600/40 focus-visible:ring-offset-2 focus-visible:ring-offset-background-primary-default focus-visible:outline-none [text-shadow:0_1px_1px_color-mix(in_srgb,var(--color-accent-950)_35%,transparent)]"
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 rounded-[inherit] bg-[linear-gradient(180deg,rgb(255_255_255/0.12),transparent_45%,color-mix(in_srgb,var(--color-accent-950)_18%,transparent))]"
      />
      {children}
    </button>
  );
}

function OptionList({
  question,
  questionIndex,
  selection,
  onSelect,
}: {
  question: QuizQuestion;
  questionIndex: number;
  selection: number | undefined;
  onSelect: (optionIndex: number) => void;
}) {
  const answered = selection !== undefined;

  return (
    <div
      className="grid gap-2"
      role="group"
      aria-label={`Options for question ${questionIndex + 1}`}
    >
      {question.options.map((option, optionIndex) => {
        const isCorrect = optionIndex === question.correctIndex;
        const isChosen = selection === optionIndex;
        const letter = OPTION_LETTERS[optionIndex] ?? String(optionIndex + 1);

        return (
          <button
            key={optionIndex}
            type="button"
            disabled={answered}
            onClick={() => onSelect(optionIndex)}
            className={cx(
              "group/opt flex cursor-pointer items-start gap-3 rounded-2xl border px-3 py-2.5 text-start text-body-2-regular transition-[border-color,background-color,box-shadow,opacity] duration-150 focus-visible:ring-2 focus-visible:ring-border-focus-ring focus-visible:outline-none disabled:cursor-default sm:items-center sm:px-3.5 sm:py-3",
              !answered &&
                "border-border-button-default bg-background-secondary-default text-text-primary hover:border-[var(--fc-accent)] hover:bg-background-primary-default hover:shadow-xs",
              answered &&
                isCorrect &&
                "border-[var(--fc-correct-border)] bg-[var(--fc-correct-bg)] text-text-primary",
              answered &&
                isChosen &&
                !isCorrect &&
                "border-[var(--fc-wrong-border)] bg-[var(--fc-wrong-bg)] text-text-primary",
              answered &&
                !isCorrect &&
                !isChosen &&
                "border-separator-border bg-background-secondary-default text-text-tertiary",
            )}
          >
            <span
              className={cx(
                "flex size-7 shrink-0 items-center justify-center rounded-lg font-mono text-caption-1-semibold transition-colors",
                !answered &&
                  "bg-background-primary-default text-text-secondary ring-1 ring-border-button-default group-hover/opt:bg-[var(--fc-accent-soft)] group-hover/opt:text-[var(--fc-accent)] group-hover/opt:ring-transparent",
                answered && isCorrect && "bg-[var(--fc-correct-border)] text-text-white",
                answered && isChosen && !isCorrect && "bg-[var(--fc-wrong-border)] text-text-white",
                answered && !isCorrect && !isChosen && "bg-background-tertiary-default text-text-tertiary",
              )}
            >
              {answered && isCorrect ? (
                <Tick02Icon className="size-4" aria-hidden />
              ) : answered && isChosen && !isCorrect ? (
                <Cancel01Icon className="size-4" aria-hidden />
              ) : (
                letter
              )}
            </span>

            <span className="min-w-0 flex-1 leading-snug">{option}</span>
          </button>
        );
      })}
    </div>
  );
}

export function QuizViewer({
  questions,
  artifactId,
  isExpanded,
}: {
  questions: QuizQuestion[];
  artifactId?: string;
  isExpanded?: boolean;
}) {
  const storageKey = artifactId ? `flux_quiz_answers_${artifactId}` : null;
  const allIndices = React.useMemo(() => questions.map((_, i) => i), [questions]);

  const [selections, setSelections] = React.useState<Record<number, number>>({});
  const [mode, setMode] = React.useState<QuizMode>("focus");
  const [activeIndices, setActiveIndices] = React.useState<number[]>(allIndices);
  const [cursor, setCursor] = React.useState(0);
  const [showResults, setShowResults] = React.useState(false);

  React.useEffect(() => {
    if (!storageKey || typeof window === "undefined") return;
    try {
      const saved = window.localStorage.getItem(storageKey);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed === "object") {
          setSelections(parsed);
          return;
        }
      }
    } catch {
      // ignore invalid localStorage data
    }
    setSelections({});
  }, [storageKey]);

  const persistSelections = React.useCallback(
    (next: Record<number, number>) => {
      if (!storageKey || typeof window === "undefined") return;
      try {
        window.localStorage.setItem(storageKey, JSON.stringify(next));
      } catch {
        // ignore storage quota errors
      }
    },
    [storageKey],
  );

  const handleSelect = React.useCallback(
    (questionIndex: number, optionIndex: number) => {
      setSelections((current) => {
        if (current[questionIndex] !== undefined) return current;
        const next = { ...current, [questionIndex]: optionIndex };
        persistSelections(next);
        return next;
      });
    },
    [persistSelections],
  );

  const handleStartOver = React.useCallback(() => {
    setSelections({});
    setActiveIndices(allIndices);
    setCursor(0);
    setShowResults(false);
    setMode("focus");
    if (storageKey && typeof window !== "undefined") {
      try {
        window.localStorage.removeItem(storageKey);
      } catch {
        // ignore
      }
    }
  }, [allIndices, storageKey]);

  if (questions.length === 0) return null;

  const safeIndices = activeIndices.length > 0 ? activeIndices : allIndices;
  const safeCursor = Math.min(cursor, safeIndices.length - 1);
  const currentIndex = safeIndices[safeCursor] ?? 0;
  const currentQuestion = questions[currentIndex] ?? questions[0];
  const currentSelection = selections[currentIndex];
  const currentAnswered = currentSelection !== undefined;
  const currentTheme = currentIndex % THEME_COUNT;

  const answeredCount = Object.keys(selections).length;
  const correctCount = questions.reduce(
    (count, q, i) => (selections[i] === q.correctIndex ? count + 1 : count),
    0,
  );
  const missedIndices = allIndices.filter(
    (i) => selections[i] !== undefined && selections[i] !== questions[i].correctIndex,
  );

  const roundAnswered = safeIndices.filter((i) => selections[i] !== undefined).length;
  const roundCorrect = safeIndices.filter(
    (i) => selections[i] === questions[i].correctIndex,
  ).length;
  const allRoundAnswered = roundAnswered === safeIndices.length;

  // Consecutive correct streak across the current round up to latest answered question.
  let streak = 0;
  for (let i = safeCursor; i >= 0; i--) {
    const qIdx = safeIndices[i];
    const sel = selections[qIdx];
    if (sel === undefined) continue;
    if (sel === questions[qIdx].correctIndex) {
      streak++;
    } else {
      break;
    }
  }

  function handleRetryMissed() {
    if (missedIndices.length === 0) return;
    const next = { ...selections };
    for (const idx of missedIndices) delete next[idx];
    setSelections(next);
    persistSelections(next);
    setActiveIndices(missedIndices);
    setCursor(0);
    setShowResults(false);
    setMode("focus");
  }

  function go(delta: number) {
    setCursor((prev) => (prev + delta + safeIndices.length) % safeIndices.length);
  }

  function handleAdvance() {
    if (safeCursor < safeIndices.length - 1) {
      setCursor(safeCursor + 1);
    } else if (allRoundAnswered) {
      setShowResults(true);
    } else {
      const nextUnanswered = safeIndices.findIndex(
        (qIdx) => selections[qIdx] === undefined,
      );
      if (nextUnanswered !== -1) setCursor(nextUnanswered);
    }
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLDivElement>) {
    if (mode !== "focus" || showResults) return;
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      go(-1);
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      go(1);
    } else if (currentAnswered && e.key === "Enter") {
      e.preventDefault();
      handleAdvance();
    } else if (!currentAnswered) {
      const numIdx = Number(e.key) - 1;
      const letterIdx = OPTION_LETTERS.indexOf(
        e.key.toUpperCase() as (typeof OPTION_LETTERS)[number],
      );
      const picked = numIdx >= 0 && numIdx < currentQuestion.options.length
        ? numIdx
        : letterIdx >= 0 && letterIdx < currentQuestion.options.length
          ? letterIdx
          : -1;
      if (picked !== -1) {
        e.preventDefault();
        handleSelect(currentIndex, picked);
      }
    }
  }

  const topControls = (
    <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
      {mode === "focus" && !showResults ? (
        safeIndices.length <= 12 ? (
          <div className="flex min-w-0 items-center gap-2.5">
            <div
              role="tablist"
              aria-label="Quiz progress"
              className="flex min-w-0 flex-wrap items-center gap-1.5"
            >
              {safeIndices.map((qIdx, idx) => {
                const sel = selections[qIdx];
                const isCurrent = idx === safeCursor;
                const isRight = sel !== undefined && sel === questions[qIdx].correctIndex;
                const isWrong = sel !== undefined && sel !== questions[qIdx].correctIndex;
                return (
                  <button
                    key={qIdx}
                    type="button"
                    role="tab"
                    aria-selected={isCurrent}
                    aria-label={`Question ${idx + 1}${isRight ? " (correct)" : isWrong ? " (incorrect)" : ""}`}
                    onClick={() => setCursor(idx)}
                    className={cx(
                      `flux-fc-theme-${qIdx % THEME_COUNT}`,
                      "h-2 cursor-pointer rounded-full transition-all duration-200 focus-visible:ring-2 focus-visible:ring-border-focus-ring focus-visible:outline-none",
                      isCurrent
                        ? "w-6 bg-[var(--fc-accent)]"
                        : isRight
                          ? "w-2 bg-state-success-base"
                          : isWrong
                            ? "w-2 bg-border-error-default"
                            : "w-2 bg-background-tertiary-hover hover:bg-foreground-icon-tertiary",
                    )}
                  />
                );
              })}
            </div>
            <span className="shrink-0 font-mono text-caption-2-medium text-text-tertiary">
              {safeCursor + 1} / {safeIndices.length}
            </span>
          </div>
        ) : (
          <div className="flex min-w-0 flex-1 items-center gap-2">
            <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-background-tertiary-default">
              <div
                className="h-full rounded-full bg-accent-600 transition-[width] duration-300"
                style={{ width: `${((safeCursor + 1) / safeIndices.length) * 100}%` }}
              />
            </div>
            <span className="shrink-0 font-mono text-caption-2-medium text-text-secondary">
              {safeCursor + 1}/{safeIndices.length}
            </span>
          </div>
        )
      ) : (
        <p className="text-body-2-medium text-text-secondary">
          {answeredCount} of {questions.length} answered
          {answeredCount === questions.length ? ` · ${correctCount} correct` : ""}
        </p>
      )}

      <div className="flex shrink-0 items-center gap-1.5">
        <div
          role="group"
          aria-label="Quiz view mode"
          className="inline-flex items-center gap-0.5 rounded-full bg-segmented-control-background p-0.5 ring-1 ring-separator-border"
        >
          {(
            [
              { id: "focus", label: "Focus" },
              { id: "all", label: "All" },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={mode === item.id && !showResults}
              onClick={() => {
                setShowResults(false);
                setMode(item.id);
              }}
              className={cx(
                "cursor-pointer rounded-full px-2.5 py-0.5 text-caption-2-semibold transition-colors focus-visible:ring-2 focus-visible:ring-border-focus-ring focus-visible:outline-none",
                mode === item.id && !showResults
                  ? "bg-segmented-control-selected-background text-text-primary shadow-2xs"
                  : "text-text-secondary hover:text-text-primary",
              )}
            >
              {item.label}
            </button>
          ))}
        </div>

        {answeredCount > 0 ? (
          <button
            type="button"
            onClick={handleStartOver}
            title="Start over"
            aria-label="Start over"
            className="inline-flex size-7 cursor-pointer items-center justify-center rounded-full text-text-secondary transition-colors hover:bg-background-tertiary-default hover:text-text-primary focus-visible:ring-2 focus-visible:ring-border-focus-ring focus-visible:outline-none"
          >
            <RefreshIcon className="size-3.5" aria-hidden />
          </button>
        ) : null}
      </div>
    </div>
  );

  if (showResults) {
    const pct =
      safeIndices.length > 0
        ? Math.round((roundCorrect / safeIndices.length) * 100)
        : 0;
    const heading =
      pct === 100
        ? "Perfect score!"
        : pct >= 75
          ? "Great job!"
          : pct >= 50
            ? "Solid progress!"
            : "Nice warm-up!";

    return (
      <div
        className={cx(
          "flux-fc-enter mx-auto w-full select-none",
          isExpanded ? "max-w-2xl py-4" : "max-w-xl py-1",
        )}
      >
        {topControls}

        <div className="flex flex-col items-center rounded-3xl border border-border-button-default bg-background-primary-default px-5 py-8 text-center shadow-card sm:px-8 sm:py-10">
          <ScoreRingIllustration correct={roundCorrect} total={safeIndices.length} />

          <h3 className="font-display mt-3 text-title-2-semibold text-text-primary">
            {heading}
          </h3>
          <p className="mt-1.5 text-body-2-regular text-text-secondary">
            You answered{" "}
            <strong className="font-semibold text-text-primary">
              {roundCorrect} of {safeIndices.length}
            </strong>{" "}
            {safeIndices.length === 1 ? "question" : "questions"} correctly.
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
            {missedIndices.length > 0 ? (
              <GlossyActionButton onClick={handleRetryMissed}>
                Retry {missedIndices.length} missed
              </GlossyActionButton>
            ) : null}

            <button
              type="button"
              onClick={() => {
                setShowResults(false);
                setMode("all");
              }}
              className="inline-flex h-9 cursor-pointer items-center justify-center rounded-full border border-border-button-default bg-background-secondary-default px-4 text-caption-1-semibold text-text-primary transition-colors hover:border-border-button-hover focus-visible:ring-2 focus-visible:ring-border-focus-ring focus-visible:outline-none"
            >
              Review answers
            </button>

            <button
              type="button"
              onClick={handleStartOver}
              className="inline-flex h-9 cursor-pointer items-center justify-center gap-1.5 rounded-full px-3.5 text-caption-1-semibold text-text-secondary transition-colors hover:bg-background-secondary-default hover:text-text-primary focus-visible:ring-2 focus-visible:ring-border-focus-ring focus-visible:outline-none"
            >
              <RefreshIcon className="size-3.5" aria-hidden />
              <span>Start over</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (mode === "all") {
    return (
      <div
        className={cx(
          "mx-auto w-full",
          isExpanded ? "max-w-3xl py-2 md:max-w-4xl" : "max-w-2xl",
        )}
      >
        {topControls}

        <ol className="space-y-4">
          {questions.map((question, qIndex) => {
            const selection = selections[qIndex];
            const answered = selection !== undefined;
            const isRight = answered && selection === question.correctIndex;

            return (
              <li
                key={qIndex}
                className={cx(
                  `flux-fc-theme-${qIndex % THEME_COUNT}`,
                  "overflow-hidden rounded-3xl border border-[var(--fc-border)] bg-background-primary-default shadow-card",
                )}
              >
                <div className="relative overflow-hidden border-b border-[var(--fc-border)] bg-[var(--fc-bg)] px-4 py-3 sm:px-5 sm:py-3.5">
                  <QuestionBannerArtwork theme={qIndex} />
                  <div className="relative z-10 flex items-start justify-between gap-3">
                    <p className="font-display text-body-medium leading-snug text-text-primary sm:text-headline-semibold">
                      <span className="me-2 font-mono text-caption-1-semibold text-[var(--fc-accent)]">
                        {String(qIndex + 1).padStart(2, "0")}
                      </span>
                      {question.question}
                    </p>
                    {answered ? (
                      <span
                        className={cx(
                          "mt-0.5 shrink-0 text-caption-2-semibold",
                          isRight ? "text-state-success-text" : "text-text-error-primary",
                        )}
                      >
                        {isRight ? "Correct" : "Missed"}
                      </span>
                    ) : null}
                  </div>
                </div>

                <div className="p-3.5 sm:p-4">
                  <OptionList
                    question={question}
                    questionIndex={qIndex}
                    selection={selection}
                    onSelect={(optIdx) => handleSelect(qIndex, optIdx)}
                  />

                  {answered && question.explanation ? (
                    <p className="mt-3.5 rounded-2xl bg-background-secondary-default px-3.5 py-2.5 text-body-2-regular leading-relaxed text-text-secondary">
                      {question.explanation}
                    </p>
                  ) : null}
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    );
  }

  // Focus mode (default): one colorful, tactile question card at a time.
  const isCurrentCorrect = currentAnswered && currentSelection === currentQuestion.correctIndex;

  return (
    <div
      tabIndex={0}
      onKeyDown={handleKeyDown}
      className={cx(
        "mx-auto w-full outline-none",
        isExpanded ? "max-w-2xl py-3 md:max-w-3xl" : "max-w-xl",
      )}
    >
      {topControls}

      <div
        key={currentIndex}
        className={cx(
          `flux-fc-theme-${currentTheme}`,
          "flux-fc-enter overflow-hidden rounded-3xl border border-[var(--fc-border)] bg-background-primary-default shadow-card",
        )}
      >
        <div className="relative overflow-hidden border-b border-[var(--fc-border)] bg-[var(--fc-bg)] px-4 py-3.5 sm:px-5 sm:py-4">
          <QuestionBannerArtwork theme={currentTheme} />

          <div className="relative z-10 flex items-start justify-between gap-3">
            <p
              className={cx(
                "font-display min-w-0 flex-1 break-words text-balance text-text-primary",
                isExpanded
                  ? "text-headline-semibold sm:text-title-3-semibold"
                  : "text-body-medium sm:text-headline-semibold",
              )}
            >
              {currentQuestion.question}
            </p>

            {streak >= 2 ? (
              <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[var(--fc-accent-soft)] px-2 py-0.5 text-caption-2-semibold text-[var(--fc-accent)]">
                <StreakSparkGlyph />
                <span>{streak}</span>
              </span>
            ) : null}
          </div>
        </div>

        <div className="p-3.5 sm:p-4">
          <OptionList
            question={currentQuestion}
            questionIndex={currentIndex}
            selection={currentSelection}
            onSelect={(optIdx) => handleSelect(currentIndex, optIdx)}
          />

          {currentAnswered ? (
            <div className="flux-fc-enter mt-4 rounded-2xl bg-background-secondary-default px-4 py-3">
              <p
                className={cx(
                  "text-caption-1-semibold",
                  isCurrentCorrect ? "text-state-success-text" : "text-text-error-primary",
                )}
              >
                {isCurrentCorrect ? "Correct!" : "Not quite"}
              </p>
              {currentQuestion.explanation ? (
                <p className="mt-1 text-body-2-regular leading-relaxed text-text-secondary">
                  {currentQuestion.explanation}
                </p>
              ) : null}
            </div>
          ) : null}
        </div>
      </div>

      {/* Footer navigation */}
      <div className="mt-4 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => go(-1)}
          aria-label="Previous question"
          className="inline-flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-border-button-default bg-background-primary-default text-foreground-icon-secondary transition-colors hover:border-border-button-hover hover:text-foreground-icon-primary focus-visible:ring-2 focus-visible:ring-border-focus-ring focus-visible:outline-none"
        >
          <ArrowLeft02Icon className="size-4 rtl:rotate-180" aria-hidden />
        </button>

        {currentAnswered ? (
          <GlossyActionButton onClick={handleAdvance}>
            <span>
              {allRoundAnswered && safeCursor === safeIndices.length - 1
                ? "See results"
                : safeCursor < safeIndices.length - 1
                  ? "Next question"
                  : "Next unanswered"}
            </span>
            <ArrowRight02Icon className="size-3.5 rtl:rotate-180" aria-hidden />
          </GlossyActionButton>
        ) : (
          <span className="text-caption-1-medium text-text-tertiary">
            Pick an answer{isExpanded ? " or press 1 to 4" : ""}
          </span>
        )}

        <button
          type="button"
          onClick={() => go(1)}
          aria-label="Next question"
          className="inline-flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-border-button-default bg-background-primary-default text-foreground-icon-secondary transition-colors hover:border-border-button-hover hover:text-foreground-icon-primary focus-visible:ring-2 focus-visible:ring-border-focus-ring focus-visible:outline-none"
        >
          <ArrowRight02Icon className="size-4 rtl:rotate-180" aria-hidden />
        </button>
      </div>
    </div>
  );
}
