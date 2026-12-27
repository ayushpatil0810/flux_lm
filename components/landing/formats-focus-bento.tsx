"use client";

import * as React from "react";
import {
  Bookmark02Icon,
  Cancel01Icon,
  Note01Icon,
  RefreshIcon,
  Tick02Icon,
} from "@/components/foundations/icons";
import {
  ExcelGlyph,
  NotesGlyph,
  PdfGlyph,
  PowerPointGlyph,
  WebGlyph,
  WordGlyph,
  YouTubeGlyph,
} from "@/components/landing/source-stickers";
import { handleTablistKeyDown } from "@/components/landing/tablist-keyboard";
import { cx } from "@/utils/cx";

type FormatId = "pdf" | "word" | "excel" | "slides" | "youtube" | "web" | "notes";

interface FormatSpec {
  id: FormatId;
  label: string;
  description: string;
  filename: string;
  locator: string;
  icon: React.ReactNode;
  headerIcon: React.ReactNode;
}

const FORMATS: FormatSpec[] = [
  {
    id: "pdf",
    label: "PDFs",
    description: "Opens straight to the exact page behind every citation.",
    filename: "Sleep_Study_2026.pdf",
    locator: "Page 12 / 18",
    icon: <PdfGlyph className="size-5" />,
    headerIcon: <PdfGlyph className="size-4" />,
  },
  {
    id: "word",
    label: "Word",
    description: "Keeps headings, lists, and tables clean and easy to scan.",
    filename: "Lecture_Notes.docx",
    locator: "Section 3",
    icon: <WordGlyph className="size-5" />,
    headerIcon: <WordGlyph className="size-4" />,
  },
  {
    id: "excel",
    label: "Excel",
    description: "Browse sheets, inspect rows, and copy clean data in one click.",
    filename: "Weekly_Focus_Log.xlsx",
    locator: "Sheet: Week 4",
    icon: <ExcelGlyph className="size-5" />,
    headerIcon: <ExcelGlyph className="size-4" />,
  },
  {
    id: "slides",
    label: "PowerPoint",
    description: "Flip through slides one by one or scan the whole deck.",
    filename: "Q3_Research_Deck.pptx",
    locator: "Slide 4 / 14",
    icon: <PowerPointGlyph className="size-5" />,
    headerIcon: <PowerPointGlyph className="size-4" />,
  },
  {
    id: "youtube",
    label: "YouTube",
    description: "Follow the synced transcript and jump right to the moment.",
    filename: "Dr_Walker_Sleep_Talk",
    locator: "14:20",
    icon: <YouTubeGlyph className="h-3.5 w-5" />,
    headerIcon: <YouTubeGlyph className="h-3 w-4.5" />,
  },
  {
    id: "web",
    label: "Web articles",
    description: "Strips out ads and popups so you only read the article.",
    filename: "health.harvard.edu",
    locator: "Reader view",
    icon: <WebGlyph className="size-5" />,
    headerIcon: <WebGlyph className="size-4" />,
  },
  {
    id: "notes",
    label: "Notes",
    description: "Keep Markdown outlines, drafts, and pasted snippets together.",
    filename: "Meeting_Notes.md",
    locator: "Markdown",
    icon: <NotesGlyph className="size-5" />,
    headerIcon: <NotesGlyph className="size-4" />,
  },
];

const EXCEL_ROWS = [
  { day: "Mon", nap: "20 min", time: "1:30 PM", focus: "8.8 / 10", highlighted: false },
  { day: "Tue", nap: "20 min", time: "1:45 PM", focus: "8.6 / 10", highlighted: true },
  { day: "Wed", nap: "None", time: "n/a", focus: "7.2 / 10", highlighted: false },
  { day: "Thu", nap: "45 min", time: "4:15 PM", focus: "6.1 / 10", highlighted: false },
] as const;

const FOCUS_SOURCES = [
  {
    id: "pdf",
    name: "Sleep_Study_2026.pdf",
    meta: "PDF · 18 pages",
    icon: <PdfGlyph className="size-4.5" />,
  },
  {
    id: "youtube",
    name: "Dr_Walker_Sleep_Talk",
    meta: "YouTube · 42:10",
    icon: <YouTubeGlyph className="h-3.5 w-5" />,
  },
  {
    id: "excel",
    name: "Weekly_Focus_Log.xlsx",
    meta: "Excel · 4 sheets",
    icon: <ExcelGlyph className="size-4.5" />,
  },
] as const;

