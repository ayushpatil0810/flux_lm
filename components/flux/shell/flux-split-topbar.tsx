"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft02Icon } from "@/components/foundations/icons";

import { Button } from "@/components/base/buttons/button";
import { Tooltip, TooltipTrigger } from "@/components/base/tooltip/tooltip";
import { ThemeToggle } from "@/components/application/theme/theme-toggle";
import { FluxLogo } from "@/components/foundations/logo/flux-logo";
import { FluxUserMenu } from "@/components/flux/shell/flux-user-menu";
import { cx } from "@/utils/cx";

export interface FluxSplitTopbarProps {
  homeHref?: string;
  homeAriaLabel?: string;
  backHref?: string;
  backTooltip?: React.ReactNode;
  backAriaLabel?: string;
  centerSlot?: React.ReactNode;
  rightActions?: React.ReactNode;
  showThemeToggle?: boolean;
  showUserMenu?: boolean;
  onMemoriesOpen?: () => void;
  className?: string;
}

export function FluxSplitTopbar({
  homeHref = "/dashboard",
  homeAriaLabel = "Flux",
  backHref,
  backTooltip,
  backAriaLabel = "Back",
  centerSlot,
  rightActions,
  showThemeToggle = true,
  showUserMenu = true,
  onMemoriesOpen,
  className,
}: FluxSplitTopbarProps) {
  const router = useRouter();

  return (
    <header
      className={cx(
        "pointer-events-none sticky top-0 z-40 flex w-full shrink-0 items-center justify-between gap-2 pt-3 pb-2 sm:gap-4 sm:pt-4",
        className,
      )}
    >
      {/* Left Pill: Flush to start edge */}
      <div className="pointer-events-auto shrink-0">
        {backHref ? (
          <div className="flex h-11 items-center gap-1.5 rounded-e-full border border-s-0 border-border-button-default bg-background-primary-default/85 py-1.5 ps-2 pe-2 shadow-xs backdrop-blur-md sm:h-12 sm:gap-2 sm:ps-3 sm:pe-5">
            {backTooltip ? (
              <TooltipTrigger delay={300}>
                <Button
                  variant="ghost"
                  size="small"
                  iconOnly
                  leadingIcon={ArrowLeft02Icon}
                  aria-label={backAriaLabel}
                  onClick={() => router.push(backHref)}
                  className="rounded-full"
                />
                <Tooltip placement="bottom">{backTooltip}</Tooltip>
              </TooltipTrigger>
            ) : (
              <Button
                variant="ghost"
                size="small"
                iconOnly
                leadingIcon={ArrowLeft02Icon}
                aria-label={backAriaLabel}
                onClick={() => router.push(backHref)}
                className="rounded-full"
              />
            )}

            <Link
              href={homeHref}
              aria-label={homeAriaLabel}
              className="hidden items-center gap-2 ps-0.5 sm:flex text-text-primary transition-opacity hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring rounded-lg"
            >
              <FluxLogo className="size-6 shrink-0" />
              <span className="font-mono text-body-medium tracking-tight text-text-primary">
                Flux
              </span>
            </Link>
          </div>
        ) : (
          <Link
            href={homeHref}
            aria-label={homeAriaLabel}
            className="flex h-11 items-center gap-2.5 rounded-e-full border border-s-0 border-border-button-default bg-background-primary-default/85 py-1.5 ps-4 pe-4 shadow-xs backdrop-blur-md transition-colors hover:border-border-button-hover hover:bg-background-primary-default sm:h-12 sm:ps-5 sm:pe-5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring"
          >
            <FluxLogo className="size-6 shrink-0" />
            <span className="font-mono text-body-medium tracking-tight text-text-primary">
              Flux
            </span>
          </Link>
        )}
      </div>

      {/* Center Pill: Floating center slot */}
      <div className="pointer-events-auto flex min-w-0 flex-1 items-center justify-center px-1 sm:px-2">
        {centerSlot}
      </div>

      {/* Right Pill: Flush to end edge */}
      <div className="pointer-events-auto shrink-0">
        <div className="flex h-11 items-center gap-1.5 rounded-s-full border border-e-0 border-border-button-default bg-background-primary-default/85 py-1.5 ps-2 pe-2 shadow-xs backdrop-blur-md sm:h-12 sm:gap-2 sm:ps-4 sm:pe-5">
          {rightActions}

          {rightActions && (showThemeToggle || showUserMenu) ? (
            <div
              aria-hidden
              className="h-3.5 w-px shrink-0 bg-separator-border"
            />
          ) : null}

          {showThemeToggle ? (
            <ThemeToggle collapsed className="rounded-full" />
          ) : null}

          {showThemeToggle && showUserMenu ? (
            <div
              aria-hidden
              className="h-3.5 w-px shrink-0 bg-separator-border"
            />
          ) : null}

          {showUserMenu ? (
            <FluxUserMenu variant="compact" onMemoriesOpen={onMemoriesOpen} />
          ) : null}
        </div>
      </div>
    </header>
  );
}
