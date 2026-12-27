import { LandingPrimaryCta } from "@/components/landing/landing-cta-link";
import { ParallaxLayer } from "@/components/landing/parallax-layer";
import { ClosingStickers } from "@/components/landing/source-stickers";

export function ClosingBand() {
  return (
    <section className="px-4 pb-16 sm:px-6 sm:pb-24">
      <div className="relative isolate mx-auto max-w-6xl overflow-hidden rounded-3xl bg-closing-band-background px-6 py-16 text-center shadow-[var(--shadow-closing-band)] ring-1 ring-closing-band-border sm:px-12 sm:py-20">
        <ParallaxLayer
          offset={32}
          className="pointer-events-none absolute -inset-y-10 inset-x-0 -z-10"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 960 360"
            fill="none"
            preserveAspectRatio="xMidYMid slice"
            className="size-full text-closing-band-pattern"
          >
            <path d="M-40 280 C 180 180, 320 340, 540 210 S 820 80, 1000 160" stroke="currentColor" strokeWidth="1.25" />
            <path d="M-40 240 C 180 140, 320 300, 540 170 S 820 40, 1000 120" stroke="currentColor" strokeWidth="1.25" />
            <path d="M-40 320 C 180 220, 320 380, 540 250 S 820 120, 1000 200" stroke="currentColor" strokeWidth="1.25" />
            <circle cx="148" cy="92" r="64" stroke="currentColor" strokeWidth="1" />
            <circle cx="148" cy="92" r="108" stroke="currentColor" strokeWidth="1" strokeDasharray="4 6" />
            <circle cx="826" cy="264" r="78" stroke="currentColor" strokeWidth="1" />
            <circle cx="826" cy="264" r="126" stroke="currentColor" strokeWidth="1" strokeDasharray="4 6" />
          </svg>
        </ParallaxLayer>

        <ClosingStickers />

        <div className="relative mx-auto max-w-xl">
          <h2 className="font-display text-display-4-semibold tracking-[-0.025em] text-balance text-closing-band-heading sm:text-display-3-semibold">
            Less tab-switching. More understanding.
          </h2>
          <p className="mx-auto mt-4 max-w-md text-headline-regular text-closing-band-body text-balance">
            Create your first workspace in seconds with Google, GitHub, or
            email.
          </p>
          <div className="mt-8 flex justify-center">
            <LandingPrimaryCta variant="inverted" />
          </div>
        </div>
      </div>
    </section>
  );
}
