"use client";

import * as React from "react";
import { FluxLogo } from "@/components/foundations/logo/flux-logo";
import {
  ExcelGlyph,
  PdfGlyph,
  WordGlyph,
  YouTubeGlyph,
} from "@/components/landing/source-stickers";
import { handleTablistKeyDown } from "@/components/landing/tablist-keyboard";
import { cx } from "@/utils/cx";

interface PipelineSource {
  id: "pdf" | "youtube" | "excel" | "word";
  num: string;
  label: string;
  filename: string;
  locator: string;
  answer: string;
  quote: string;
  icon: React.ReactNode;
  rowY: number;
}

const PIPELINE_SOURCES: PipelineSource[] = [
  {
    id: "pdf",
    num: "1",
    label: "PDF",
    filename: "Sleep_Study_2026.pdf",
    locator: "Page 12",
    answer: "A 20-minute nap boosted afternoon memory by 18%.",
    quote:
      "Participants taking a 20-minute nap improved recall scores by 18% without delaying nighttime sleep.",
    icon: <PdfGlyph className="size-6" />,
    rowY: 33,
  },
  {
    id: "youtube",
    num: "2",
    label: "YouTube",
    filename: "Dr_Walker_Sleep_Talk",
    locator: "14:20",
    answer: "Skip naps after 3 PM to protect deep sleep.",
    quote:
      "Napping after 3 PM clears away too much sleep pressure and makes deep sleep harder that night.",
    icon: <YouTubeGlyph className="h-4.5 w-6" />,
    rowY: 99,
  },
  {
    id: "excel",
    num: "3",
    label: "Excel",
    filename: "Weekly_Focus_Log.xlsx",
    locator: "Week 4",
    answer: "Early naps averaged 8.6 out of 10 for afternoon focus.",
    quote:
      "Early naps before 2 PM averaged 8.6 / 10 focus. Late naps after 4 PM dropped to 6.1 / 10 the next morning.",
    icon: <ExcelGlyph className="size-6" />,
    rowY: 165,
  },
  {
    id: "word",
    num: "4",
    label: "Word",
    filename: "Lecture_Notes.docx",
    locator: "Section 3",
    answer: "Pair morning sunlight with a short midday rest.",
    quote:
      "Bright morning light anchors your body clock so short early naps stay restorative.",
    icon: <WordGlyph className="size-6" />,
    rowY: 231,
  },
];

export function ResearchPipelineGraphic({ className }: { className?: string }) {
  const [activeIdx, setActiveIdx] = React.useState(0);
  const [hovered, setHovered] = React.useState(false);
  const [locked, setLocked] = React.useState(false);

  React.useEffect(() => {
    if (hovered || locked) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const timer = window.setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % PIPELINE_SOURCES.length);
    }, 4500);

    return () => window.clearInterval(timer);
  }, [hovered, locked]);

  const active = PIPELINE_SOURCES[activeIdx] ?? PIPELINE_SOURCES[0];

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className={cx(
        "relative w-full overflow-hidden rounded-3xl bg-background-secondary-default p-5 ring-1 ring-separator-border sm:p-7",
        className,
      )}
    >
      <div className="grid gap-5 lg:grid-cols-[224px_144px_1fr] lg:items-center lg:gap-0">
        {/* Left: compact colorful source cards */}
        <div
          role="tablist"
          aria-label="Sample source files"
          onKeyDown={handleTablistKeyDown}
          className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-1"
        >
          {PIPELINE_SOURCES.map((src, idx) => {
            const isActive = idx === activeIdx;
            return (
              <button
                key={src.id}
                type="button"
                role="tab"
                tabIndex={isActive ? 0 : -1}
                aria-selected={isActive}
                onClick={() => {
                  setActiveIdx(idx);
                  setLocked(true);
                }}
                className={cx(
                  "flex h-[58px] cursor-pointer items-center gap-3 rounded-2xl border bg-background-primary-default px-3.5 text-start transition-[border-color,box-shadow] duration-150 outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring",
                  isActive
                    ? "border-accent-600 shadow-sm"
                    : "border-border-button-default hover:border-border-button-hover",
                )}
              >
                <span className="flex size-7 shrink-0 items-center justify-center">
                  {src.icon}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-body-2-semibold text-text-primary">
                    {src.label}
                  </p>
                  <p className="truncate font-mono text-caption-2-regular text-text-tertiary">
                    {src.locator}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Middle: converging SVG flow curves and clean Flux hub */}
        <div className="relative hidden h-[264px] w-full items-center justify-center lg:flex">
          <svg
            aria-hidden="true"
            viewBox="0 0 144 264"
            fill="none"
            className="pointer-events-none absolute inset-0 size-full"
          >
            {PIPELINE_SOURCES.map((src, idx) => {
              const isActive = idx === activeIdx;
              return (
                <path
                  key={src.id}
                  d={`M 0 ${src.rowY} C 38 ${src.rowY}, 36 132, 72 132`}
                  stroke={
                    isActive
                      ? "var(--color-accent-600)"
                      : "var(--color-border-button-hover)"
                  }
                  strokeWidth={isActive ? 2 : 1.25}
                  strokeOpacity={isActive ? 1 : 0.65}
                  className="transition-[stroke,stroke-opacity] duration-200"
                />
              );
            })}
            <path
              key={`flow-${active.id}`}
              d={`M 0 ${active.rowY} C 38 ${active.rowY}, 36 132, 72 132`}
              pathLength={100}
              stroke="var(--color-accent-200)"
              strokeWidth={2}
              strokeLinecap="round"
              strokeDasharray="14 86"
              className="flux-flow-dash"
            />
            <line
              x1="72"
              y1="132"
              x2="144"
              y2="132"
              stroke="var(--color-accent-600)"
              strokeWidth="2"
            />
          </svg>

          <div className="relative flex size-13 items-center justify-center rounded-2xl border border-border-button-default bg-background-primary-default shadow-md">
            <FluxLogo className="size-7" />
          </div>
        </div>

        {/* Right: cited answer and exact excerpt */}
        <div
          key={active.id}
          className="flux-hero-enter rounded-2xl border border-border-button-default bg-background-primary-default p-5 shadow-card sm:p-6"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-caption-1-semibold text-text-secondary">
              Flux answer
            </span>
            <span className="font-mono text-caption-2-regular text-text-tertiary">
              {activeIdx + 1} / {PIPELINE_SOURCES.length}
            </span>
          </div>

          <p className="mt-3 text-title-3-medium leading-snug text-text-primary">
            {active.answer}{" "}
            <span className="ms-1 inline-flex h-5 min-w-5 items-center justify-center rounded-md bg-accent-600 px-1.5 align-middle font-mono text-caption-2-semibold text-text-white">
              {active.num}
            </span>
          </p>

          <div className="mt-4 border-t border-separator-border pt-4">
            <div className="flex items-center gap-2">
              <span className="flex shrink-0 items-center justify-center">
                {active.icon}
              </span>
              <span className="truncate text-body-2-semibold text-text-primary">
                {active.filename}
              </span>
              <span
                aria-hidden="true"
                className="text-caption-1-regular text-text-tertiary"
              >
                ·
              </span>
              <span className="shrink-0 font-mono text-caption-1-regular text-text-tertiary">
                {active.locator}
              </span>
            </div>

            <p className="mt-3 border-s-2 border-accent-600 ps-3.5 text-body-2-regular leading-relaxed text-text-secondary">
              “{active.quote}”
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
