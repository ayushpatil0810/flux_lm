import type { Metadata } from "next";
import { Suspense } from "react";
import { headers } from "next/headers";
import {
  Bookmark02Icon,
  BrainIcon,
  Doc01Icon,
  Globe02Icon,
  Layers01Icon,
  Note01Icon,
  Pdf01Icon,
  Presentation01Icon,
  TextSquareIcon,
  Xls01Icon,
  YoutubeIcon,
} from "@/components/foundations/icons";

import { auth } from "@/server/auth";
import { LandingTopbar } from "@/components/shell/landing-topbar";
import { LandingFooter } from "@/components/shell/landing-footer";
import { LandingPrimaryCta } from "@/components/landing/landing-cta-link";
import { HeroStickerArc } from "@/components/landing/source-stickers";
import { WorkspaceShowcase } from "@/components/landing/workspace-showcase";
import { ResearchPipelineGraphic } from "@/components/landing/research-pipeline-graphic";
import { ArtifactsShowcase } from "@/components/landing/artifacts-showcase";
import { ClosingBand } from "@/components/landing/closing-band";
import { ScrollReveal } from "@/components/landing/scroll-reveal";

export const metadata: Metadata = {
  title: { absolute: "Flux | Think deeper with everything you read" },
  description:
    "Put your PDFs, Word docs, spreadsheets, slide decks, web articles, and YouTube videos in one workspace. Ask questions in plain English and see the exact page or moment behind every answer.",
};

const FORMAT_SPECS = [
  {
    icon: Pdf01Icon,
    color: "text-text-error-primary",
    name: "PDFs",
    detail: "Opens right to the exact page you need.",
  },
  {
    icon: Doc01Icon,
    color: "text-text-accent",
    name: "Word documents",
    detail: "Keeps headings, lists, and tables easy to read.",
  },
  {
    icon: Xls01Icon,
    color: "text-state-success-text",
    name: "Excel spreadsheets",
    detail: "Browse sheets, search rows, and copy data in one click.",
  },
  {
    icon: Presentation01Icon,
    color: "text-status-orange-text",
    name: "PowerPoint slides",
    detail: "Flip through one slide at a time or read the whole deck.",
  },
  {
    icon: YoutubeIcon,
    color: "text-text-error-primary",
    name: "YouTube videos",
    detail: "Read along with the transcript and jump to the exact moment.",
  },
  {
    icon: Globe02Icon,
    color: "text-text-accent",
    name: "Web articles",
    detail: "Saves just the article, without ads or clutter.",
  },
  {
    icon: TextSquareIcon,
    color: "text-status-purple-text",
    name: "Notes & Markdown",
    detail: "Keep formatted outlines, drafts, and meeting notes together.",
  },
  {
    icon: Note01Icon,
    color: "text-foreground-icon-secondary",
    name: "Pasted text",
    detail: "Drop in quick notes or save favorite answers right back in.",
  },
] as const;

function HeroSection({ isLoggedIn }: { isLoggedIn?: boolean }) {
  return (
    <section className="px-4 pt-8 pb-16 sm:px-6 sm:pt-12 sm:pb-24">
      <HeroStickerArc>
        <h1 className="flux-hero-enter font-display text-display-3-semibold tracking-[-0.03em] text-balance text-text-primary sm:text-display-2-semibold lg:text-display-1-semibold">
          Everything you read, finally connected.
        </h1>

        <p
          className="flux-hero-enter mt-4 max-w-lg text-headline-regular leading-relaxed text-balance text-text-secondary"
          style={{ animationDelay: "90ms" }}
        >
          Keep your files, videos, and links together. Get cited answers and
          study tools in seconds.
        </p>

        <div
          className="flux-hero-enter mt-7 flex flex-wrap items-center justify-center gap-3"
          style={{ animationDelay: "180ms" }}
        >
          <LandingPrimaryCta initialIsLoggedIn={isLoggedIn} />
          <a
            href="#how-it-works"
            className="inline-flex h-11 items-center justify-center rounded-full px-4 text-body-medium text-text-secondary transition-colors hover:bg-background-secondary-default hover:text-text-primary focus-visible:ring-2 focus-visible:ring-border-focus-ring focus-visible:outline-none"
          >
            See how it works
          </a>
        </div>
      </HeroStickerArc>

      <div
        className="flux-hero-enter mt-12 sm:mt-14 lg:mt-16"
        style={{ animationDelay: "260ms" }}
      >
        <WorkspaceShowcase />
      </div>
    </section>
  );
}

function VerificationSection() {
  return (
    <section
      id="how-it-works"
      className="scroll-mt-24 border-t border-separator-border px-4 py-16 sm:px-6 sm:py-24"
    >
      <ScrollReveal className="mx-auto max-w-5xl">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="font-display text-display-4-semibold tracking-[-0.025em] text-balance text-text-primary sm:text-display-3-semibold">
            Every answer points back to your files.
          </h2>
          <p className="mt-3 text-body-regular text-balance text-text-secondary">
            Click any file to see how Flux pulls the exact quote and links
            straight to it.
          </p>
        </div>

        <div className="mt-10">
          <ResearchPipelineGraphic />
        </div>
      </ScrollReveal>
    </section>
  );
}

