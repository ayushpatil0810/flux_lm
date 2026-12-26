import type { ReactNode } from "react";
import { cx } from "@/utils/cx";

interface GlyphProps {
  className?: string;
}

export function YouTubeGlyph({ className }: GlyphProps) {
  return (
    <svg
      viewBox="0 0 36 26"
      className={cx("h-5 w-7 shrink-0", className)}
      aria-hidden="true"
    >
      <rect width="36" height="26" rx="7" fill="#FF0033" />
      <path d="M15 8.5L23.5 13L15 17.5V8.5Z" fill="#FFFFFF" />
    </svg>
  );
}

export function WordGlyph({ className }: GlyphProps) {
  return (
    <svg
      viewBox="0 0 32 32"
      className={cx("size-6 shrink-0", className)}
      aria-hidden="true"
    >
      <rect x="10" y="3" width="19" height="26" rx="3" fill="#41A5EE" />
      <rect x="10" y="9.5" width="19" height="6.5" fill="#2B7CD3" />
      <rect x="10" y="16" width="19" height="6.5" fill="#185ABD" />
      <rect x="10" y="22.5" width="19" height="6.5" rx="2" fill="#103F91" />
      <rect x="3" y="8" width="16" height="16" rx="3" fill="#185ABD" />
      <path
        d="M6.6 12.2L8.4 19.8H9.8L11 14.5L12.2 19.8H13.6L15.4 12.2H13.9L12.9 17.3L11.7 12.2H10.3L9.1 17.3L8.1 12.2H6.6Z"
        fill="#FFFFFF"
      />
    </svg>
  );
}

export function ExcelGlyph({ className }: GlyphProps) {
  return (
    <svg
      viewBox="0 0 32 32"
      className={cx("size-6 shrink-0", className)}
      aria-hidden="true"
    >
      <rect x="10" y="3" width="19" height="26" rx="3" fill="#33C481" />
      <rect x="10" y="9.5" width="19" height="6.5" fill="#21A366" />
      <rect x="10" y="16" width="19" height="6.5" fill="#107C41" />
      <rect x="10" y="22.5" width="19" height="6.5" rx="2" fill="#0B5C30" />
      <rect x="3" y="8" width="16" height="16" rx="3" fill="#107C41" />
      <path
        d="M7.6 12.2L10.1 16L7.5 19.8H9.3L11 17.1L12.7 19.8H14.5L11.9 16L14.4 12.2H12.7L11 14.9L9.3 12.2H7.6Z"
        fill="#FFFFFF"
      />
    </svg>
  );
}

function PowerPointGlyph({ className }: GlyphProps) {
  return (
    <svg
      viewBox="0 0 32 32"
      className={cx("size-6 shrink-0", className)}
      aria-hidden="true"
    >
      <circle cx="19" cy="16" r="11" fill="#ED6C47" />
      <path d="M19 5A11 11 0 0 1 30 16H19V5Z" fill="#FF8F6B" />
      <path d="M19 16H30A11 11 0 0 1 19 27V16Z" fill="#D24726" />
      <rect x="3" y="8" width="16" height="16" rx="3" fill="#D24726" />
      <path
        d="M8.1 12.2H11.2C12.7 12.2 13.7 13.1 13.7 14.5C13.7 15.9 12.7 16.8 11.2 16.8H9.7V19.8H8.1V12.2ZM9.7 13.5V15.5H11C11.7 15.5 12.1 15.1 12.1 14.5C12.1 13.9 11.7 13.5 11 13.5H9.7Z"
        fill="#FFFFFF"
      />
    </svg>
  );
}

