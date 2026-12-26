"use client";

import * as React from "react";
import {
  BookOpen01Icon,
  Tick02Icon,
  Copy01Icon,
  AiSparklesIcon,
} from "@/components/foundations/icons";

import { Button } from "@/components/base/buttons/button";
import { Tooltip, TooltipTrigger } from "@/components/base/tooltip/tooltip";
import { useWorkspacePanel } from "@/components/flux/workspace/workspace-panel-context";
import { cx } from "@/utils/cx";

export interface WorkspaceCenterHeaderProps {
  workspaceId: string;
  scrolledUnder: boolean;
  canCopyTranscript?: boolean;
  onCopyTranscript?: () => void;
  onOpenSettings?: () => void;
  onOpenMemories?: () => void;
}

export function WorkspaceCenterHeader({
  scrolledUnder,
  canCopyTranscript = false,
  onCopyTranscript,
}: WorkspaceCenterHeaderProps) {
  const { setMobileTab } = useWorkspacePanel();

  const [copiedTranscript, setCopiedTranscript] = React.useState(false);

  function handleCopyTranscript() {
    if (!onCopyTranscript) return;
    onCopyTranscript();
    setCopiedTranscript(true);
    setTimeout(() => setCopiedTranscript(false), 1800);
  }

  return (
    <header
      className={cx(
        "absolute inset-x-0 top-0 z-10 flex h-12 items-center justify-between gap-2 border-b px-4 pt-[5px] transition-colors duration-150",
        scrolledUnder
          ? "border-separator-border bg-background-secondary-default"
          : "border-transparent bg-transparent",
      )}
    >
      <div className="flex min-w-0 items-center gap-1.5">
        <Button
          variant="ghost"
          size="xs"
          iconOnly
          leadingIcon={BookOpen01Icon}
          aria-label="Open sources"
          onClick={() => setMobileTab("sources")}
          className="lg:hidden"
        />

        <span className="px-1 text-body-2-semibold text-text-secondary">
          Chat
        </span>
      </div>

      <div className="flex shrink-0 items-center gap-1">
        {canCopyTranscript && onCopyTranscript ? (
          <TooltipTrigger delay={300}>
            <Button
              variant="ghost"
              size="xs"
              iconOnly
              leadingIcon={copiedTranscript ? Tick02Icon : Copy01Icon}
              aria-label={
                copiedTranscript ? "Transcript copied" : "Copy conversation"
              }
              onClick={handleCopyTranscript}
              className="size-7 rounded-md"
            />
            <Tooltip placement="bottom">
              {copiedTranscript ? "Copied" : "Copy conversation"}
            </Tooltip>
          </TooltipTrigger>
        ) : null}

        <Button
          variant="ghost"
          size="xs"
          iconOnly
          leadingIcon={AiSparklesIcon}
          aria-label="Open artifacts"
          onClick={() => setMobileTab("studio")}
          className="lg:hidden"
        />

      </div>
    </header>
  );
}
