"use client";

import * as React from "react";
import {
  ArrowLeft02Icon,
  ArrowRight02Icon,
  RefreshIcon,
  Tick02Icon,
} from "@/components/foundations/icons";
import { cx } from "@/utils/cx";

export interface Flashcard {
  front: string;
  back: string;
}

type CardStatus = "known" | "review";

const THEME_COUNT = 6;

function ShuffleGlyph({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className={cx("size-3.5 shrink-0", className)}
      aria-hidden="true"
    >
      <path
        d="M16 3h5v5M4 20L21 3M21 16v5h-5M15 15l6 6M4 4l5 5"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function FlipGlyph({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className={cx("size-3.5 shrink-0", className)}
      aria-hidden="true"
    >
      <path
        d="M3 12a9 9 0 0 1 15-6.7L21 8M21 3v5h-5M21 12a9 9 0 0 1-15 6.7L3 16M3 21v-5h5"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function AnswerFlourish() {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      className="size-7 shrink-0"
      aria-hidden="true"
    >
      <circle cx="20" cy="20" r="16" fill="var(--fc-accent-soft)" />
      <path
        d="M20 9.5L22.6 17.4L30.5 20L22.6 22.6L20 30.5L17.4 22.6L9.5 20L17.4 17.4L20 9.5Z"
        fill="var(--fc-accent)"
      />
    </svg>
  );
}

/** Solid matte vector corner artwork tailored to each of the 6 card themes. */
function CardArtwork({ theme }: { theme: number }) {
  switch (theme % THEME_COUNT) {
    case 0:
      // Cobalt Spark & Orbits
      return (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]"
        >
          <svg
            viewBox="0 0 140 120"
            fill="none"
            className="absolute -end-3 -top-3 h-28 w-32"
          >
            <circle cx="104" cy="28" r="46" fill="var(--fc-accent-soft)" />
            <circle cx="104" cy="28" r="30" stroke="var(--fc-accent)" strokeWidth="1.5" strokeDasharray="4 5" />
            <path
              d="M90 22L93 31L102 34L93 37L90 46L87 37L78 34L87 31L90 22Z"
              fill="var(--fc-accent)"
            />
            <circle cx="62" cy="20" r="4" fill="var(--fc-accent-alt)" />
          </svg>
          <svg
            viewBox="0 0 96 96"
            fill="none"
            className="absolute -start-4 -bottom-4 h-20 w-20"
          >
            <circle cx="24" cy="72" r="34" fill="var(--fc-accent-soft)" />
            <circle cx="52" cy="64" r="5" fill="var(--fc-accent-alt)" />
          </svg>
        </div>
      );

    case 1:
      // Warm Ochre Rising Sun
      return (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]"
        >
          <svg
            viewBox="0 0 140 120"
            fill="none"
            className="absolute -end-3 -top-3 h-28 w-32"
          >
            <circle cx="110" cy="22" r="40" fill="var(--fc-accent-soft)" />
            <circle cx="110" cy="22" r="22" fill="var(--fc-accent-alt)" />
            <path
              d="M80 22H68M88 44L79 53M110 52V64M94 36L88 42"
              stroke="var(--fc-accent)"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
          </svg>
          <svg
            viewBox="0 0 96 96"
            fill="none"
            className="absolute -start-3 -bottom-3 h-20 w-20"
          >
            <path
              d="M28 50L31 58L39 61L31 64L28 72L25 64L17 61L25 58L28 50Z"
              fill="var(--fc-accent-alt)"
            />
            <circle cx="50" cy="74" r="4" fill="var(--fc-accent)" />
          </svg>
        </div>
      );

    case 2:
      // Sage Pine Botanical Leaves
      return (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]"
        >
          <svg
            viewBox="0 0 140 120"
            fill="none"
            className="absolute -end-2 -top-2 h-28 w-32"
          >
            <path
              d="M126 6C96 6 74 28 74 58C104 58 126 36 126 6Z"
              fill="var(--fc-accent-soft)"
            />
            <path
              d="M126 6C106 26 90 42 74 58"
              stroke="var(--fc-accent)"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <path
              d="M132 54C116 44 98 48 92 66C108 76 126 72 132 54Z"
              fill="var(--fc-accent-alt)"
            />
          </svg>
          <svg
            viewBox="0 0 96 96"
            fill="none"
            className="absolute -start-2 -bottom-2 h-20 w-20"
          >
            <path
              d="M10 86C10 62 28 46 50 46C50 70 32 86 10 86Z"
              fill="var(--fc-accent-soft)"
            />
            <circle cx="54" cy="70" r="3.5" fill="var(--fc-accent-alt)" />
          </svg>
        </div>
      );

    case 3:
      // Terracotta Origami Paper Plane
      return (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]"
        >
          <svg
            viewBox="0 0 140 120"
            fill="none"
            className="absolute -end-1 top-1 h-28 w-32"
          >
            <circle cx="106" cy="30" r="34" fill="var(--fc-accent-soft)" />
            <path
              d="M72 46L118 22L102 68L92 50L72 46Z"
              fill="var(--fc-accent-alt)"
            />
            <path
              d="M92 50L118 22"
              stroke="var(--fc-accent)"
              strokeWidth="1.75"
              strokeLinecap="round"
            />
            <path
              d="M36 74C52 68 62 60 70 50"
              stroke="var(--fc-accent)"
              strokeWidth="1.5"
              strokeDasharray="4 5"
              strokeLinecap="round"
            />
          </svg>
          <svg
            viewBox="0 0 96 96"
            fill="none"
            className="absolute -start-4 -bottom-4 h-20 w-20"
          >
            <polygon points="8,88 52,72 28,44" fill="var(--fc-accent-soft)" />
          </svg>
        </div>
      );

    case 4:
      // Matte Iris Prism Rings
      return (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]"
        >
          <svg
            viewBox="0 0 140 120"
            fill="none"
            className="absolute -end-3 -top-3 h-28 w-32"
          >
            <rect
              x="76"
              y="-6"
              width="58"
              height="58"
              rx="14"
              transform="rotate(20 105 23)"
              fill="var(--fc-accent-soft)"
            />
            <rect
              x="86"
              y="8"
              width="34"
              height="34"
              rx="8"
              transform="rotate(42 103 25)"
              stroke="var(--fc-accent)"
              strokeWidth="1.75"
            />
            <circle cx="64" cy="36" r="4" fill="var(--fc-accent-alt)" />
          </svg>
          <svg
            viewBox="0 0 96 96"
            fill="none"
            className="absolute -start-3 -bottom-3 h-20 w-20"
          >
            <circle cx="24" cy="74" r="24" stroke="var(--fc-accent-alt)" strokeWidth="2" />
            <circle cx="24" cy="74" r="12" fill="var(--fc-accent-soft)" />
          </svg>
        </div>
      );

    default:
      // Coastal Teal Wave & Bubbles
      return (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]"
        >
          <svg
            viewBox="0 0 160 120"
            fill="none"
            className="absolute -end-3 -top-3 h-28 w-36"
          >
            <path
              d="M28 0H160V64C138 78 118 52 94 64C70 76 48 50 28 38V0Z"
              fill="var(--fc-accent-soft)"
            />
            <circle cx="118" cy="34" r="10" fill="var(--fc-accent-alt)" />
            <circle cx="88" cy="24" r="5" fill="var(--fc-accent)" />
            <circle cx="136" cy="56" r="4" fill="var(--fc-accent)" />
          </svg>
          <svg
            viewBox="0 0 140 72"
            fill="none"
            className="absolute -start-2 -bottom-2 h-16 w-32"
          >
            <path
              d="M0 44C28 24 54 62 84 42C106 28 124 34 140 48V72H0V44Z"
              fill="var(--fc-accent-soft)"
            />
          </svg>
        </div>
      );
  }
}