const INITIAL_MEMORIES = [
  { id: "m1", text: "Keep answers concise with bullets" },
  { id: "m2", text: "Explain stats in plain English" },
  { id: "m3", text: "Focus on sleep & neuroscience" },
] as const;

function FormatPreviewBody({ formatId }: { formatId: FormatId }) {
  switch (formatId) {
    case "pdf":
      return (
        <div className="flex flex-1 flex-col justify-center gap-4 p-5 sm:p-6">
          <div className="space-y-2" aria-hidden="true">
            <div className="h-2.5 w-2/5 rounded-full bg-background-tertiary-default" />
            <div className="h-2 w-full rounded-full bg-background-secondary-default" />
            <div className="h-2 w-11/12 rounded-full bg-background-secondary-default" />
          </div>

          <blockquote className="rounded-e-xl border-s-2 border-accent-600 bg-badge-new-background/70 px-3.5 py-3 text-body-2-regular leading-relaxed text-text-primary">
            Participants taking a 20-minute early-afternoon nap improved recall
            scores by 18% without delaying nighttime sleep onset.
          </blockquote>

          <div className="space-y-2" aria-hidden="true">
            <div className="h-2 w-full rounded-full bg-background-secondary-default" />
            <div className="h-2 w-5/6 rounded-full bg-background-secondary-default" />
            <div className="h-2 w-2/3 rounded-full bg-background-secondary-default" />
          </div>
        </div>
      );

    case "word":
      return (
        <div className="flex flex-1 flex-col justify-center gap-3.5 p-5 sm:p-6">
          <div>
            <p className="text-body-medium text-text-primary">
              Midday Rest & Focus Takeaways
            </p>
            <p className="mt-1 text-caption-1-regular text-text-tertiary">
              3. Key habits from this week&apos;s lecture
            </p>
          </div>
          <ul className="space-y-2.5 text-body-2-regular text-text-secondary">
            <li className="flex items-start gap-2.5">
              <span className="mt-2 size-1.5 shrink-0 rounded-full bg-accent-600" aria-hidden />
              <span>Keep naps under 25 minutes to avoid afternoon grogginess.</span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="mt-2 size-1.5 shrink-0 rounded-full bg-accent-600" aria-hidden />
              <span>Step outside for morning light to anchor your body clock.</span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="mt-2 size-1.5 shrink-0 rounded-full bg-accent-600" aria-hidden />
              <span>Save caffeine for before noon so deep sleep stays intact.</span>
            </li>
          </ul>
          <div className="rounded-xl bg-background-secondary-default px-3.5 py-2.5 text-caption-1-regular text-text-secondary">
            Note: Compare section 3 with Week 4 rows in your focus spreadsheet.
          </div>
        </div>
      );

    case "excel":
      return (
        <div className="flex flex-1 flex-col justify-between">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-start text-caption-1-regular">
              <thead>
                <tr className="border-b border-border-table bg-background-secondary-default/70 text-text-tertiary">
                  <th className="px-4 py-2.5 text-start font-medium">Day</th>
                  <th className="px-4 py-2.5 text-start font-medium">Nap</th>
                  <th className="px-4 py-2.5 text-start font-medium">Time</th>
                  <th className="px-4 py-2.5 text-end font-medium">Focus</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-table">
                {EXCEL_ROWS.map((row) => (
                  <tr
                    key={row.day}
                    className={cx(
                      row.highlighted ? "bg-badge-new-background/50" : "",
                    )}
                  >
                    <td className="px-4 py-2.5 font-medium text-text-primary">
                      {row.day}
                    </td>
                    <td className="px-4 py-2.5 text-text-secondary">{row.nap}</td>
                    <td className="px-4 py-2.5 font-mono text-text-secondary">
                      {row.time}
                    </td>
                    <td className="px-4 py-2.5 text-end font-mono text-text-primary">
                      {row.focus}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex items-center gap-1 border-t border-separator-border bg-background-secondary-default/50 px-3 py-2">
            <span className="rounded-md px-2.5 py-1 text-caption-2-medium text-text-tertiary">
              Summary
            </span>
            <span className="rounded-md bg-background-primary-default px-2.5 py-1 text-caption-2-semibold text-text-primary shadow-2xs ring-1 ring-separator-border">
              Week 4
            </span>
          </div>
        </div>
      );

    case "slides":
      return (
        <div className="flex flex-1 flex-col justify-center gap-3.5 p-5 sm:p-6">
          <div className="flex aspect-[16/8.2] flex-col justify-between rounded-xl bg-background-secondary-default p-4 ring-1 ring-separator-border">
            <div>
              <p className="font-mono text-caption-2-medium text-text-tertiary">
                04 / Findings
              </p>
              <p className="mt-1 text-body-medium text-text-primary">
                Early naps lifted afternoon focus scores
              </p>
            </div>

            <div className="space-y-2.5">
              <div className="space-y-1">
                <div className="flex items-center justify-between text-caption-2-medium">
                  <span className="text-text-primary">Before 2 PM</span>
                  <span className="font-mono text-text-accent">8.6 / 10</span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-background-tertiary-default">
                  <div className="h-full w-[86%] rounded-full bg-accent-600" />
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex items-center justify-between text-caption-2-medium">
                  <span className="text-text-secondary">After 4 PM</span>
                  <span className="font-mono text-text-tertiary">6.1 / 10</span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-background-tertiary-default">
                  <div className="h-full w-[61%] rounded-full bg-foreground-icon-quaternary" />
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2" aria-hidden="true">
            <div className="flex h-8 items-center justify-center rounded-lg bg-background-secondary-default font-mono text-caption-2-regular text-text-tertiary ring-1 ring-separator-border">
              Slide 3
            </div>
            <div className="flex h-8 items-center justify-center rounded-lg bg-background-primary-default font-mono text-caption-2-semibold text-text-primary ring-2 ring-accent-600">
              Slide 4
            </div>
            <div className="flex h-8 items-center justify-center rounded-lg bg-background-secondary-default font-mono text-caption-2-regular text-text-tertiary ring-1 ring-separator-border">
              Slide 5
            </div>
          </div>
        </div>
      );

    case "youtube":
      return (
        <div className="flex flex-1 flex-col justify-center gap-3 p-5 sm:p-6">
          <div className="relative flex aspect-[16/7] flex-col justify-end overflow-hidden rounded-xl bg-background-tertiary-default p-3 ring-1 ring-separator-border">
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="flex size-10 items-center justify-center rounded-full bg-background-primary-default text-text-primary shadow-sm ring-1 ring-border-button-default">
                <svg
                  viewBox="0 0 16 16"
                  className="ms-0.5 size-4"
                  aria-hidden="true"
                >
                  <path d="M4.5 3.25L12.75 8L4.5 12.75V3.25Z" fill="currentColor" />
                </svg>
              </span>
            </div>

            <div className="relative flex items-center gap-2.5">
              <span className="font-mono text-caption-2-medium text-text-secondary">
                14:20
              </span>
              <div className="h-1 flex-1 overflow-hidden rounded-full bg-background-primary-default/70">
                <div className="h-full w-[38%] rounded-full bg-accent-600" />
              </div>
              <span className="font-mono text-caption-2-regular text-text-tertiary">
                42:10
              </span>
            </div>
          </div>

          <div className="space-y-1.5 text-caption-1-regular">
            <div className="flex items-start gap-2.5 rounded-e-lg border-s-2 border-accent-600 bg-badge-new-background/60 px-3 py-2 text-text-primary">
              <span className="font-mono text-caption-2-semibold text-text-accent">
                14:20
              </span>
              <span className="leading-snug">
                Napping after 3 PM clears away too much sleep pressure for deep sleep.
              </span>
            </div>
            <div className="flex items-start gap-2.5 px-3 py-1 text-text-tertiary">
              <span className="font-mono text-caption-2-regular">14:46</span>
              <span className="leading-snug">
                Keep midday rest brief so your bedtime stays steady.
              </span>
            </div>
          </div>
        </div>
      );

    case "web":
      return (
        <div className="flex flex-1 flex-col justify-center gap-3 p-5 sm:p-6">
          <div className="space-y-1">
            <p className="font-mono text-caption-2-regular text-text-tertiary">
              health.harvard.edu
            </p>
            <p className="font-display text-headline-medium text-text-primary">
              Why a short afternoon nap works better than a long one
            </p>
          </div>
          <p className="text-body-2-regular leading-relaxed text-text-secondary">
            Brief early-afternoon naps give your brain a quick reset without
            pulling you into deep sleep stages that leave you groggy when you
            wake up.
          </p>
          <p className="text-body-2-regular leading-relaxed text-text-secondary">
            Pairing that habit with natural morning light keeps your internal
            clock aligned through the rest of the week.
          </p>
        </div>
      );

    case "notes":
      return (
        <div className="flex flex-1 flex-col justify-center gap-3.5 p-5 sm:p-6">
          <p className="font-mono text-body-2-semibold text-text-primary">
            # Weekly sleep review
          </p>
          <div className="space-y-2 text-body-2-regular">
            <div className="flex items-center gap-2.5 text-text-secondary">
              <span className="flex size-4 shrink-0 items-center justify-center rounded bg-accent-600 text-text-white">
                <Tick02Icon className="size-3" aria-hidden />
              </span>
              <span className="line-through opacity-75">
                Upload sleep study PDF and lecture notes
              </span>
            </div>
            <div className="flex items-center gap-2.5 text-text-primary">
              <span className="size-4 shrink-0 rounded border border-border-checkbox-default bg-background-primary-default" />
              <span>Test 20-min nap schedule before 2 PM</span>
            </div>
          </div>
          <div className="rounded-xl bg-background-secondary-default px-3.5 py-2.5 font-mono text-caption-1-regular text-text-secondary ring-1 ring-separator-border">
            Key window: 1:00 PM to 2:30 PM
          </div>
        </div>
      );
  }
}

export function FormatsFocusBento() {
  const [activeFormat, setActiveFormat] = React.useState<FormatId>("pdf");
  const [scopeMode, setScopeMode] = React.useState<"all" | "one">("all");
  const [focusedSourceId, setFocusedSourceId] = React.useState<string>("pdf");
  const [memories, setMemories] = React.useState<Array<{ id: string; text: string }>>(
    () => [...INITIAL_MEMORIES],
  );
  const [savedAsNote, setSavedAsNote] = React.useState(false);

  const currentFormat =
    FORMATS.find((item) => item.id === activeFormat) ?? FORMATS[0];

  function removeMemory(id: string) {
    setMemories((prev) => prev.filter((item) => item.id !== id));
  }

  function restoreMemories() {
    setMemories([...INITIAL_MEMORIES]);
  }

  return (
    <div className="flex flex-col gap-4">
      {/* Row 1: Full-width interactive format reader card */}
      <div className="rounded-3xl bg-background-secondary-default p-5 ring-1 ring-separator-border sm:p-7">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-stretch lg:gap-8">
          {/* Format picker */}
          <div className="flex flex-col justify-between gap-5 lg:col-span-5">
            <div>
              <h3 className="text-title-3-semibold text-text-primary">
                Every format, open beside your chat
              </h3>
              <p className="mt-1.5 min-h-10 text-body-2-regular leading-relaxed text-text-secondary">
                {currentFormat.description}
              </p>
            </div>

            <div
              role="tablist"
              aria-label="Supported file formats"
              onKeyDown={handleTablistKeyDown}
              className="grid grid-cols-2 gap-1.5"
            >
              {FORMATS.map((format) => {
                const isActive = format.id === activeFormat;
                return (
                  <button
                    key={format.id}
                    type="button"
                    role="tab"
                    id={`format-tab-${format.id}`}
                    aria-selected={isActive}
                    aria-controls={`format-panel-${format.id}`}
                    tabIndex={isActive ? 0 : -1}
                    onClick={() => setActiveFormat(format.id)}
                    className={cx(
                      "flex cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2.5 text-start text-body-2-medium transition-[background-color,color,box-shadow] duration-150 outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring",
                      format.id === "notes" && "col-span-2 sm:col-span-1",
                      isActive
                        ? "bg-background-primary-default text-text-primary shadow-2xs ring-1 ring-border-button-hover"
                        : "text-text-secondary hover:bg-background-primary-default/70 hover:text-text-primary",
                    )}
                  >
                    <span className="inline-flex size-5 shrink-0 items-center justify-center">
                      {format.icon}
                    </span>
                    <span className="truncate">{format.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Miniature native reader preview */}
          <div
            role="tabpanel"
            id={`format-panel-${currentFormat.id}`}
            aria-labelledby={`format-tab-${currentFormat.id}`}
            className="flex min-h-[268px] flex-col overflow-hidden rounded-2xl bg-background-primary-default shadow-xs ring-1 ring-separator-border lg:col-span-7"
          >
            <div className="flex items-center justify-between gap-3 border-b border-separator-border px-4 py-3">
              <div className="flex min-w-0 items-center gap-2">
                <span className="inline-flex size-4 shrink-0 items-center justify-center">
                  {currentFormat.headerIcon}
                </span>
                <span className="truncate text-caption-1-semibold text-text-primary">
                  {currentFormat.filename}
                </span>
              </div>
              <span className="shrink-0 font-mono text-caption-2-medium text-text-tertiary">
                {currentFormat.locator}
              </span>
            </div>

            <FormatPreviewBody formatId={currentFormat.id} />
          </div>
        </div>
      </div>

      {/* Row 2: Three interactive "Made for real focus" cards */}
      <div className="grid gap-4 md:grid-cols-3">
        {/* Card A: Scope switcher */}
        <article className="flex flex-col justify-between gap-5 rounded-3xl bg-background-secondary-default p-5 ring-1 ring-separator-border">
          <div className="flex min-h-[196px] flex-col gap-3 rounded-2xl bg-background-primary-default p-3.5 shadow-2xs ring-1 ring-separator-border">
            <div
              role="group"
              aria-label="Search scope"
              className="grid grid-cols-2 gap-1 rounded-xl bg-segmented-control-background p-1"
            >
              <button
                type="button"
                aria-pressed={scopeMode === "all"}
                onClick={() => setScopeMode("all")}
                className={cx(
                  "cursor-pointer rounded-lg py-1.5 text-caption-1-medium transition-[background-color,color,box-shadow] duration-150 outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring",
                  scopeMode === "all"
                    ? "bg-background-primary-default text-text-primary shadow-2xs"
                    : "text-text-tertiary hover:text-text-primary",
                )}
              >
                All 3 files
              </button>
              <button
                type="button"
                aria-pressed={scopeMode === "one"}
                onClick={() => setScopeMode("one")}
                className={cx(
                  "cursor-pointer rounded-lg py-1.5 text-caption-1-medium transition-[background-color,color,box-shadow] duration-150 outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring",
                  scopeMode === "one"
                    ? "bg-background-primary-default text-text-primary shadow-2xs"
                    : "text-text-tertiary hover:text-text-primary",
                )}
              >
                Focused on 1
              </button>
            </div>

            <div className="flex flex-col gap-1.5">
              {FOCUS_SOURCES.map((source) => {
                const included =
                  scopeMode === "all" || focusedSourceId === source.id;
                return (
                  <button
                    key={source.id}
                    type="button"
                    onClick={() => {
                      setScopeMode("one");
                      setFocusedSourceId(source.id);
                    }}
                    className={cx(
                      "flex cursor-pointer items-center gap-2.5 rounded-xl px-2.5 py-2 text-start transition-[background-color,opacity] duration-150 outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring",
                      included
                        ? "bg-background-secondary-default/80 opacity-100"
                        : "opacity-45 hover:opacity-75",
                    )}
                  >
                    <span className="inline-flex size-5 shrink-0 items-center justify-center">
                      {source.icon}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-caption-1-medium text-text-primary">
                        {source.name}
                      </span>
                      <span className="block truncate font-mono text-caption-2-regular text-text-tertiary">
                        {source.meta}
                      </span>
                    </span>
                    <span
                      aria-hidden="true"
                      className={cx(
                        "flex size-4 shrink-0 items-center justify-center rounded-full transition-colors",
                        included
                          ? "bg-accent-600 text-text-white"
                          : "border border-border-checkbox-default bg-background-primary-default",
                      )}
                    >
                      {included ? <Tick02Icon className="size-2.5" /> : null}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <h3 className="text-body-medium text-text-primary">
              Ask across everything, or just one
            </h3>
            <p className="mt-1 text-body-2-regular leading-relaxed text-text-secondary">
              Compare a PDF, a video, and a spreadsheet together, or lock onto a
              single file.
            </p>
          </div>
        </article>

        {/* Card B: Editable memory */}
        <article className="flex flex-col justify-between gap-5 rounded-3xl bg-background-secondary-default p-5 ring-1 ring-separator-border">
          <div className="flex min-h-[196px] flex-col gap-2.5 rounded-2xl bg-background-primary-default p-3.5 shadow-2xs ring-1 ring-separator-border">
            <div className="flex items-center justify-between gap-2 px-1">
              <span className="text-caption-1-semibold text-text-secondary">
                Saved preferences
              </span>
              {memories.length < INITIAL_MEMORIES.length ? (
                <button
                  type="button"
                  onClick={restoreMemories}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-md px-1.5 py-0.5 text-caption-2-medium text-text-accent transition-colors hover:bg-background-secondary-default outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring"
                >
                  <RefreshIcon className="size-3" aria-hidden />
                  <span>Restore</span>
                </button>
              ) : (
                <span className="font-mono text-caption-2-regular text-text-tertiary">
                  {memories.length} active
                </span>
              )}
            </div>

            {memories.length > 0 ? (
              <ul className="flex flex-col gap-1.5">
                {memories.map((memory) => (
                  <li
                    key={memory.id}
                    className="flex items-center justify-between gap-2 rounded-xl bg-background-secondary-default/80 py-2 ps-3 pe-2"
                  >
                    <span className="text-caption-1-regular text-text-primary">
                      {memory.text}
                    </span>
                    <button
                      type="button"
                      aria-label={`Remove memory: ${memory.text}`}
                      onClick={() => removeMemory(memory.id)}
                      className="flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-lg text-foreground-icon-tertiary transition-colors hover:bg-background-tertiary-default hover:text-foreground-icon-primary outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring"
                    >
                      <Cancel01Icon className="size-3.5" aria-hidden />
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="flex flex-1 items-center justify-center rounded-xl border border-dashed border-separator-border px-3 py-6 text-center text-caption-1-regular text-text-tertiary">
                All preferences cleared.
              </div>
            )}
          </div>

          <div>
            <h3 className="text-body-medium text-text-primary">
              Remembers what matters to you
            </h3>
            <p className="mt-1 text-body-2-regular leading-relaxed text-text-secondary">
              View, edit, or delete what Flux remembers about your style
              anytime.
            </p>
          </div>
        </article>

        {/* Card C: Save reply as note */}
        <article className="flex flex-col justify-between gap-5 rounded-3xl bg-background-secondary-default p-5 ring-1 ring-separator-border">
          <div className="flex min-h-[196px] flex-col justify-between gap-3 rounded-2xl bg-background-primary-default p-3.5 shadow-2xs ring-1 ring-separator-border">
            <div className="space-y-3">
              <p className="text-caption-1-regular leading-relaxed text-text-primary">
                A 20-minute nap before 2 PM lifts recall by 18%
                <span className="ms-1 inline-flex h-4 min-w-4 items-center justify-center rounded bg-background-tertiary-default px-1 font-mono text-caption-2-semibold text-text-primary">
                  1
                </span>
                {" "}while keeping deep sleep intact at night
                <span className="ms-1 inline-flex h-4 min-w-4 items-center justify-center rounded bg-background-tertiary-default px-1 font-mono text-caption-2-semibold text-text-primary">
                  2
                </span>
                .
              </p>

              <button
                type="button"
                aria-pressed={savedAsNote}
                onClick={() => setSavedAsNote((prev) => !prev)}
                className={cx(
                  "inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-caption-1-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring",
                  savedAsNote
                    ? "bg-badge-new-background text-text-accent"
                    : "bg-background-secondary-default text-text-secondary hover:bg-background-secondary-hover hover:text-text-primary",
                )}
              >
                {savedAsNote ? (
                  <>
                    <Tick02Icon className="size-3.5" aria-hidden />
                    <span>Saved to files</span>
                  </>
                ) : (
                  <>
                    <Bookmark02Icon className="size-3.5" aria-hidden />
                    <span>Save as note</span>
                  </>
                )}
              </button>
            </div>

            {savedAsNote ? (
              <div className="flex items-center gap-2.5 rounded-xl bg-background-secondary-default px-3 py-2 ring-1 ring-separator-border">
                <Note01Icon
                  className="size-4 shrink-0 text-text-accent"
                  aria-hidden
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-caption-1-medium text-text-primary">
                    Nap_Takeaways.note
                  </p>
                  <p className="font-mono text-caption-2-regular text-text-tertiary">
                    2 citations linked
                  </p>
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-2 rounded-xl border border-dashed border-separator-border px-3 py-2 text-caption-2-regular text-text-tertiary">
                <Note01Icon className="size-3.5 shrink-0" aria-hidden />
                <span>Click &ldquo;Save as note&rdquo; to attach citations</span>
              </div>
            )}
          </div>

          <div>
            <h3 className="text-body-medium text-text-primary">
              Turn replies into notes
            </h3>
            <p className="mt-1 text-body-2-regular leading-relaxed text-text-secondary">
              Save any helpful answer back into your workspace with its
              citations attached.
            </p>
          </div>
        </article>
      </div>
    </div>
  );
}
