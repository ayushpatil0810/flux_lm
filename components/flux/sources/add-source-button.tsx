"use client";

import { Add01Icon } from "@/components/foundations/icons";
import { cx } from "@/utils/cx";

interface AddSourceButtonProps {
  onClick: () => void;
  iconOnly?: boolean;
  className?: string;
}

export function AddSourceButton({
  onClick,
  iconOnly = false,
  className,
}: AddSourceButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={iconOnly ? "Add source" : undefined}
      className={cx(
        "group/pixel relative isolate inline-flex cursor-pointer items-center overflow-hidden rounded-full bg-accent-600 font-medium text-text-white outline-none select-none shadow-[var(--shadow-button-primary)] ring-1 ring-button-primary-ring transition-[scale,box-shadow] duration-150 ease-out hover:shadow-[var(--shadow-button-primary-hover)] active:scale-[0.985] active:shadow-[var(--shadow-button-primary-active)] motion-reduce:transition-none motion-reduce:active:scale-100 focus-visible:ring-3 focus-visible:ring-accent-600/40 focus-visible:ring-offset-2 focus-visible:ring-offset-background-secondary-default disabled:cursor-default [text-shadow:0_1px_1px_color-mix(in_srgb,var(--color-accent-950)_35%,transparent)]",
        iconOnly
          ? "size-8 shrink-0 justify-center p-0"
          : "h-10 w-full justify-between gap-1.5 pe-2.5 ps-3.5 text-body-medium lg:h-8 lg:pe-2 lg:ps-3 lg:text-caption-1-medium 2xl:h-9 2xl:text-body-medium",
        className,
      )}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 rounded-[inherit] bg-[linear-gradient(180deg,rgb(255_255_255/0.12),transparent_45%,color-mix(in_srgb,var(--color-accent-950)_18%,transparent))]"
      />
      {iconOnly ? (
        <Add01Icon className="size-4 shrink-0" aria-hidden />
      ) : (
        <>
          <span className="truncate">Add source</span>
          <Add01Icon
            className="size-4 shrink-0 lg:size-3.5 2xl:size-4"
            aria-hidden
          />
        </>
      )}
    </button>
  );
}