function CelebrationIllustration() {
  return (
    <svg
      viewBox="0 0 140 112"
      fill="none"
      className="mx-auto h-24 w-30"
      aria-hidden="true"
    >
      {/* Solid matte confetti accents */}
      <circle cx="24" cy="30" r="5" fill="#d69324" />
      <circle cx="118" cy="26" r="4.5" fill="#de6358" />
      <circle cx="116" cy="72" r="5.5" fill="#2e9a67" />
      <circle cx="26" cy="76" r="4" fill="#2667ff" />
      <rect x="34" y="14" width="8" height="8" rx="2" transform="rotate(24 38 18)" fill="#8468db" />
      <rect x="96" y="14" width="7" height="7" rx="2" transform="rotate(-18 99.5 17.5)" fill="#2d95a4" />
      <path
        d="M18 52L22 57L27 53M114 48L119 52L123 47"
        stroke="#9a5b08"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Solid backdrop disc */}
      <circle cx="70" cy="54" r="34" fill="#faecc8" />
      {/* Trophy cup */}
      <path
        d="M50 30H90V48C90 61.25 81.05 70 70 70C58.95 70 50 61.25 50 48V30Z"
        fill="#d69324"
        stroke="#9a5b08"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      {/* Handles */}
      <path
        d="M50 36H42C42 46 45 53 51 54M90 36H98C98 46 95 53 89 54"
        stroke="#9a5b08"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      {/* Star on cup */}
      <path
        d="M70 39L72.6 45.2L79.2 45.8L74.2 50.1L75.7 56.6L70 53.2L64.3 56.6L65.8 50.1L60.8 45.8L67.4 45.2L70 39Z"
        fill="#ffffff"
      />
      {/* Stem & base */}
      <rect x="65" y="70" width="10" height="12" fill="#9a5b08" />
      <rect x="54" y="82" width="32" height="8" rx="4" fill="#2667ff" />
    </svg>
  );
}

