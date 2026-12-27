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
        "flux-glossy-btn inline-flex cursor-pointer items-center rounded-full font-medium outline-none select-none ring-1 ring-button-primary-ring focus-visible:ring-3 focus-visible:ring-accent-600/40 focus-visible:ring-offset-2 focus-visible:ring-offset-background-secondary-default disabled:cursor-default",
        iconOnly
          ? "size-8 shrink-0 justify-center p-0"
          : "h-10 w-full justify-between gap-1.5 pe-2.5 ps-3.5 text-body-medium lg:h-8 lg:pe-2 lg:ps-3 lg:text-caption-1-medium 2xl:h-9 2xl:text-body-medium",
        className,
      )}
    >
      {iconOnly ? (
        <Add01Icon
          className="size-4 shrink-0"
          aria-hidden
        />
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