export function PdfGlyph({ className }: GlyphProps) {
  return (
    <svg
      viewBox="0 0 32 32"
      className={cx("size-6 shrink-0", className)}
      aria-hidden="true"
    >
      <path
        d="M6 4.5C6 3.12 7.12 2 8.5 2H19.5L26 8.5V27.5C26 28.88 24.88 30 23.5 30H8.5C7.12 30 6 28.88 6 27.5V4.5Z"
        fill="#FDE8EA"
        stroke="#E12D39"
        strokeWidth="1.5"
      />
      <path d="M19 2V7.5C19 8.33 19.67 9 20.5 9H26" fill="#F8B4B8" />
      <rect x="4" y="15.5" width="24" height="9" rx="2.5" fill="#E12D39" />
      <text
        x="16"
        y="22.1"
        textAnchor="middle"
        fill="#FFFFFF"
        fontSize="6.8"
        fontWeight="700"
        fontFamily="var(--font-inter), sans-serif"
      >
        PDF
      </text>
    </svg>
  );
}

function WebGlyph({ className }: GlyphProps) {
  return (
    <svg
      viewBox="0 0 32 32"
      className={cx("size-6 shrink-0", className)}
      aria-hidden="true"
    >
      <circle cx="16" cy="16" r="12.5" fill="#2667FF" />
      <ellipse
        cx="16"
        cy="16"
        rx="5.5"
        ry="12"
        fill="none"
        stroke="#FFFFFF"
        strokeWidth="1.5"
      />
      <line
        x1="4"
        y1="16"
        x2="28"
        y2="16"
        stroke="#FFFFFF"
        strokeWidth="1.5"
      />
      <line
        x1="6"
        y1="10.5"
        x2="26"
        y2="10.5"
        stroke="#FFFFFF"
        strokeWidth="1.3"
        strokeOpacity="0.85"
      />
      <line
        x1="6"
        y1="21.5"
        x2="26"
        y2="21.5"
        stroke="#FFFFFF"
        strokeWidth="1.3"
        strokeOpacity="0.85"
      />
    </svg>
  );
}

