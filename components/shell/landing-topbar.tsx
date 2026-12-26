"use client";

import * as React from "react";
import Link from "next/link";

import { authClient } from "@/lib/auth-client";
import { ThemeToggle } from "@/components/application/theme/theme-toggle";
import { FluxUserMenu } from "@/components/flux/shell/flux-user-menu";
import { FluxLogo } from "@/components/foundations/logo/flux-logo";

interface LandingTopbarProps {
  isLoggedIn?: boolean;
}

const navLinks = [
  { href: "#how-it-works", label: "How it works" },
  { href: "#study-tools", label: "Study tools" },
  { href: "#formats", label: "What it reads" },
] as const;

const navPrimaryCtaClass =
  "inline-flex h-8 shrink-0 items-center justify-center rounded-full bg-accent-600 px-3.5 text-caption-1-medium whitespace-nowrap text-text-white shadow-[var(--shadow-button-primary)] ring-1 ring-button-primary-ring transition-[scale,box-shadow] duration-150 ease-out hover:shadow-[var(--shadow-button-primary-hover)] active:scale-[0.985] active:shadow-[var(--shadow-button-primary-active)] motion-reduce:transition-none motion-reduce:active:scale-100 focus-visible:ring-2 focus-visible:ring-border-focus-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background-primary-default focus-visible:outline-none [text-shadow:0_1px_1px_color-mix(in_srgb,var(--color-accent-950)_35%,transparent)]";

/**
 * Centered floating glass pill navigation for the landing page.
 */
export function LandingTopbar({
  isLoggedIn: initialIsLoggedIn,
}: LandingTopbarProps = {}) {
  const { data: session } = authClient.useSession();
  const authenticated = session?.user
    ? true
    : session === null
      ? false
      : !!initialIsLoggedIn;

  return (
    <header className="sticky top-0 z-40 w-full px-4 pt-3 pb-2 sm:px-6 sm:pt-4">
      <nav
        aria-label="Primary navigation"
        className="mx-auto flex h-12 max-w-4xl items-center justify-between gap-2 rounded-full border border-border-button-default bg-background-primary-default/85 ps-3 pe-2 shadow-sm backdrop-blur-xl sm:h-13 sm:ps-4 sm:pe-2.5"
      >
        <Link
          href="/"
          aria-label="Flux home"
          className="inline-flex shrink-0 items-center gap-2 rounded-full px-1 py-1 text-text-primary transition-opacity hover:opacity-80 focus-visible:ring-2 focus-visible:ring-border-focus-ring focus-visible:outline-none"
        >
          <FluxLogo className="size-6 shrink-0" />
          <span className="font-display text-headline-semibold tracking-tight text-text-primary">
            Flux
          </span>
        </Link>

        <div className="hidden items-center gap-1 md:flex">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="rounded-full px-3 py-1.5 text-body-2-medium whitespace-nowrap text-text-secondary transition-colors hover:bg-background-secondary-default hover:text-text-primary focus-visible:ring-2 focus-visible:ring-border-focus-ring focus-visible:outline-none"
            >
              {link.label}
            </a>
          ))}
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <ThemeToggle collapsed className="size-8 rounded-full" />

          <div aria-hidden className="h-4 w-px shrink-0 bg-separator-border" />

          {authenticated ? (
            <div className="flex items-center gap-1.5">
              <Link href="/dashboard" className={navPrimaryCtaClass}>
                Open App
              </Link>
              <FluxUserMenu variant="compact" className="size-8" />
            </div>
          ) : (
            <div className="flex items-center gap-1">
              <Link
                href="/login"
                className="inline-flex h-8 shrink-0 items-center justify-center rounded-full px-2.5 text-caption-1-medium whitespace-nowrap text-text-secondary transition-colors hover:bg-background-secondary-default hover:text-text-primary focus-visible:ring-2 focus-visible:ring-border-focus-ring focus-visible:outline-none sm:px-3 sm:text-body-2-medium"
              >
                Log in
              </Link>
              <Link href="/dashboard" className={navPrimaryCtaClass}>
                Try Flux
              </Link>
            </div>
          )}
        </div>
      </nav>
    </header>
  );
}
