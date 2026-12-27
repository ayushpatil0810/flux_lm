"use client";

import * as React from "react";
import type { ArtifactType } from "@/lib/api";
import {
  ARTIFACT_TYPE_LABELS,
  ARTIFACT_TYPE_ORDER,
  ArtifactTypeIcon,
} from "@/components/flux/artifacts/artifact-meta";
import {
  FlashcardsViewer,
  type Flashcard,
} from "@/components/flux/artifacts/flashcards-viewer";
import {
  QuizViewer,
  type QuizQuestion,
} from "@/components/flux/artifacts/quiz-viewer";
import { handleTablistKeyDown } from "@/components/landing/tablist-keyboard";
import { cx } from "@/utils/cx";

const FRIENDLY_DESCRIPTIONS: Record<ArtifactType, string> = {
  SUMMARY: "A short, clear wrap-up of everything in your files.",
  TAKEAWAYS: "The biggest ideas pulled out as an easy-to-scan list.",
  FLASHCARDS: "Flip-to-reveal cards built straight from your notes.",
  QUIZ: "Quick practice questions with helpful explanations.",
  MINDMAP: "A visual map showing how your ideas connect.",
  REPORT: "A neatly organized write-up broken into clear sections.",
};

const LANDING_FLASHCARDS: Flashcard[] = [
  {
    front: "What two habits from your notes help keep your body clock steady?",
    back: "Pair a short early-afternoon nap with bright morning sunlight.",
  },
  {
    front: "How much did a 20-minute nap lift afternoon memory scores?",
    back: "By 18%, without making it harder to fall asleep at night.",
  },
  {
    front: "When should you wrap up naps to protect deep sleep?",
    back: "Before 3 PM, and keep them under 30 minutes.",
  },
  {
    front: "What happened in the weekly log when naps started past 4 PM?",
    back: "Next-morning focus dropped to 6.1 out of 10, compared to 8.6 after early naps.",
  },
];

const LANDING_QUIZ: QuizQuestion[] = [
  {
    question:
      "In your weekly log, what happened to next-morning focus after a nap taken past 4 PM?",
    options: [
      "Focus stayed about the same",
      "Focus dropped to 6.1 out of 10",
      "Focus jumped to 9.4 out of 10",
    ],
    correctIndex: 1,
    explanation:
      "From Weekly_Focus_Log.xlsx (Week 4): naps after 4 PM averaged 6.1 / 10 the next morning, compared to 8.6 / 10 for early naps.",
  },
  {
    question:
      "According to the sleep talk, why do long afternoon naps make bedtime harder?",
    options: [
      "They raise caffeine sensitivity",
      "They clear away too much sleep pressure",
      "They block morning sunlight",
    ],
    correctIndex: 1,
    explanation:
      "From Dr_Walker_Sleep_Talk (14:20): napping past 3 PM or longer than 30 minutes clears sleep pressure needed for deep sleep.",
  },
  {
    question:
      "How long should an afternoon nap be to boost memory without delaying bedtime?",
    options: [
      "Around 20 minutes",
      "About 60 minutes",
      "90 minutes after dinner",
    ],
    correctIndex: 0,
    explanation:
      "From Sleep_Study_2026.pdf (Page 12): participants taking a 20-minute nap improved recall scores by 18% without hurting bedtime.",
  },
];

const MINDMAP_BRANCHES = [
  {
    id: "naps",
    label: "20-min naps",
    y: 42,
    note: "Boosted afternoon recall scores by 18% without delaying bedtime.",
    source: "Sleep_Study_2026.pdf · Page 12",
  },
  {
    id: "timing",
    label: "Before 3 PM",
    y: 108,
    note: "Keeps nighttime sleep pressure intact so deep sleep comes easily.",
    source: "Dr_Walker_Sleep_Talk · 14:20",
  },
  {
    id: "light",
    label: "Morning light",
    y: 174,
    note: "Anchors your body clock for steadier afternoon focus scores.",
    source: "Lecture_Notes.docx · Section 3",
  },
] as const;