function NotesGlyph({ className }: GlyphProps) {
  return (
    <svg
      viewBox="0 0 32 32"
      className={cx("size-6 shrink-0", className)}
      aria-hidden="true"
    >
      <rect
        x="4"
        y="4"
        width="24"
        height="24"
        rx="5"
        fill="#FEF08A"
        stroke="#CA8A04"
        strokeWidth="1.5"
      />
      <line
        x1="9"
        y1="11.5"
        x2="23"
        y2="11.5"
        stroke="#854D0E"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <line
        x1="9"
        y1="16.5"
        x2="23"
        y2="16.5"
        stroke="#854D0E"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <line
        x1="9"
        y1="21.5"
        x2="17"
        y2="21.5"
        stroke="#854D0E"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

const ARC_ITEMS = [
  {
    id: "pdf",
    label: "PDF",
    desktopIcon: <PdfGlyph className="size-10" />,
    mobileIcon: <PdfGlyph className="size-8" />,
    desktopPos: "left-[1%] top-[198px] -rotate-12",
    delay: "300ms",
  },
  {
    id: "word",
    label: "Word",
    desktopIcon: <WordGlyph className="size-10" />,
    mobileIcon: <WordGlyph className="size-8" />,
    desktopPos: "left-[5%] top-[110px] -rotate-8",
    delay: "220ms",
  },
  {
    id: "excel",
    label: "Excel",
    desktopIcon: <ExcelGlyph className="size-10" />,
    mobileIcon: <ExcelGlyph className="size-8" />,
    desktopPos: "left-[18%] top-[34px] -rotate-4",
    delay: "140ms",
  },
  {
    id: "youtube",
    label: "YouTube",
    desktopIcon: <YouTubeGlyph className="h-8 w-11" />,
    mobileIcon: <YouTubeGlyph className="h-6 w-9" />,
    desktopPos: "left-1/2 top-0 -translate-x-1/2 rotate-0",
    delay: "60ms",
  },
  {
    id: "slides",
    label: "PowerPoint",
    desktopIcon: <PowerPointGlyph className="size-10" />,
    mobileIcon: <PowerPointGlyph className="size-8" />,
    desktopPos: "right-[18%] top-[34px] rotate-4",
    delay: "140ms",
  },
  {
    id: "web",
    label: "Web",
    desktopIcon: <WebGlyph className="size-10" />,
    mobileIcon: <WebGlyph className="size-8" />,
    desktopPos: "right-[5%] top-[110px] rotate-8",
    delay: "220ms",
  },
  {
    id: "notes",
    label: "Notes",
    desktopIcon: <NotesGlyph className="size-10" />,
    mobileIcon: <NotesGlyph className="size-8" />,
    desktopPos: "right-[1%] top-[198px] rotate-12",
    delay: "300ms",
  },
] as const;

/** Compact semicircular arch of bare source icons framing the hero heading. */
export function HeroStickerArc({ children }: { children: ReactNode }) {
  return (
    <div className="relative mx-auto w-full max-w-4xl">
      {/* Desktop compact arch */}
      <div className="pointer-events-none absolute inset-x-0 top-0 hidden h-[276px] lg:block">
        <svg
          aria-hidden="true"
          viewBox="0 0 896 276"
          fill="none"
          className="flux-arc-line absolute inset-0 size-full text-border-button-hover"
        >
          <path
            d="M 28 264 A 420 236 0 0 1 868 264"
            stroke="currentColor"
            strokeWidth="1.25"
            strokeDasharray="5 7"
            strokeOpacity="0.65"
          />
          <path
            d="M 88 268 A 360 198 0 0 1 808 268"
            stroke="currentColor"
            strokeWidth="1"
            strokeOpacity="0.28"
          />
        </svg>

        <div className="group/arc pointer-events-auto relative size-full">
          {ARC_ITEMS.map((item) => (
            <div
              key={item.id}
              aria-label={item.label}
              title={item.label}
              className={cx(
                "absolute drop-shadow-[0_6px_12px_rgb(0_0_0/0.14)] transition-[transform,opacity,filter] duration-250 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover/arc:opacity-55 hover:!opacity-100 hover:-translate-y-1.5 hover:scale-120 hover:rotate-0 hover:drop-shadow-[0_12px_20px_rgb(0_0_0/0.22)] motion-reduce:transition-none",
                item.desktopPos,
              )}
            >
              <div
                className="flux-arc-pop"
                style={{ animationDelay: item.delay }}
              >
                {item.desktopIcon}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Mobile & tablet bare icon row */}
      <div className="mb-5 flex flex-wrap items-center justify-center gap-3.5 lg:hidden">
        {ARC_ITEMS.map((item, idx) => (
          <div
            key={item.id}
            aria-label={item.label}
            title={item.label}
            className={cx(
              "drop-shadow-[0_6px_12px_rgb(0_0_0/0.14)]",
              idx % 2 === 0 ? "-rotate-6" : "rotate-6",
            )}
          >
            <div
              className="flux-arc-pop"
              style={{ animationDelay: item.delay }}
            >
              {item.mobileIcon}
            </div>
          </div>
        ))}
      </div>

      <div className="relative z-10 mx-auto flex max-w-xl flex-col items-center text-center lg:pt-24 lg:pb-4">
        {children}
      </div>
    </div>
  );
}

/** Flanking bare source icons on the closing banner. */
export function ClosingStickers() {
  return (
    <div aria-hidden="true" className="pointer-events-none hidden md:block">
      <div className="absolute start-10 top-10 -rotate-12 drop-shadow-[0_8px_16px_rgb(0_0_0/0.22)] lg:start-16 lg:top-12">
        <YouTubeGlyph className="h-8 w-12" />
      </div>
      <div className="absolute start-14 bottom-10 rotate-6 drop-shadow-[0_8px_16px_rgb(0_0_0/0.22)] lg:start-24 lg:bottom-12">
        <WordGlyph className="size-11" />
      </div>
      <div className="absolute end-10 top-11 rotate-10 drop-shadow-[0_8px_16px_rgb(0_0_0/0.22)] lg:end-16 lg:top-13">
        <PdfGlyph className="size-11" />
      </div>
      <div className="absolute end-14 bottom-10 -rotate-6 drop-shadow-[0_8px_16px_rgb(0_0_0/0.22)] lg:end-24 lg:bottom-12">
        <ExcelGlyph className="size-11" />
      </div>
    </div>
  );
}
