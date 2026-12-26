"use client";

import type { ComponentType, ReactNode } from "react";
import { AlertCircleIcon, RefreshIcon } from "@/components/foundations/icons";
import { Button } from "@/components/base/buttons/button";
import { Spinner } from "@/components/base/spinner/spinner";
import { cx } from "@/utils/cx";

type IconComponent = ComponentType<{
  className?: string;
  "aria-hidden"?: boolean | "true" | "false";
}>;

export function LoadingState({
  label = "Loading…",
  className,
}: {
  label?: string;
  className?: string;
}) {
  return (
    <div
      role="status"
      className={cx(
        "flex flex-col items-center justify-center gap-3 px-4 py-12 text-center",
        className,
      )}
    >
      <Spinner size="md" />
      <p className="text-body-2-medium text-text-secondary">{label}</p>
    </div>
  );
}

export function ErrorState({
  title = "Something went wrong",
  message,
  onRetry,
  className,
}: {
  title?: string;
  message?: string;
  onRetry?: () => void;
  className?: string;
}) {
  return (
    <div
      role="alert"
      className={cx(
        "flex flex-col items-center justify-center gap-3 rounded-3xl border border-border-error-default bg-background-tertiary-error px-6 py-8 text-center",
        className,
      )}
    >
      <span className="flex size-10 items-center justify-center rounded-full bg-notification-error-background text-notification-error-foreground">
        <AlertCircleIcon className="size-5" aria-hidden />
      </span>
      <div className="flex flex-col gap-1">
        <p className="text-body-medium text-text-primary">{title}</p>
        {message ? (
          <p className="max-w-sm text-body-2-regular text-text-secondary">
            {message}
          </p>
        ) : null}
      </div>
      {onRetry ? (
        <Button
          variant="secondary"
          size="small"
          leadingIcon={RefreshIcon}
          onClick={onRetry}
        >
          Try again
        </Button>
      ) : null}
    </div>
  );
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  className,
}: {
  icon?: IconComponent;
  title: string;
  description?: string;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cx(
        "flex flex-col items-center justify-center gap-4 rounded-3xl border border-dashed border-border-button-default bg-background-primary-default px-6 py-12 text-center",
        className,
      )}
    >
      {Icon ? (
        <span className="flex size-11 items-center justify-center rounded-2xl bg-background-secondary-default text-foreground-icon-secondary">
          <Icon className="size-5" aria-hidden />
        </span>
      ) : null}
      <div className="flex max-w-sm flex-col gap-1">
        <h3 className="text-title-3-semibold text-text-primary">{title}</h3>
        {description ? (
          <p className="text-body-regular text-text-secondary">{description}</p>
        ) : null}
      </div>
      {action ? <div className="pt-1">{action}</div> : null}
    </div>
  );
}
