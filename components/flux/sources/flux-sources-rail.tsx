"use client";

import * as React from "react";
import { PanelLeftIcon } from "@/components/foundations/icons";

import { Button } from "@/components/base/buttons/button";
import { Tooltip, TooltipTrigger } from "@/components/base/tooltip/tooltip";
import { AddSourceButton } from "@/components/flux/sources/add-source-button";
import { useWorkspacePanel } from "@/components/flux/workspace/workspace-panel-context";

interface FluxSourcesRailProps {
  onExpand: () => void;
}

export function FluxSourcesRail({ onExpand }: FluxSourcesRailProps) {
  const { setImportDialogOpen } = useWorkspacePanel();

  return (
    <div className="flex h-full w-[60px] shrink-0 flex-col items-center gap-2 py-3 select-none">
      <TooltipTrigger delay={300}>
        <Button
          variant="ghost"
          size="small"
          iconOnly
          leadingIcon={PanelLeftIcon}
          aria-label="Expand sources panel"
          onClick={onExpand}
        />
        <Tooltip placement="right">Expand sources (⌘B)</Tooltip>
      </TooltipTrigger>

      <TooltipTrigger delay={300}>
        <AddSourceButton iconOnly onClick={() => setImportDialogOpen(true)} />
        <Tooltip placement="right">Add source</Tooltip>
      </TooltipTrigger>
    </div>
  );
}
