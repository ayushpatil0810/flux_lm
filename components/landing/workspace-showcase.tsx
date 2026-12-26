"use client";

import * as React from "react";
import {
  Add01Icon,
  ArrowLeft02Icon,
  ArrowUp02Icon,
  BookOpen01Icon,
  Cancel01Icon,
  Globe02Icon,
  Pdf01Icon,
  Tick02Icon,
  Xls01Icon,
  YoutubeIcon,
} from "@/components/foundations/icons";
import { FluxLogo } from "@/components/foundations/logo/flux-logo";
import { cx } from "@/utils/cx";

interface DemoSource {
  id: string;
  label: "1" | "2" | "3";
  title: string;
  meta: string;
  locator: string;
  format: "pdf" | "youtube" | "xlsx" | "website";
  excerpt: string;
}

const DEMO_SOURCES: DemoSource[] = [
  {
    id: "sleep-pdf",
    label: "1",
    title: "Sleep_Study_2026.pdf",
    meta: "PDF · 18 pages",
    locator: "Page 12",
    format: "pdf",
    excerpt:
      "A 20-minute afternoon nap improved memory scores by 18% without making it harder to fall asleep at night.",
  },
  {
    id: "sleep-yt",
    label: "2",
    title: "Dr_Walker_Sleep_Talk.youtube",
    meta: "YouTube · 42:10",
    locator: "14:20",
    format: "youtube",
    excerpt:
      "“Napping after 3 PM, or longer than 30 minutes, clears away too much sleep pressure and makes deep sleep harder that night.”",
  },
  {
    id: "focus-xlsx",
    label: "3",
    title: "Weekly_Focus_Log.xlsx",
    meta: "Excel · 4 weeks",
    locator: "Week 4",
    format: "xlsx",
    excerpt:
      "Days with a 20-min nap before 2 PM: avg focus 8.6 / 10. Days with naps after 4 PM: next-morning focus 6.1 / 10.",
  },
  {
    id: "harvard-web",
    label: "1",
    title: "Harvard_Health_Sleep.web",
    meta: "Web article",
    locator: "Section 2",
    format: "website",
    excerpt:
      "Short power naps work best in the early afternoon, paired with bright morning sunlight to keep your body clock steady.",
  },
];

function FormatIcon({
  format,
  className,
}: {
  format: DemoSource["format"];
  className?: string;
}) {
  switch (format) {
    case "pdf":
      return <Pdf01Icon className={cx("size-4 shrink-0 text-text-error-primary", className)} aria-hidden />;
    case "youtube":
      return <YoutubeIcon className={cx("size-4 shrink-0 text-text-error-primary", className)} aria-hidden />;
    case "xlsx":
      return <Xls01Icon className={cx("size-4 shrink-0 text-state-success-text", className)} aria-hidden />;
    default:
      return <Globe02Icon className={cx("size-4 shrink-0 text-text-accent", className)} aria-hidden />;
  }
}

type ArtifactTab = "flashcards" | "mindmap" | "quiz";
type MobilePane = "chat" | "sources" | "artifacts";

const QUIZ_OPTIONS = [
  "It raises caffeine tolerance",
  "It makes deep sleep harder at night",
  "It shortens morning sunlight exposure",
];
const QUIZ_CORRECT = 1;

