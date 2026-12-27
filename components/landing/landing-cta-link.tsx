"use client";

import Link from "next/link";
import { ArrowRight01Icon } from "@/components/foundations/icons";
import { authClient } from "@/lib/auth-client";
import { cx } from "@/utils/cx";

interface LandingPrimaryCtaProps {
  variant?: "primary" | "inverted";
  className?: string;
}

export function LandingPrimaryCta({
  variant = "primary",
  className,
}: LandingPrimaryCtaProps) {
  const { data: session } = authClient.useSession();
  const isLoggedIn = Boolean(session?.user);

  const isInverted = variant === "inverted";

  return (
    <Link
      href="/dashboard"
      className={cx(
        "group inline-flex h-11 items-center justify-center gap-2 rounded-full px-6 text-body-medium whitespace-nowrap select-none outline-none focus-visible:ring-3 focus-visible:ring-offset-2",
        isInverted
          ? "relative isolate overflow-hidden bg-closing-cta-background text-closing-cta-text shadow-[var(--shadow-closing-cta)] ring-1 ring-closing-cta-ring transition-[transform,box-shadow,background-color] duration-150 ease-out hover:bg-closing-cta-hover hover:shadow-[var(--shadow-closing-cta-hover)] active:scale-[0.985] motion-reduce:transition-none motion-reduce:active:scale-100 focus-visible:ring-accent-600/40 focus-visible:ring-offset-closing-band-background"
          : "flux-glossy-btn ring-1 ring-button-primary-ring focus-visible:ring-accent-600/40 focus-visible:ring-offset-background-full",
        className,
      )}
    >
      {isInverted ? (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 rounded-[inherit] bg-[image:var(--gradient-closing-cta-sheen)]"
        />
      ) : null}
      <span>{isLoggedIn ? "Open workspace" : "Start a workspace"}</span>
      <ArrowRight01Icon
        className="size-4 shrink-0 transition-transform duration-150 ease-out group-hover:translate-x-0.5 motion-reduce:transition-none rtl:rotate-180 rtl:group-hover:-translate-x-0.5"
        aria-hidden
      />
    </Link>
  );
}
