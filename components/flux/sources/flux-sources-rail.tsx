"use client";

import * as React from "react";
import Link from "next/link";
import {
  RiAddLine,
  RiBookOpenLine,
  RiSettings3Line,
  RiSideBarLine,
} from "@remixicon/react";

import { useSources } from "@/hooks/use-sources";
import { Button } from "@/components/base/buttons/button";
import { Tooltip, TooltipTrigger } from "@/components/base/tooltip/tooltip";
import { ThemeToggle } from "@/components/application/theme/theme-toggle";
import { FluxLogo } from "@/components/foundations/logo/flux-logo";
import { FluxUserMenu } from "@/components/flux/shell/flux-user-menu";
import { useWorkspacePanel } from "@/components/flux/workspace/workspace-panel-context";

export interface FluxSourcesRailProps {
  workspaceId: string;
  onExpand: () => void;
  onOpenSettings: () => void;
  onOpenMemories: () => void;
}

export function FluxSourcesRail({
  workspaceId,
  onExpand,
  onOpenSettings,
  onOpenMemories,
}: FluxSourcesRailProps) {
  const { data: sources } = useSources(workspaceId);
  const { setImportDialogOpen } = useWorkspacePanel();
  const sourceCount = sources?.length ?? 0;

  return (
    <div className="flex h-full w-[60px] shrink-0 flex-col items-center gap-2 py-3 select-none">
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

      <FluxUserMenu
        variant="sidebar"
        collapsed
        onMemoriesOpen={onOpenMemories}
      />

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
            {sourceCount} {sourceCount === 1 ? "source" : "sources"} (⌘B)
          </Tooltip>
        </TooltipTrigger>
      ) : null}

      <div className="mt-auto flex flex-col items-center gap-1.5 pt-2">
        <ThemeToggle />
        <TooltipTrigger delay={300}>
          <Button
            variant="ghost"
            size="small"
            iconOnly
            leadingIcon={RiSettings3Line}
            aria-label="Workspace settings"
            onClick={onOpenSettings}
          />
          <Tooltip placement="right">Workspace settings</Tooltip>
        </TooltipTrigger>
        <Link
          href="/dashboard"
          aria-label="Back to workspaces"
          className="mt-0.5 flex size-9 items-center justify-center rounded-xl transition-colors hover:bg-background-secondary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring"
        >
          <FluxLogo className="size-5" />
        </Link>
      </div>
    </div>
  );
}
