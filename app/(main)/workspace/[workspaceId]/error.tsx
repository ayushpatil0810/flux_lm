"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowLeft02Icon, AlertCircleIcon, RefreshIcon } from "@/components/foundations/icons";
import { Button } from "@/components/base/buttons/button";

export default function WorkspaceError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  React.useEffect(() => {
    console.error("Workspace rendering error:", error);
  }, [error]);

  return (
    <div className="flex min-h-dvh w-full items-center justify-center bg-background-full p-6">
      <div className="flex w-full max-w-md flex-col items-center gap-4 rounded-3xl border border-border-error-default bg-background-primary-default p-6 text-center shadow-card">
        <span className="flex size-10 items-center justify-center rounded-full bg-notification-error-background text-notification-error-foreground">
          <AlertCircleIcon className="size-5" aria-hidden />
        </span>
        <div className="flex flex-col gap-1">
          <h2 className="text-title-3-semibold text-text-primary">
            Something went wrong
          </h2>
          <p className="text-body-regular text-text-secondary">
            {error.message || "An unexpected error occurred in the workspace."}
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
          <Link href="/dashboard">
            <Button variant="secondary" leadingIcon={ArrowLeft02Icon}>
              Back to dashboard
            </Button>
          </Link>
          <Button leadingIcon={RefreshIcon} onClick={() => reset()}>
            Try again
          </Button>
        </div>
      </div>
    </div>
  );
}
