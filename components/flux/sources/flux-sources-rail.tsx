"use client";

import * as React from "react";
import Link from "next/link";
import { RiAddLine, RiBookOpenLine, RiSideBarLine } from "@remixicon/react";

import { useSources } from "@/hooks/use-sources";
import { Counter } from "@/components/base/badges/counter";
import { Button } from "@/components/base/buttons/button";
import { Tooltip, TooltipTrigger } from "@/components/base/tooltip/tooltip";
import { FluxLogo } from "@/components/foundations/logo/flux-logo";
import { useWorkspacePanel } from "@/components/flux/workspace/workspace-panel-context";

export interface FluxSourcesRailProps {
  workspaceId: string;
  onExpand: () => void;
}

export function FluxSourcesRail({
  workspaceId,
  onExpand,
}: FluxSourcesRailProps) {
  const { data: sources } = useSources(workspaceId);
  const { setImportDialogOpen } = useWorkspacePanel();
  const sourceCount = sources?.length ?? 0;

  return (
    <div className="flex h-full w-[56px] shrink-0 flex-col items-center gap-2 py-3 select-none sm:w-[60px]">
      <Link
        href="/dashboard"
        aria-label="Back to workspaces"
        className="flex size-9 items-center justify-center rounded-xl transition-colors hover:bg-background-secondary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring"
      >
        <FluxLogo className="size-5" />
      </Link>

      <TooltipTrigger delay={300}>
        <Button
          variant="ghost"
          size="small"
          iconOnly
          leadingIcon={RiSideBarLine}
          aria-label="Expand sources panel"
          onClick={onExpand}
        />
        <Tooltip placement="right">Expand sources (⌘B)</Tooltip>
      </TooltipTrigger>

      <div className="my-1 h-px w-6 bg-separator-border" />

      <TooltipTrigger delay={300}>
        <Button
          variant="secondary"
          size="small"
          iconOnly
          leadingIcon={RiAddLine}
          aria-label="Add source"
          onClick={() => setImportDialogOpen(true)}
        />
        <Tooltip placement="right">Add source</Tooltip>
      </TooltipTrigger>

      {sourceCount > 0 ? (
        <div className="mt-auto flex flex-col items-center gap-1 pt-2">
          <TooltipTrigger delay={300}>
            <Button
              variant="ghost"
              size="small"
              iconOnly
              leadingIcon={RiBookOpenLine}
              aria-label={`Browse ${sourceCount} sources`}
              onClick={onExpand}
            />
            <Tooltip placement="right">
              Browse {sourceCount} {sourceCount === 1 ? "source" : "sources"} (⌘B)
            </Tooltip>
          </TooltipTrigger>
          <Counter color="neutral">{sourceCount}</Counter>
        </div>
      ) : null}
    </div>
  );
}