export function WorkspaceShowcase() {
  const [selectedSourceId, setSelectedSourceId] = React.useState<string>("sleep-pdf");
  const [showPreview, setShowPreview] = React.useState(true);
  const [artifactTab, setArtifactTab] = React.useState<ArtifactTab>("flashcards");
  const [flipped, setFlipped] = React.useState(false);
  const [quizChoice, setQuizChoice] = React.useState<number | null>(null);
  const [mobilePane, setMobilePane] = React.useState<MobilePane>("chat");
  const [pulseAdd, setPulseAdd] = React.useState(false);

  const activeSource =
    DEMO_SOURCES.find((src) => src.id === selectedSourceId) ?? DEMO_SOURCES[0];

  function openCitation(sourceId: string) {
    setSelectedSourceId(sourceId);
    setShowPreview(true);
    setMobilePane("sources");
  }

  function CitationBtn({
    num,
    sourceId,
  }: {
    num: "1" | "2" | "3";
    sourceId: string;
  }) {
    const isActive = showPreview && selectedSourceId === sourceId;
    return (
      <button
        type="button"
        aria-pressed={isActive}
        aria-label={`Show quote from source ${num}`}
        onClick={() => openCitation(sourceId)}
        className={cx(
          "mx-0.5 inline-flex h-5 min-w-5 cursor-pointer items-center justify-center rounded-md px-1 align-baseline font-mono text-caption-2-semibold transition-colors focus-visible:ring-2 focus-visible:ring-border-focus-ring focus-visible:outline-none",
          isActive
            ? "bg-accent-600 text-text-white"
            : "bg-background-tertiary-default text-text-primary hover:bg-badge-new-background hover:text-badge-new-text",
        )}
      >
        {num}
      </button>
    );
  }

  const sourcesPane = (
    <div className="flex h-full flex-col gap-2.5 rounded-3xl bg-background-secondary-default p-3 ring-1 ring-separator-border">
      {showPreview ? (
        <>
          <div className="flex items-center justify-between gap-2 pb-1">
            <button
              type="button"
              onClick={() => setShowPreview(false)}
              className="inline-flex cursor-pointer items-center gap-1 rounded-lg px-1.5 py-1 text-caption-1-semibold text-text-secondary transition-colors hover:bg-background-secondary-hover hover:text-text-primary focus-visible:ring-2 focus-visible:ring-border-focus-ring focus-visible:outline-none"
            >
              <ArrowLeft02Icon className="size-3.5 rtl:rotate-180" aria-hidden />
              <span>Your files</span>
            </button>
            <span className="rounded-md bg-badge-new-background px-1.5 py-0.5 font-mono text-caption-2-semibold text-badge-new-text">
              {activeSource.locator}
            </span>
          </div>

          <div className="flex flex-1 flex-col gap-3 rounded-2xl bg-background-primary-default p-3.5 shadow-2xs">
            <div className="flex items-center gap-2 border-b border-separator-border pb-2.5">
              <FormatIcon format={activeSource.format} />
              <div className="min-w-0 flex-1">
                <p className="truncate text-caption-1-semibold text-text-primary">
                  {activeSource.title}
                </p>
                <p className="font-mono text-caption-2-regular text-text-tertiary">
                  {activeSource.meta}
                </p>
              </div>
            </div>

            <blockquote className="border-s-2 border-accent-600 ps-3 text-body-2-regular leading-relaxed text-text-primary">
              {activeSource.excerpt}
            </blockquote>

            <div className="mt-auto space-y-2 pt-2" aria-hidden="true">
              <div className="h-2 w-full rounded-full bg-background-secondary-default" />
              <div className="h-2 w-11/12 rounded-full bg-background-secondary-default" />
              <div className="h-2 w-4/5 rounded-full bg-background-secondary-default" />
              <div className="h-2 w-3/4 rounded-full bg-background-secondary-default" />
            </div>
          </div>
        </>
      ) : (
        <>
          <div className="flex items-center justify-between px-1">
            <div className="flex items-center gap-2">
              <span className="text-body-2-semibold text-text-secondary">
                Sources
              </span>
              <span className="font-mono text-caption-1-regular text-text-tertiary">
                {DEMO_SOURCES.length}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              setPulseAdd(true);
              setTimeout(() => setPulseAdd(false), 600);
            }}
            className={cx(
              "relative isolate inline-flex h-8 w-full cursor-pointer items-center justify-between overflow-hidden rounded-full bg-accent-600 ps-3 pe-2 text-caption-1-medium text-text-white shadow-[var(--shadow-button-primary)] ring-1 ring-button-primary-ring transition-[scale,box-shadow] duration-150 ease-out active:scale-[0.985] focus-visible:ring-2 focus-visible:ring-border-focus-ring focus-visible:outline-none [text-shadow:0_1px_1px_color-mix(in_srgb,var(--color-accent-950)_35%,transparent)]",
              pulseAdd && "scale-[0.985]",
            )}
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 -z-10 rounded-[inherit] bg-[linear-gradient(180deg,rgb(255_255_255/0.12),transparent_45%,color-mix(in_srgb,var(--color-accent-950)_18%,transparent))]"
            />
            <span>Add source</span>
            <Add01Icon className="size-3.5 shrink-0" aria-hidden />
          </button>

          <ul className="mt-1 flex flex-col gap-0.5">
            {DEMO_SOURCES.map((src) => (
              <li key={src.id}>
                <button
                  type="button"
                  onClick={() => openCitation(src.id)}
                  className={cx(
                    "flex w-full cursor-pointer items-center gap-2 rounded-xl px-2 py-2 text-start transition-colors focus-visible:ring-2 focus-visible:ring-border-focus-ring focus-visible:outline-none",
                    selectedSourceId === src.id
                      ? "bg-background-primary-default shadow-2xs"
                      : "hover:bg-background-secondary-hover",
                  )}
                >
                  <FormatIcon format={src.format} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-caption-1-medium text-text-primary">
                      {src.title}
                    </p>
                    <p className="font-mono text-caption-2-regular text-text-tertiary">
                      {src.locator}
                    </p>
                  </div>
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );

  const chatPane = (
    <div className="flex h-full flex-col rounded-3xl bg-background-secondary-default ring-1 ring-separator-border">
      <div className="flex h-11 shrink-0 items-center justify-between gap-2 border-b border-separator-border px-3.5">
        <div className="flex min-w-0 items-center gap-2">
          <FluxLogo className="size-4.5 shrink-0" />
          <span aria-hidden className="text-caption-1-regular text-text-tertiary">
            /
          </span>
          <span className="truncate text-body-2-medium text-text-primary">
            Sleep &amp; Focus Notes
          </span>
        </div>
        <span className="hidden shrink-0 rounded-md bg-background-primary-default px-1.5 py-0.5 font-mono text-caption-2-medium text-text-tertiary sm:inline">
          Example
        </span>
      </div>

      <div className="flex flex-1 flex-col justify-center gap-4 p-4 sm:p-5">
        <div className="ms-auto max-w-[85%] rounded-2xl bg-accent-600 px-3.5 py-2.5 text-body-2-regular text-text-white shadow-card">
          Why do the study and the video disagree on afternoon naps?
        </div>

        <div className="space-y-2.5 text-body-2-regular leading-relaxed text-text-primary">
          <p>
            The PDF study found that a{" "}
            <strong className="font-semibold text-text-primary">
              20-minute nap
            </strong>{" "}
            boosted afternoon memory by{" "}
            <strong className="font-semibold text-text-primary">18%</strong>{" "}
            without hurting bedtime
            <CitationBtn num="1" sourceId="sleep-pdf" />.
          </p>
          <p>
            The YouTube talk warns that napping{" "}
            <strong className="font-semibold text-text-primary">
              after 3 PM
            </strong>
            , or longer than 30 minutes, makes deep sleep harder that night
            <CitationBtn num="2" sourceId="sleep-yt" />. Your weekly log shows
            the same thing: late naps dropped next-morning focus scores
            <CitationBtn num="3" sourceId="focus-xlsx" />.
          </p>
          <p className="pt-1 text-caption-1-regular text-text-tertiary">
            Tap any number to see the exact quote on the left.
          </p>
        </div>
      </div>

      <div className="shrink-0 p-3 pt-0">
        <div className="flex h-11 items-center gap-2 rounded-full bg-background-primary-default p-1.5 ps-3 shadow-xs">
          <BookOpen01Icon
            className="size-4 shrink-0 text-text-accent"
            aria-hidden
          />
          <span className="flex-1 truncate text-caption-1-regular text-text-tertiary">
            Ask anything about your 4 files…
          </span>
          <span
            aria-hidden
            className="inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-accent-600 text-text-white shadow-[var(--shadow-button-primary)] ring-1 ring-button-primary-ring"
          >
            <ArrowUp02Icon className="size-4" />
          </span>
        </div>
      </div>
    </div>
  );

  const artifactsPane = (
    <div className="flex h-full flex-col gap-3 rounded-3xl bg-background-secondary-default p-3 ring-1 ring-separator-border">
      <div className="flex items-center justify-between px-1">
        <span className="text-body-2-semibold text-text-secondary">
          Study tools
        </span>
      </div>

      <div
        role="tablist"
        aria-label="Preview study tool"
        className="grid grid-cols-3 gap-1 rounded-xl bg-segmented-control-background p-1 ring-1 ring-separator-border"
      >
        {(
          [
            { id: "flashcards", label: "Cards" },
            { id: "mindmap", label: "Map" },
            { id: "quiz", label: "Quiz" },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={artifactTab === tab.id}
            onClick={() => setArtifactTab(tab.id)}
            className={cx(
              "cursor-pointer rounded-lg py-1 text-caption-1-medium transition-colors focus-visible:ring-2 focus-visible:ring-border-focus-ring focus-visible:outline-none",
              artifactTab === tab.id
                ? "bg-segmented-control-selected-background text-text-primary shadow-2xs"
                : "text-text-secondary hover:text-text-primary",
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="flex flex-1 flex-col">
        {artifactTab === "flashcards" && (
          <button
            type="button"
            aria-pressed={flipped}
            onClick={() => setFlipped((f) => !f)}
            className={cx(
              "flux-fc-theme-0 relative flex min-h-[210px] flex-1 cursor-pointer flex-col justify-between overflow-hidden rounded-2xl border p-4 text-start shadow-xs transition-colors focus-visible:ring-2 focus-visible:ring-border-focus-ring focus-visible:outline-none",
              flipped
                ? "border-[var(--fc-border)] bg-[var(--fc-bg-back)]"
                : "border-[var(--fc-border)] bg-[var(--fc-bg)]",
            )}
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 110 92"
              fill="none"
              className="pointer-events-none absolute -end-2 -top-2 h-20 w-24"
            >
              <circle cx="84" cy="22" r="34" fill="var(--fc-accent-soft)" />
              <path
                d="M72 18L74.5 25L81.5 27.5L74.5 30L72 37L69.5 30L62.5 27.5L69.5 25L72 18Z"
                fill="var(--fc-accent)"
              />
            </svg>

            <div className="relative z-10 flex w-full items-center justify-start">
              <span className="inline-flex items-center rounded-full bg-[var(--fc-accent-soft)] px-2 py-0.5 text-caption-2-semibold text-[var(--fc-accent)]">
                {flipped ? "Answer" : "Question"}
              </span>
            </div>

            <p className="font-display relative z-10 my-auto py-3 text-body-2-semibold leading-relaxed text-text-primary">
              {flipped
                ? "Around 20 minutes, finished before 3 PM."
                : "When should you take a nap so it helps memory without hurting night sleep?"}
            </p>

            <div className="relative z-10 flex w-full items-center justify-between gap-2">
              <span className="text-caption-2-regular text-text-tertiary">
                {flipped ? "Tap to see question" : "Tap to flip card"}
              </span>
              <span className="font-mono text-caption-2-semibold text-[var(--fc-accent)]">
                #01
              </span>
            </div>
          </button>
        )}

        {artifactTab === "mindmap" && (
          <div className="flex min-h-[210px] flex-1 items-center justify-center rounded-2xl border border-border-button-default bg-background-primary-default p-3 shadow-2xs">
            <svg
              viewBox="0 0 220 180"
              fill="none"
              role="img"
              aria-label="Mind map connecting Better sleep to 20-minute naps, Before 3 PM, and Morning light"
              className="h-auto w-full"
            >
              <path d="M 86 90 C 106 90, 108 38, 126 38" stroke="var(--color-accent-600)" strokeWidth="1.5" />
              <path d="M 86 90 L 126 90" stroke="var(--color-accent-600)" strokeWidth="1.5" />
              <path d="M 86 90 C 106 90, 108 142, 126 142" stroke="var(--color-border-button-hover)" strokeWidth="1.5" />

              <rect x="6" y="72" width="80" height="36" rx="10" fill="var(--color-text-primary)" />
              <text x="46" y="94" textAnchor="middle" fill="var(--color-background-full)" fontSize="11" fontWeight="600" fontFamily="var(--font-inter), sans-serif">
                Better sleep
              </text>

              <rect x="126" y="22" width="88" height="32" rx="8" fill="var(--color-background-secondary-default)" stroke="var(--color-border-button-default)" />
              <text x="170" y="42" textAnchor="middle" fill="var(--color-text-primary)" fontSize="11" fontWeight="500" fontFamily="var(--font-inter), sans-serif">
                20-min naps
              </text>

              <rect x="126" y="74" width="88" height="32" rx="8" fill="var(--color-background-secondary-default)" stroke="var(--color-border-button-default)" />
              <text x="170" y="94" textAnchor="middle" fill="var(--color-text-primary)" fontSize="11" fontWeight="500" fontFamily="var(--font-inter), sans-serif">
                Before 3 PM
              </text>

              <rect x="126" y="126" width="88" height="32" rx="8" fill="var(--color-background-secondary-default)" stroke="var(--color-border-button-default)" />
              <text x="170" y="146" textAnchor="middle" fill="var(--color-text-primary)" fontSize="11" fontWeight="500" fontFamily="var(--font-inter), sans-serif">
                Morning light
              </text>
            </svg>
          </div>
        )}

        {artifactTab === "quiz" && (
          <div className="flux-fc-theme-1 flex min-h-[210px] flex-1 flex-col overflow-hidden rounded-2xl border border-[var(--fc-border)] bg-background-primary-default shadow-xs">
            <div className="border-b border-[var(--fc-border)] bg-[var(--fc-bg)] p-3">
              <p className="font-mono text-caption-2-semibold text-[var(--fc-accent)]">
                Question 01
              </p>
              <p className="mt-1 text-caption-1-semibold leading-snug text-text-primary">
                Why does the video warn against napping after 3 PM?
              </p>
            </div>
            <div className="flex flex-1 flex-col gap-1.5 p-3">
              {QUIZ_OPTIONS.map((opt, idx) => {
                const answered = quizChoice !== null;
                const isCorrect = idx === QUIZ_CORRECT;
                const isChosen = quizChoice === idx;
                const letter = String.fromCharCode(65 + idx);
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setQuizChoice(idx)}
                    className={cx(
                      "flex cursor-pointer items-center gap-2 rounded-xl border px-2 py-1.5 text-start text-caption-1-regular transition-colors focus-visible:ring-2 focus-visible:ring-border-focus-ring focus-visible:outline-none",
                      !answered &&
                        "border-border-button-default bg-background-secondary-default text-text-primary hover:border-[var(--fc-accent)]",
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
                        "flex size-5 shrink-0 items-center justify-center rounded-md font-mono text-caption-2-semibold",
                        !answered && "bg-background-primary-default text-text-secondary ring-1 ring-border-button-default",
                        answered && isCorrect && "bg-[var(--fc-correct-border)] text-text-white",
                        answered && isChosen && !isCorrect && "bg-[var(--fc-wrong-border)] text-text-white",
                        answered && !isCorrect && !isChosen && "bg-background-tertiary-default text-text-tertiary",
                      )}
                    >
                      {answered && isCorrect ? (
                        <Tick02Icon className="size-3" aria-hidden />
                      ) : answered && isChosen && !isCorrect ? (
                        <Cancel01Icon className="size-3" aria-hidden />
                      ) : (
                        letter
                      )}
                    </span>
                    <span className="leading-snug">{opt}</span>
                  </button>
                );
              })}
              {quizChoice !== null ? (
                <button
                  type="button"
                  onClick={() => setQuizChoice(null)}
                  className="mt-auto self-end cursor-pointer pt-1 text-caption-2-medium text-text-accent hover:underline"
                >
                  Try again
                </button>
              ) : null}
            </div>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="mx-auto w-full max-w-6xl">
      <div className="mb-3 flex justify-center lg:hidden">
        <div
          role="tablist"
          aria-label="Workspace preview"
          className="inline-flex items-center gap-1 rounded-full bg-background-secondary-default p-1 ring-1 ring-separator-border"
        >
          {(
            [
              { id: "sources", label: "Sources" },
              { id: "chat", label: "Chat" },
              { id: "artifacts", label: "Study tools" },
            ] as const
          ).map((pane) => (
            <button
              key={pane.id}
              type="button"
              role="tab"
              aria-selected={mobilePane === pane.id}
              onClick={() => setMobilePane(pane.id)}
              className={cx(
                "cursor-pointer rounded-full px-3.5 py-1.5 text-caption-1-medium transition-colors focus-visible:ring-2 focus-visible:ring-border-focus-ring focus-visible:outline-none",
                mobilePane === pane.id
                  ? "bg-background-primary-default text-text-primary shadow-xs"
                  : "text-text-secondary hover:text-text-primary",
              )}
            >
              {pane.label}
            </button>
          ))}
        </div>
      </div>

      <div className="hidden min-h-[396px] grid-cols-[240px_1fr_248px] gap-3 lg:grid">
        {sourcesPane}
        {chatPane}
        {artifactsPane}
      </div>

      <div className="min-h-[360px] lg:hidden">
        {mobilePane === "sources"
          ? sourcesPane
          : mobilePane === "artifacts"
            ? artifactsPane
            : chatPane}
      </div>
    </div>
  );
}