function ArtifactsSection() {
  return (
    <section
      id="study-tools"
      className="scroll-mt-24 border-t border-separator-border px-4 py-16 sm:px-6 sm:py-24"
    >
      <ScrollReveal className="mx-auto max-w-6xl">
        <div className="max-w-2xl">
          <h2 className="font-display text-display-4-semibold tracking-[-0.025em] text-balance text-text-primary sm:text-display-3-semibold">
            Six ways to remember what you read.
          </h2>
          <p className="mt-3 text-body-regular leading-relaxed text-text-secondary">
            Pick the files you want to study and let Flux build clean notes,
            practice questions, or visual maps right beside your chat.
          </p>
        </div>

        <div className="mt-10">
          <ArtifactsShowcase />
        </div>
      </ScrollReveal>
    </section>
  );
}

function FormatsAndErgonomicsSection() {
  return (
    <section
      id="formats"
      className="scroll-mt-24 border-t border-separator-border px-4 py-16 sm:px-6 sm:py-24"
    >
      <ScrollReveal className="mx-auto grid max-w-6xl gap-14 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-7">
          <h2 className="font-display text-title-1-semibold tracking-[-0.02em] text-text-primary sm:text-display-4-semibold">
            Everything you read, in one place
          </h2>
          <p className="mt-3 max-w-prose text-body-regular text-text-secondary">
            Open and read every file right next to your chat, without bouncing
            between five different apps.
          </p>

          <ul className="mt-8 grid divide-y divide-separator-border border-y border-separator-border sm:grid-cols-2 sm:gap-x-8">
            {FORMAT_SPECS.map((item) => {
              const Icon = item.icon;
              return (
                <li key={item.name} className="flex items-start gap-3 py-4">
                  <Icon
                    className={`mt-0.5 size-5 shrink-0 ${item.color}`}
                    aria-hidden
                  />
                  <div className="min-w-0">
                    <p className="text-body-medium text-text-primary">
                      {item.name}
                    </p>
                    <p className="mt-0.5 text-body-2-regular leading-relaxed text-text-secondary">
                      {item.detail}
                    </p>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="lg:col-span-5">
          <h2 className="font-display text-title-1-semibold tracking-[-0.02em] text-text-primary sm:text-display-4-semibold">
            Made for real focus
          </h2>
          <p className="mt-3 text-body-regular text-text-secondary">
            Simple tools that stay out of your way until you need them.
          </p>

          <dl className="mt-8 divide-y divide-separator-border border-y border-separator-border">
            <div className="flex items-start gap-3.5 py-5">
              <BrainIcon
                className="mt-0.5 size-5 shrink-0 text-foreground-icon-secondary"
                aria-hidden
              />
              <div>
                <dt className="text-body-medium text-text-primary">
                  Remembers what matters to you
                </dt>
                <dd className="mt-1 text-body-2-regular leading-relaxed text-text-secondary">
                  View, edit, or delete what Flux remembers about your
                  preferences anytime. It steps aside whenever you focus on
                  specific files.
                </dd>
              </div>
            </div>

            <div className="flex items-start gap-3.5 py-5">
              <Layers01Icon
                className="mt-0.5 size-5 shrink-0 text-foreground-icon-secondary"
                aria-hidden
              />
              <div>
                <dt className="text-body-medium text-text-primary">
                  Ask across everything at once
                </dt>
                <dd className="mt-1 text-body-2-regular leading-relaxed text-text-secondary">
                  Compare a PDF, a YouTube talk, and a spreadsheet in one
                  question, or focus on a single file when you want a tighter
                  answer.
                </dd>
              </div>
            </div>

            <div className="flex items-start gap-3.5 py-5">
              <Bookmark02Icon
                className="mt-0.5 size-5 shrink-0 text-foreground-icon-secondary"
                aria-hidden
              />
              <div>
                <dt className="text-body-medium text-text-primary">
                  Turn great replies into notes
                </dt>
                <dd className="mt-1 text-body-2-regular leading-relaxed text-text-secondary">
                  Save any helpful answer back into your workspace as a note,
                  with all its source links neatly attached.
                </dd>
              </div>
            </div>
          </dl>
        </div>
      </ScrollReveal>
    </section>
  );
}

function LandingPageShell({ isLoggedIn }: { isLoggedIn?: boolean }) {
  return (
    <div className="flux-landing flex min-h-dvh flex-col bg-background-full text-text-primary">
      <LandingTopbar isLoggedIn={isLoggedIn} />
      <main className="flex-1">
        <HeroSection isLoggedIn={isLoggedIn} />
        <VerificationSection />
        <ArtifactsSection />
        <FormatsAndErgonomicsSection />
        <ScrollReveal>
          <ClosingBand isLoggedIn={isLoggedIn} />
        </ScrollReveal>
      </main>
      <LandingFooter />
    </div>
  );
}

async function LandingContent() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });
  return <LandingPageShell isLoggedIn={!!session?.user} />;
}

export default function Home() {
  return (
    <Suspense fallback={<LandingPageShell />}>
      <LandingContent />
    </Suspense>
  );
}