export function ArtifactsShowcase() {
  const [selected, setSelected] = React.useState<ArtifactType>("FLASHCARDS");
  const [activeBranch, setActiveBranch] = React.useState<string>("timing");

  const activeBranchInfo =
    MINDMAP_BRANCHES.find((b) => b.id === activeBranch) ?? MINDMAP_BRANCHES[1];

  function renderPreview() {
    switch (selected) {
      case "SUMMARY":
        return (
          <div className="space-y-4 rounded-2xl border border-border-button-default bg-background-primary-default p-5 shadow-card sm:p-6">
            <h3 className="text-headline-semibold text-text-primary">
              Short wrap-up
            </h3>
            <p className="text-body-regular leading-relaxed text-text-primary">
              Your study PDF, YouTube talk, and weekly log all agree on one
              simple rule: short naps help you focus, as long as you take them
              early in the afternoon.
            </p>
            <p className="border-s-2 border-accent-600 ps-3.5 text-body-2-regular leading-relaxed text-text-secondary">
              Napping after 3 PM, or sleeping past 30 minutes, makes it harder
              to fall into deep sleep at night and leaves you groggier the next
              morning.
            </p>
            <p className="pt-1 font-mono text-caption-2-regular text-text-tertiary">
              Sleep_Study_2026.pdf · Dr_Walker_Sleep_Talk · Weekly_Focus_Log.xlsx
            </p>
          </div>
        );

      case "TAKEAWAYS":
        return (
          <ol className="space-y-3">
            {[
              {
                text: "A 20-minute nap boosted afternoon memory by 18%.",
                source: "Sleep_Study_2026.pdf · Page 12",
              },
              {
                text: "Keep naps before 3 PM so nighttime sleep stays deep.",
                source: "Dr_Walker_Sleep_Talk · 14:20",
              },
              {
                text: "Bright morning light helps keep your energy steady all day.",
                source: "Lecture_Notes.docx · Section 3",
              },
            ].map((item, idx) => (
              <li
                key={item.text}
                className="flex items-start gap-3.5 rounded-2xl border border-border-button-default bg-background-primary-default p-4 shadow-xs"
              >
                <span className="mt-0.5 shrink-0 font-mono text-caption-1-semibold text-text-accent">
                  {String(idx + 1).padStart(2, "0")}
                </span>
                <div className="min-w-0">
                  <p className="text-body-2-medium leading-relaxed text-text-primary">
                    {item.text}
                  </p>
                  <p className="mt-1 font-mono text-caption-2-regular text-text-tertiary">
                    {item.source}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        );

      case "FLASHCARDS":
        return <FlashcardsViewer cards={LANDING_FLASHCARDS} />;

      case "QUIZ":
        return <QuizViewer questions={LANDING_QUIZ} />;

      case "MINDMAP":
        return (
          <div className="rounded-2xl border border-border-button-default bg-background-primary-default p-4 shadow-card sm:p-5">
            <svg
              viewBox="0 0 420 216"
              fill="none"
              role="img"
              aria-label="Interactive mind map connecting Better sleep to 20-min naps, Before 3 PM, and Morning light"
              className="h-auto w-full"
            >
              {MINDMAP_BRANCHES.map((branch) => {
                const isActive = activeBranch === branch.id;
                return (
                  <path
                    key={branch.id}
                    d={`M 164 108 C 206 108, 210 ${branch.y}, 250 ${branch.y}`}
                    stroke={
                      isActive
                        ? "var(--color-accent-600)"
                        : "var(--color-border-button-hover)"
                    }
                    strokeWidth={isActive ? 2.25 : 1.5}
                    strokeOpacity={isActive ? 1 : 0.6}
                  />
                );
              })}

              <rect
                x="16"
                y="84"
                width="148"
                height="48"
                rx="14"
                fill="var(--color-text-primary)"
              />
              <text
                x="90"
                y="112"
                textAnchor="middle"
                fill="var(--color-background-full)"
                fontSize="13"
                fontWeight="600"
                fontFamily="var(--font-inter), sans-serif"
              >
                Better sleep
              </text>

              {MINDMAP_BRANCHES.map((branch) => {
                const isActive = activeBranch === branch.id;
                return (
                  <g
                    key={branch.id}
                    role="button"
                    tabIndex={0}
                    aria-label={branch.label}
                    aria-pressed={isActive}
                    onClick={() => setActiveBranch(branch.id)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        setActiveBranch(branch.id);
                      }
                    }}
                    className="flux-map-node cursor-pointer outline-none"
                  >
                    <rect
                      x="250"
                      y={branch.y - 21}
                      width="154"
                      height="42"
                      rx="12"
                      fill={
                        isActive
                          ? "var(--color-background-secondary-default)"
                          : "var(--color-background-primary-default)"
                      }
                      stroke={
                        isActive
                          ? "var(--color-accent-600)"
                          : "var(--color-border-button-default)"
                      }
                      strokeWidth={isActive ? 1.75 : 1}
                    />
                    <text
                      x="327"
                      y={branch.y + 4}
                      textAnchor="middle"
                      fill="var(--color-text-primary)"
                      fontSize="12"
                      fontWeight={isActive ? "600" : "500"}
                      fontFamily="var(--font-inter), sans-serif"
                    >
                      {branch.label}
                    </text>
                  </g>
                );
              })}
            </svg>

            <div className="mt-3 flex flex-col gap-1 border-t border-separator-border pt-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
              <p className="text-body-2-regular text-text-secondary">
                {activeBranchInfo.note}
              </p>
              <span className="shrink-0 font-mono text-caption-2-regular text-text-tertiary">
                {activeBranchInfo.source}
              </span>
            </div>
          </div>
        );

      case "REPORT":
        return (
          <div className="space-y-4 rounded-2xl border border-border-button-default bg-background-primary-default p-5 shadow-card sm:p-6">
            <section className="space-y-1.5">
              <h3 className="border-b border-separator-border pb-1.5 text-body-semibold text-text-primary">
                Overview
              </h3>
              <p className="text-body-2-regular leading-relaxed text-text-secondary">
                A simple guide combining your study PDF, sleep talk video, and
                personal focus log.
              </p>
            </section>
            <section className="space-y-1.5">
              <h3 className="border-b border-separator-border pb-1.5 text-body-semibold text-text-primary">
                What works
              </h3>
              <p className="text-body-2-regular leading-relaxed text-text-secondary">
                20-minute naps before 3 PM paired with morning sunlight gave the
                highest afternoon focus scores.
              </p>
            </section>
            <section className="space-y-1.5">
              <h3 className="border-b border-separator-border pb-1.5 text-body-semibold text-text-primary">
                What to avoid
              </h3>
              <p className="text-body-2-regular leading-relaxed text-text-secondary">
                Skipping naps longer than 30 minutes or after 4 PM protects deep
                nighttime rest.
              </p>
            </section>
          </div>
        );
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-12 lg:items-start lg:gap-10">
      <div
        role="tablist"
        aria-label="Flux study tools"
        onKeyDown={handleTablistKeyDown}
        className="divide-y divide-separator-border border-y border-separator-border lg:col-span-5"
      >
        {ARTIFACT_TYPE_ORDER.map((type) => {
          const isActive = selected === type;
          return (
            <button
              key={type}
              type="button"
              role="tab"
              tabIndex={isActive ? 0 : -1}
              aria-selected={isActive}
              onClick={() => setSelected(type)}
              className={cx(
                "relative flex w-full cursor-pointer items-start gap-3.5 px-4 py-4 text-start transition-colors focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-border-focus-ring focus-visible:outline-none",
                isActive
                  ? "bg-background-secondary-default"
                  : "hover:bg-background-secondary-default/60",
              )}
            >
              <span
                aria-hidden="true"
                className={cx(
                  "absolute start-0 top-3 bottom-3 w-0.5 rounded-full bg-accent-600 transition-opacity duration-150",
                  isActive ? "opacity-100" : "opacity-0",
                )}
              />
              <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-xl bg-background-primary-default shadow-2xs ring-1 ring-separator-border">
                <ArtifactTypeIcon type={type} className="size-4" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-body-medium text-text-primary">
                  {ARTIFACT_TYPE_LABELS[type]}
                </span>
                <span className="mt-0.5 block text-body-2-regular text-text-secondary">
                  {FRIENDLY_DESCRIPTIONS[type]}
                </span>
              </span>
            </button>
          );
        })}
      </div>

      <div className="flex min-h-[380px] flex-col justify-center rounded-3xl bg-background-secondary-default p-5 ring-1 ring-separator-border sm:p-8 lg:col-span-7">
        {renderPreview()}
      </div>
    </div>
  );
}