function shuffleArray(items: number[]) {
  const next = [...items];
  for (let i = next.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [next[i], next[j]] = [next[j], next[i]];
  }
  return next;
}

export function FlashcardsViewer({
  cards,
  isExpanded,
}: {
  cards: Flashcard[];
  isExpanded?: boolean;
}) {
  const initialOrder = React.useMemo(
    () => cards.map((_, i) => i),
    [cards],
  );

  const [order, setOrder] = React.useState<number[]>(initialOrder);
  const [cursor, setCursor] = React.useState(0);
  const [flipped, setFlipped] = React.useState(false);
  const [statuses, setStatuses] = React.useState<Record<number, CardStatus>>({});
  const [completed, setCompleted] = React.useState(false);

  if (cards.length === 0) return null;

  const safeOrder = order.length > 0 ? order : initialOrder;
  const safeCursor = Math.min(cursor, safeOrder.length - 1);
  const cardId = safeOrder[safeCursor] ?? 0;
  const current = cards[cardId] ?? cards[0];
  const themeIdx = cardId % THEME_COUNT;

  const nextId1 = safeOrder.length > 1 ? safeOrder[(safeCursor + 1) % safeOrder.length] : null;
  const nextId2 = safeOrder.length > 2 ? safeOrder[(safeCursor + 2) % safeOrder.length] : null;

  const knownCount = safeOrder.filter((id) => statuses[id] === "known").length;
  const reviewIds = safeOrder.filter((id) => statuses[id] === "review");
  const hasProgress = Object.keys(statuses).length > 0;

  function go(delta: number) {
    setFlipped(false);
    setCursor((prev) => (prev + delta + safeOrder.length) % safeOrder.length);
  }

  function mark(status: CardStatus) {
    const updated: Record<number, CardStatus> = {
      ...statuses,
      [cardId]: status,
    };
    setStatuses(updated);
    setFlipped(false);

    // Advance to the next unanswered card, or finish if all cards in this round are marked.
    const nextUnseen = safeOrder.findIndex(
      (id, idx) => idx > safeCursor && updated[id] === undefined,
    );
    if (nextUnseen !== -1) {
      setCursor(nextUnseen);
      return;
    }

    const wrapUnseen = safeOrder.findIndex((id) => updated[id] === undefined);
    if (wrapUnseen !== -1) {
      setCursor(wrapUnseen);
      return;
    }

    setCompleted(true);
  }

  function handleShuffle() {
    setOrder(shuffleArray(safeOrder));
    setCursor(0);
    setFlipped(false);
    setCompleted(false);
  }

  function restartAll(shuffle = false) {
    setOrder(shuffle ? shuffleArray(initialOrder) : initialOrder);
    setStatuses({});
    setCursor(0);
    setFlipped(false);
    setCompleted(false);
  }

  function reviewMissed() {
    if (reviewIds.length === 0) return;
    const cleared: Record<number, CardStatus> = { ...statuses };
    for (const id of reviewIds) delete cleared[id];
    setStatuses(cleared);
    setOrder(reviewIds);
    setCursor(0);
    setFlipped(false);
    setCompleted(false);
  }

  if (completed) {
    const masteredAll = reviewIds.length === 0;
    return (
      <div
        className={cx(
          "flux-fc-enter mx-auto w-full select-none",
          isExpanded ? "max-w-2xl py-6" : "max-w-xl py-2",
        )}
      >
        <div className="flex flex-col items-center rounded-3xl border border-border-button-default bg-background-primary-default px-5 py-8 text-center shadow-card sm:px-8 sm:py-10">
          <CelebrationIllustration />
          <h3 className="font-display mt-4 text-title-2-semibold text-text-primary">
            {masteredAll ? "Deck mastered!" : "Round complete!"}
          </h3>
          <p className="mt-1.5 text-body-2-regular text-text-secondary">
            You got{" "}
            <strong className="font-semibold text-text-primary">
              {knownCount} of {safeOrder.length}
            </strong>{" "}
            {safeOrder.length === 1 ? "card" : "cards"} right.
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
            {!masteredAll ? (
              <button
                type="button"
                onClick={reviewMissed}
                className="relative isolate inline-flex h-10 cursor-pointer items-center justify-center gap-2 overflow-hidden rounded-full bg-accent-600 px-5 text-body-2-medium text-text-white shadow-[var(--shadow-button-primary)] ring-1 ring-button-primary-ring transition-[scale,box-shadow] duration-150 hover:shadow-[var(--shadow-button-primary-hover)] active:scale-[0.985] focus-visible:ring-3 focus-visible:ring-accent-600/40 focus-visible:ring-offset-2 focus-visible:ring-offset-background-primary-default focus-visible:outline-none"
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 -z-10 rounded-[inherit] bg-[linear-gradient(180deg,rgb(255_255_255/0.12),transparent_45%,color-mix(in_srgb,var(--color-accent-950)_18%,transparent))]"
                />
                Review {reviewIds.length} missed
              </button>
            ) : null}

            <button
              type="button"
              onClick={() => restartAll(masteredAll)}
              className={cx(
                "inline-flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-full px-5 text-body-2-medium transition-colors focus-visible:ring-2 focus-visible:ring-border-focus-ring focus-visible:outline-none",
                masteredAll
                  ? "relative isolate overflow-hidden bg-accent-600 text-text-white shadow-[var(--shadow-button-primary)] ring-1 ring-button-primary-ring hover:shadow-[var(--shadow-button-primary-hover)]"
                  : "border border-border-button-default bg-background-secondary-default text-text-primary hover:border-border-button-hover",
              )}
            >
              {masteredAll ? <ShuffleGlyph /> : <RefreshIcon className="size-3.5" aria-hidden />}
              <span>{masteredAll ? "Shuffle & replay" : "Study all again"}</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className={cx(
        "mx-auto w-full select-none",
        isExpanded ? "max-w-2xl py-3 md:max-w-3xl" : "max-w-xl",
      )}
    >
      {/* Top deck progress & shuffle bar */}
      <div className="mb-3 flex items-center justify-between gap-2">
        {safeOrder.length <= 12 ? (
          <div
            role="tablist"
            aria-label="Flashcard progress"
            className="flex min-w-0 flex-wrap items-center gap-1.5"
          >
            {safeOrder.map((id, idx) => {
              const status = statuses[id];
              const isCurrent = idx === safeCursor;
              return (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={isCurrent}
                  aria-label={`Card ${idx + 1}${status ? ` (${status})` : ""}`}
                  onClick={() => {
                    setFlipped(false);
                    setCursor(idx);
                  }}
                  className={cx(
                    `flux-fc-theme-${id % THEME_COUNT}`,
                    "h-2 cursor-pointer rounded-full transition-all duration-200 focus-visible:ring-2 focus-visible:ring-border-focus-ring focus-visible:outline-none",
                    isCurrent
                      ? "w-6 bg-[var(--fc-accent)]"
                      : status === "known"
                        ? "w-2 bg-state-success-base"
                        : status === "review"
                          ? "w-2 bg-status-orange-text"
                          : "w-2 bg-background-tertiary-hover hover:bg-foreground-icon-tertiary",
                  )}
                />
              );
            })}
          </div>
        ) : (
          <div className="flex min-w-0 flex-1 items-center gap-2.5">
            <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-background-tertiary-default">
              <div
                className="h-full rounded-full bg-accent-600 transition-[width] duration-300"
                style={{
                  width: `${((safeCursor + 1) / safeOrder.length) * 100}%`,
                }}
              />
            </div>
            <span className="shrink-0 font-mono text-caption-2-medium text-text-secondary">
              {safeCursor + 1}/{safeOrder.length}
            </span>
          </div>
        )}

        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={handleShuffle}
            title="Shuffle deck"
            aria-label="Shuffle deck"
            className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-full px-2 text-caption-2-medium text-text-secondary transition-colors hover:bg-background-tertiary-default hover:text-text-primary focus-visible:ring-2 focus-visible:ring-border-focus-ring focus-visible:outline-none"
          >
            <ShuffleGlyph />
            {isExpanded ? <span>Shuffle</span> : null}
          </button>
          {hasProgress ? (
            <button
              type="button"
              onClick={() => restartAll(false)}
              title="Restart deck"
              aria-label="Restart deck"
              className="inline-flex size-7 cursor-pointer items-center justify-center rounded-full text-text-secondary transition-colors hover:bg-background-tertiary-default hover:text-text-primary focus-visible:ring-2 focus-visible:ring-border-focus-ring focus-visible:outline-none"
            >
              <RefreshIcon className="size-3.5" aria-hidden />
            </button>
          ) : null}
        </div>
      </div>

      {/* Physical colorful deck stack + 3D flip card */}
      <div className="relative pt-1 pb-4">
        {nextId2 !== null ? (
          <div
            aria-hidden="true"
            className={cx(
              `flux-fc-theme-${nextId2 % THEME_COUNT}`,
              "pointer-events-none absolute inset-x-4 top-2 bottom-2 rotate-[2.2deg] rounded-3xl border border-[var(--fc-border)] bg-[var(--fc-bg)] transition-colors duration-300",
            )}
          />
        ) : null}
        {nextId1 !== null ? (
          <div
            aria-hidden="true"
            className={cx(
              `flux-fc-theme-${nextId1 % THEME_COUNT}`,
              "pointer-events-none absolute inset-x-2 top-1.5 bottom-2.5 -rotate-[1.8deg] rounded-3xl border border-[var(--fc-border)] bg-[var(--fc-bg)] transition-colors duration-300",
            )}
          />
        ) : null}

        <div
          key={cardId}
          tabIndex={0}
          role="button"
          aria-pressed={flipped}
          aria-label={
            flipped
              ? "Card showing answer. Press Space to flip back, 1 to review again, or 2 if you got it."
              : "Card showing question. Press Space or click to reveal answer."
          }
          onClick={() => setFlipped((v) => !v)}
          onKeyDown={(e) => {
            if (e.key === " " || e.key === "Enter") {
              e.preventDefault();
              setFlipped((v) => !v);
            } else if (e.key === "ArrowLeft") {
              e.preventDefault();
              go(-1);
            } else if (e.key === "ArrowRight") {
              e.preventDefault();
              go(1);
            } else if (flipped && e.key === "1") {
              e.preventDefault();
              mark("review");
            } else if (flipped && e.key === "2") {
              e.preventDefault();
              mark("known");
            }
          }}
          className={cx(
            `flux-fc-theme-${themeIdx}`,
            "flux-fc-enter group relative w-full cursor-pointer rounded-3xl outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background-secondary-default",
            isExpanded
              ? "min-h-[350px] sm:min-h-[390px]"
              : "min-h-[268px] sm:min-h-[296px]",
          )}
          style={{ perspective: 1200 }}
        >
          <div
            className={cx(
              "relative h-full w-full rounded-3xl transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] [transform-style:preserve-3d] motion-reduce:duration-150",
              isExpanded
                ? "min-h-[350px] sm:min-h-[390px]"
                : "min-h-[268px] sm:min-h-[296px]",
            )}
            style={{
              transform: flipped ? "rotateY(180deg)" : "rotateY(0deg)",
            }}
          >
            {/* Front Face (Question) */}
            <div
              className="absolute inset-0 flex h-full w-full flex-col justify-between overflow-hidden rounded-3xl border border-[var(--fc-border)] bg-[var(--fc-bg)] p-5 text-center shadow-card transition-shadow group-hover:shadow-md [backface-visibility:hidden] sm:p-7"
              style={{ backfaceVisibility: "hidden" }}
            >
              <CardArtwork theme={themeIdx} />

              <div className="relative z-10 flex w-full items-center justify-start gap-2">
                <span className="inline-flex items-center rounded-full bg-[var(--fc-accent-soft)] px-2.5 py-0.5 text-caption-1-semibold text-[var(--fc-accent)]">
                  Question
                </span>
              </div>

              <div
                className={cx(
                  "relative z-10 my-auto flex items-center justify-center overflow-y-auto px-1 py-4",
                  isExpanded ? "max-h-[260px]" : "max-h-[188px]",
                )}
              >
                <p
                  className={cx(
                    "font-display break-words text-balance text-text-primary",
                    isExpanded
                      ? "text-title-2-semibold sm:text-title-1-semibold"
                      : "text-headline-semibold sm:text-title-3-semibold",
                  )}
                >
                  {current.front}
                </p>
              </div>

              <div className="relative z-10 grid w-full grid-cols-[1fr_auto_1fr] items-center gap-2">
                <span aria-hidden="true" />
                <div className="flex items-center justify-center gap-1.5 text-caption-1-medium text-text-secondary">
                  <FlipGlyph className="text-[var(--fc-accent)]" />
                  <span>{isExpanded ? "Click or press Space to flip" : "Tap to flip"}</span>
                </div>
                <span className="justify-self-end font-mono text-caption-1-semibold text-[var(--fc-accent)]">
                  #{String(safeCursor + 1).padStart(2, "0")}
                </span>
              </div>
            </div>

            {/* Back Face (Answer) */}
            <div
              className="absolute inset-0 flex h-full w-full flex-col justify-between overflow-hidden rounded-3xl border border-[var(--fc-border)] bg-[var(--fc-bg-back)] p-5 text-center shadow-md [backface-visibility:hidden] sm:p-7"
              style={{
                backfaceVisibility: "hidden",
                transform: "rotateY(180deg)",
              }}
            >
              <CardArtwork theme={themeIdx} />

              <div className="relative z-10 flex w-full items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--fc-accent-soft)] px-2.5 py-0.5 text-caption-1-semibold text-[var(--fc-accent)]">
                  Answer
                </span>
                <AnswerFlourish />
              </div>

              <div
                className={cx(
                  "relative z-10 my-auto flex items-center justify-center overflow-y-auto px-1 py-4",
                  isExpanded ? "max-h-[250px]" : "max-h-[178px]",
                )}
              >
                <p
                  className={cx(
                    "break-words text-balance text-text-primary",
                    isExpanded
                      ? "text-title-3-medium sm:text-title-2-medium"
                      : "text-body-medium sm:text-headline-medium",
                  )}
                >
                  {current.back}
                </p>
              </div>

              <div className="relative z-10 grid w-full grid-cols-[1fr_auto_1fr] items-center gap-2">
                <span aria-hidden="true" />
                <div className="flex items-center justify-center gap-1.5 text-caption-1-medium text-text-tertiary">
                  <FlipGlyph />
                  <span>Tap to see question</span>
                </div>
                <span className="justify-self-end font-mono text-caption-1-semibold text-[var(--fc-accent)]">
                  #{String(safeCursor + 1).padStart(2, "0")}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom controls */}
      <div className={cx(`flux-fc-theme-${themeIdx}`, "mt-1 flex items-center justify-between gap-2")}>
        <button
          type="button"
          onClick={() => go(-1)}
          aria-label="Previous card"
          className="inline-flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-border-button-default bg-background-primary-default text-foreground-icon-secondary transition-colors hover:border-border-button-hover hover:text-foreground-icon-primary focus-visible:ring-2 focus-visible:ring-border-focus-ring focus-visible:outline-none"
        >
          <ArrowLeft02Icon className="size-4 rtl:rotate-180" aria-hidden />
        </button>

        {flipped ? (
          <div className="flex min-w-0 flex-1 flex-wrap items-center justify-center gap-2">
            <button
              type="button"
              onClick={() => mark("review")}
              className="inline-flex h-9 cursor-pointer items-center justify-center gap-1.5 rounded-full border border-border-button-default bg-background-primary-default px-3.5 text-caption-1-semibold text-status-orange-text transition-colors hover:border-status-orange-text focus-visible:ring-2 focus-visible:ring-border-focus-ring focus-visible:outline-none"
            >
              <RefreshIcon className="size-3.5 shrink-0" aria-hidden />
              <span>Review</span>
            </button>
            <button
              type="button"
              onClick={() => mark("known")}
              className="inline-flex h-9 cursor-pointer items-center justify-center gap-1.5 rounded-full bg-state-success-base px-4 text-caption-1-semibold text-text-white shadow-xs transition-opacity hover:opacity-90 focus-visible:ring-2 focus-visible:ring-border-focus-ring focus-visible:outline-none"
            >
              <Tick02Icon className="size-3.5 shrink-0" aria-hidden />
              <span>Got it</span>
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setFlipped(true)}
            className="inline-flex h-9 cursor-pointer items-center justify-center gap-1.5 rounded-full bg-[var(--fc-accent-soft)] px-4 text-caption-1-semibold text-[var(--fc-accent)] transition-opacity hover:opacity-85 focus-visible:ring-2 focus-visible:ring-border-focus-ring focus-visible:outline-none"
          >
            <FlipGlyph />
            <span>Flip card</span>
          </button>
        )}

        <button
          type="button"
          onClick={() => go(1)}
          aria-label="Next card"
          className="inline-flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-border-button-default bg-background-primary-default text-foreground-icon-secondary transition-colors hover:border-border-button-hover hover:text-foreground-icon-primary focus-visible:ring-2 focus-visible:ring-border-focus-ring focus-visible:outline-none"
        >
          <ArrowRight02Icon className="size-4 rtl:rotate-180" aria-hidden />
        </button>
      </div>

      {hasProgress ? (
        <p
          aria-live="polite"
          className="mt-3 text-center text-caption-2-medium text-text-tertiary"
        >
          {knownCount} mastered{reviewIds.length > 0 ? ` · ${reviewIds.length} to review` : ""}
        </p>
      ) : null}
    </div>
  );
}
