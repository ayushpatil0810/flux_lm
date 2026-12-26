"use client";

import Link from "next/link";
import { ArrowRight01Icon } from "@/components/foundations/icons";
import { authClient } from "@/lib/auth-client";
import { cx } from "@/utils/cx";

interface LandingPrimaryCtaProps {
  initialIsLoggedIn?: boolean;
  variant?: "primary" | "inverted";
  className?: string;
}

export function LandingPrimaryCta({
  initialIsLoggedIn,
  variant = "primary",
  className,
}: LandingPrimaryCtaProps) {
  const { data: session } = authClient.useSession();
  const isLoggedIn = session?.user
    ? true
    : session === null
      ? false
      : !!initialIsLoggedIn;

  const isInverted = variant === "inverted";

  return (
    <Link
      href="/dashboard"
      className={cx(
        "group relative isolate inline-flex h-11 items-center justify-center gap-2 overflow-hidden rounded-full px-6 text-body-medium whitespace-nowrap select-none outline-none transition-[scale,box-shadow,background-color] duration-150 ease-out active:scale-[0.985] motion-reduce:transition-none motion-reduce:active:scale-100 focus-visible:ring-3 focus-visible:ring-offset-2",
        isInverted
          ? "bg-closing-cta-background text-closing-cta-text shadow-[var(--shadow-closing-cta)] ring-1 ring-closing-cta-ring hover:bg-closing-cta-hover hover:shadow-[var(--shadow-closing-cta-hover)] focus-visible:ring-accent-600/40 focus-visible:ring-offset-closing-band-background"
          : "bg-accent-600 text-text-white shadow-[var(--shadow-button-primary)] ring-1 ring-button-primary-ring hover:shadow-[var(--shadow-button-primary-hover)] active:shadow-[var(--shadow-button-primary-active)] focus-visible:ring-accent-600/40 focus-visible:ring-offset-background-full [text-shadow:0_1px_1px_color-mix(in_srgb,var(--color-accent-950)_35%,transparent)]",
        className,
      )}
    >
      <span
        aria-hidden="true"
        className={cx(
          "pointer-events-none absolute inset-0 -z-10 rounded-[inherit]",
          isInverted
            ? "bg-[image:var(--gradient-closing-cta-sheen)]"
            : "bg-[linear-gradient(180deg,rgb(255_255_255/0.12),transparent_45%,color-mix(in_srgb,var(--color-accent-950)_18%,transparent))]",
        )}
      />
      <span>{isLoggedIn ? "Open workspace" : "Start a workspace"}</span>
      <ArrowRight01Icon
        className="size-4 shrink-0 transition-transform duration-150 ease-out group-hover:translate-x-0.5 motion-reduce:transition-none rtl:rotate-180 rtl:group-hover:-translate-x-0.5"
        aria-hidden
      />
    </Link>
  );
}
