"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowUp02Icon } from "@/components/foundations/icons";

import { Tooltip, TooltipTrigger } from "@/components/base/tooltip/tooltip";
import { FluxLogo } from "@/components/foundations/logo/flux-logo";

export function LandingFooter() {
  function scrollToTop() {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <footer className="border-t border-separator-border px-4 py-10 sm:px-6">
      <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
        <div className="flex flex-col gap-1.5">
          <Link
            href="/"
            aria-label="Flux home"
            className="inline-flex w-fit items-center gap-2 rounded-lg text-text-primary transition-opacity hover:opacity-80 focus-visible:ring-2 focus-visible:ring-border-focus-ring focus-visible:outline-none"
          >
            <FluxLogo className="size-5.5 shrink-0" />
            <span className="font-display text-headline-semibold tracking-tight text-text-primary">
              Flux
            </span>
          </Link>
          <p className="text-body-2-regular text-text-secondary">
            Think deeper with everything you read.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          <a
            href="#how-it-works"
            className="rounded-full px-3 py-1.5 text-body-2-medium text-text-secondary transition-colors hover:bg-background-secondary-default hover:text-text-primary focus-visible:ring-2 focus-visible:ring-border-focus-ring focus-visible:outline-none"
          >
            How it works
          </a>
          <a
            href="#study-tools"
            className="rounded-full px-3 py-1.5 text-body-2-medium text-text-secondary transition-colors hover:bg-background-secondary-default hover:text-text-primary focus-visible:ring-2 focus-visible:ring-border-focus-ring focus-visible:outline-none"
          >
            Study tools
          </a>
          <a
            href="#formats"
            className="rounded-full px-3 py-1.5 text-body-2-medium text-text-secondary transition-colors hover:bg-background-secondary-default hover:text-text-primary focus-visible:ring-2 focus-visible:ring-border-focus-ring focus-visible:outline-none"
          >
            What it reads
          </a>
          <Link
            href="/dashboard"
            className="rounded-full px-3 py-1.5 text-body-2-medium text-text-secondary transition-colors hover:bg-background-secondary-default hover:text-text-primary focus-visible:ring-2 focus-visible:ring-border-focus-ring focus-visible:outline-none"
          >
            Dashboard
          </Link>

          <div aria-hidden className="hidden h-4 w-px bg-separator-border sm:block" />

          <span className="text-caption-1-regular text-text-tertiary">
            © 2026 Flux
          </span>

          <TooltipTrigger delay={300}>
            <button
              type="button"
              onClick={scrollToTop}
              aria-label="Scroll to top"
              className="flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-full border border-border-button-default bg-background-primary-default text-foreground-icon-secondary transition-colors hover:border-border-button-hover hover:text-foreground-icon-primary focus-visible:ring-2 focus-visible:ring-border-focus-ring focus-visible:outline-none"
            >
              <ArrowUp02Icon className="size-4" aria-hidden />
            </button>
            <Tooltip placement="top">Back to top</Tooltip>
          </TooltipTrigger>
        </div>
      </div>
    </footer>
  );
}
