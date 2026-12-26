"use client";

import * as React from "react";
import { ArrowLeft01Icon, ArrowRight01Icon } from "@/components/foundations/icons";

import type { Source } from "@/lib/api";
import { Button } from "@/components/base/buttons/button";
import {
  SegmentedControl,
  SegmentedControlItem,
} from "@/components/base/segmented-control/segmented-control";

interface PptSlide {
  slideNumber: number;
  title: string;
  bullets: string[];
}

function parseRawContentToSlides(content: string): PptSlide[] {
  if (!content || !content.trim()) return [];

  const blocks = content.split(/(?=^###\s+Slide\s+\d+)/m).filter(Boolean);

  if (blocks.length <= 1) {
    const paragraphs = content
      .split(/\n\s*\n/)
      .map((p) => p.trim())
      .filter((p) => p.length > 0);

    if (paragraphs.length === 0) return [];

    return paragraphs.map((para, idx) => {
      const lines = para
        .split("\n")
        .map((l) => l.trim())
        .filter(Boolean);
      const title =
        lines[0]?.replace(/^[#•\-\*]+\s*/, "") || `Slide ${idx + 1}`;
      const bullets = lines
        .slice(1)
        .map((l) => l.replace(/^[•\-\*]+\s*/, "").trim())
        .filter(Boolean);

      return {
        slideNumber: idx + 1,
        title,
        bullets,
      };
    });
  }

  return blocks.map((block, idx) => {
    const lines = block
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean);
    let title = `Slide ${idx + 1}`;

    if (lines[0]?.startsWith("### Slide")) {
      const titleMatch = lines[0].match(/###\s+Slide\s+\d+:?\s*(.*)/i);
      title = titleMatch?.[1]?.trim() || title;
    } else {
      title = lines[0]?.replace(/^[#•\-\*]+\s*/, "") || title;
    }

    const bullets = lines
      .slice(1)
      .map((l) => l.replace(/^[•\-\*]+\s*/, "").trim())
      .filter(Boolean);

    return {
      slideNumber: idx + 1,
      title,
      bullets,
    };
  });
}

export function PptSlideView({ source }: { source: Source }) {
  const [currentSlideIdx, setCurrentSlideIdx] = React.useState(0);
  const [viewStyle, setViewStyle] = React.useState<"single" | "all">("single");

  const slides: PptSlide[] = React.useMemo(() => {
    const metaSlides = source.metadata?.slides;
    if (Array.isArray(metaSlides) && metaSlides.length > 0) {
      return metaSlides as PptSlide[];
    }
    return parseRawContentToSlides(source.content || "");
  }, [source.metadata?.slides, source.content]);

  React.useEffect(() => {
    if (currentSlideIdx >= slides.length) {
      setCurrentSlideIdx(0);
    }
  }, [slides.length, currentSlideIdx]);

  React.useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (viewStyle !== "single") return;
      if (e.key === "ArrowLeft") {
        setCurrentSlideIdx((prev) => Math.max(0, prev - 1));
      } else if (e.key === "ArrowRight") {
        setCurrentSlideIdx((prev) => Math.min(slides.length - 1, prev + 1));
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [slides.length, viewStyle]);

  const activeSlide = slides[currentSlideIdx] ?? null;

  if (!slides || slides.length === 0 || !activeSlide) {
    return (
      <div className="p-8 text-center text-body-2-regular text-text-tertiary">
        No slide content found.
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col overflow-hidden">
      {slides.length > 1 ? (
        <div className="flex shrink-0 items-center justify-end border-b border-separator-border px-3 py-2">
          <SegmentedControl
            aria-label="Slide layout"
            selectedKeys={[viewStyle]}
            onSelectionChange={(keys) => {
              const next = [...(keys as Set<string>)][0];
              if (next === "single" || next === "all") setViewStyle(next);
            }}
          >
            <SegmentedControlItem id="single">Single</SegmentedControlItem>
            <SegmentedControlItem id="all">All</SegmentedControlItem>
          </SegmentedControl>
        </div>
      ) : null}

      {viewStyle === "single" ? (
        <div className="flex min-h-0 flex-1 flex-col items-center justify-center overflow-y-auto p-3.5 sm:p-5">
          <div className="flex min-h-[220px] w-full max-w-xl flex-col justify-between overflow-hidden rounded-2xl bg-background-primary-default p-4 shadow-xs sm:aspect-[16/10] sm:p-6">
            <div className="mb-2 flex shrink-0 items-center justify-between font-mono text-caption-1-medium text-text-tertiary">
              <span>Slide {activeSlide.slideNumber}</span>
              <span>
                {activeSlide.slideNumber} / {slides.length}
              </span>
            </div>

            <div className="my-auto min-h-0 flex-1 overflow-y-auto pe-1">
              <h3 className="mb-2 text-headline-semibold break-words text-text-primary">
                {activeSlide.title}
              </h3>
              {activeSlide.bullets?.length > 0 ? (
                <ul className="list-disc space-y-1.5 ps-4 text-body-2-regular leading-relaxed break-words text-text-secondary">
                  {activeSlide.bullets.map((bullet, idx) => (
                    <li key={idx}>{bullet}</li>
                  ))}
                </ul>
              ) : null}
            </div>
          </div>

          {slides.length > 1 ? (
            <div className="mt-4 flex shrink-0 items-center justify-center gap-2">
              <Button
                variant="secondary"
                size="xs"
                leadingIcon={ArrowLeft01Icon}
                disabled={currentSlideIdx === 0}
                onClick={() => setCurrentSlideIdx((prev) => Math.max(0, prev - 1))}
              >
                Previous
              </Button>
              <span className="px-2 font-mono text-caption-1-medium text-text-tertiary">
                {currentSlideIdx + 1} of {slides.length}
              </span>
              <Button
                variant="secondary"
                size="xs"
                trailingIcon={ArrowRight01Icon}
                disabled={currentSlideIdx === slides.length - 1}
                onClick={() =>
                  setCurrentSlideIdx((prev) =>
                    Math.min(slides.length - 1, prev + 1),
                  )
                }
              >
                Next
              </Button>
            </div>
          ) : null}
        </div>
      ) : (
        <div className="min-h-0 flex-1 space-y-3 overflow-y-auto p-3.5">
          {slides.map((slide) => (
            <div
              key={`slide-box-${slide.slideNumber}`}
              className="rounded-2xl bg-background-primary-default p-4 shadow-xs"
            >
              <div className="mb-1.5 font-mono text-caption-1-medium text-text-tertiary">
                Slide {slide.slideNumber}
              </div>
              <h4 className="mb-2 text-body-semibold text-text-primary">
                {slide.title}
              </h4>
              {slide.bullets?.length > 0 ? (
                <ul className="list-disc space-y-1 ps-4 text-body-2-regular leading-relaxed text-text-secondary">
                  {slide.bullets.map((bullet, idx) => (
                    <li key={idx}>{bullet}</li>
                  ))}
                </ul>
              ) : null}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
