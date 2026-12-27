import type { Metadata } from "next";

import { LandingTopbar } from "@/components/shell/landing-topbar";
import { LandingFooter } from "@/components/shell/landing-footer";
import { LandingPrimaryCta } from "@/components/landing/landing-cta-link";
import { HeroStickerArc } from "@/components/landing/source-stickers";
import { WorkspaceShowcase } from "@/components/landing/workspace-showcase";
import { ResearchPipelineGraphic } from "@/components/landing/research-pipeline-graphic";
import { ArtifactsShowcase } from "@/components/landing/artifacts-showcase";
import { FormatsFocusBento } from "@/components/landing/formats-focus-bento";
import { ClosingBand } from "@/components/landing/closing-band";
import { ParallaxLayer } from "@/components/landing/parallax-layer";
import { ScrollReveal } from "@/components/landing/scroll-reveal";
import { SITE_URL } from "@/lib/site";

const LANDING_DESCRIPTION =
  "Put your PDFs, Word docs, spreadsheets, slide decks, web articles, and YouTube videos in one workspace. Ask questions in plain English and see the exact page or moment behind every answer.";

export const metadata: Metadata = {
  title: { absolute: "Flux | Think deeper with everything you read" },
  description: LANDING_DESCRIPTION,
  alternates: { canonical: "/" },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: "Flux",
  applicationCategory: "EducationalApplication",
  operatingSystem: "Web",
  url: SITE_URL,
  description: LANDING_DESCRIPTION,
};

function HeroSection() {
  return (
    <section className="px-4 pt-8 pb-16 sm:px-6 sm:pt-12 sm:pb-24">
      <HeroStickerArc>
        <h1 className="flux-hero-enter font-display text-display-3-semibold text-text-primary sm:text-display-2-semibold lg:text-display-1-semibold tracking-[-0.03em] text-balance">
          Everything you read, finally connected.
        </h1>

        <p
          className="flux-hero-enter text-headline-regular text-text-secondary mt-4 max-w-xl leading-relaxed text-balance"
          style={{ animationDelay: "90ms" }}
        >
          Bring your PDFs, slides, spreadsheets, videos, and links into one
          workspace. Ask anything and get answers that cite the exact page or
          moment.
        </p>

        <div
          className="flux-hero-enter mt-7 flex flex-wrap items-center justify-center gap-3"
          style={{ animationDelay: "180ms" }}
        >
          <LandingPrimaryCta />
          <a
            href="#how-it-works"
            className="text-body-medium text-text-secondary hover:bg-background-secondary-default hover:text-text-primary focus-visible:ring-border-focus-ring inline-flex h-11 items-center justify-center rounded-full px-4 transition-colors focus-visible:ring-2 focus-visible:outline-none"
          >
            See how it works
          </a>
        </div>

        <p
          className="flux-hero-enter text-caption-1-regular text-text-tertiary mt-4"
          style={{ animationDelay: "220ms" }}
        >
          Sign in with Google, GitHub, or email.
        </p>
      </HeroStickerArc>

      <div
        className="flux-hero-enter mt-12 sm:mt-14 lg:mt-16"
        style={{ animationDelay: "300ms" }}
      >
        <ParallaxLayer offset={-20}>
          <WorkspaceShowcase />
        </ParallaxLayer>
      </div>
    </section>
  );
}

function VerificationSection() {
  return (
    <section
      id="how-it-works"
      className="border-separator-border scroll-mt-24 border-t px-4 py-16 sm:px-6 sm:py-24"
    >
      <ScrollReveal className="mx-auto max-w-5xl">
        <ParallaxLayer offset={10} className="mx-auto max-w-2xl text-center">
          <h2 className="font-display text-display-4-semibold text-text-primary sm:text-display-3-semibold tracking-[-0.025em] text-balance">
            Every answer points back to your files.
          </h2>
          <p className="text-body-regular text-text-secondary mt-3 text-balance">
            Click any file to see how Flux pulls the exact quote and links
            straight to it.
          </p>
        </ParallaxLayer>

        <ParallaxLayer offset={-16} className="mt-10">
          <ResearchPipelineGraphic />
        </ParallaxLayer>
      </ScrollReveal>
    </section>
  );
}

function ArtifactsSection() {
  return (
    <section
      id="study-tools"
      className="border-separator-border scroll-mt-24 border-t px-4 py-16 sm:px-6 sm:py-24"
    >
      <ScrollReveal className="mx-auto max-w-6xl">
        <ParallaxLayer offset={10} className="max-w-2xl">
          <h2 className="font-display text-display-4-semibold text-text-primary sm:text-display-3-semibold tracking-[-0.025em] text-balance">
            Six ways to remember what you read.
          </h2>
          <p className="text-body-regular text-text-secondary mt-3 leading-relaxed">
            Pick the files you want to study and let Flux build clean notes,
            practice questions, or visual maps right beside your chat.
          </p>
        </ParallaxLayer>

        <ParallaxLayer offset={-16} className="mt-10">
          <ArtifactsShowcase />
        </ParallaxLayer>
      </ScrollReveal>
    </section>
  );
}

function FormatsAndErgonomicsSection() {
  return (
    <section
      id="formats"
      className="border-separator-border scroll-mt-24 border-t px-4 py-16 sm:px-6 sm:py-24"
    >
      <ScrollReveal className="mx-auto max-w-6xl">
        <ParallaxLayer offset={10} className="max-w-2xl">
          <h2 className="font-display text-display-4-semibold text-text-primary sm:text-display-3-semibold tracking-[-0.025em] text-balance">
            Works with the files you already have.
          </h2>
          <p className="text-body-regular text-text-secondary mt-3 leading-relaxed">
            Read every source right beside your chat, stay locked on what
            matters, and save your best insights in one click.
          </p>
        </ParallaxLayer>

        <ParallaxLayer offset={-16} className="mt-10">
          <FormatsFocusBento />
        </ParallaxLayer>
      </ScrollReveal>
    </section>
  );
}

export default function Home() {
  return (
    <div className="flux-landing bg-background-full text-text-primary flex min-h-dvh flex-col">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <a
        href="#main"
        className="focus:bg-background-primary-default focus:text-body-2-medium focus:text-text-primary focus:ring-border-focus-ring sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-50 focus:rounded-full focus:px-4 focus:py-2 focus:shadow-md focus:ring-2 focus:outline-none"
      >
        Skip to content
      </a>
      <LandingTopbar />
      <main id="main" className="flex-1">
        <HeroSection />
        <VerificationSection />
        <ArtifactsSection />
        <FormatsAndErgonomicsSection />
        <ScrollReveal>
          <ClosingBand />
        </ScrollReveal>
      </main>
      <LandingFooter />
    </div>
  );
}
