"use client";

import * as React from "react";
import { Add01Icon, BookOpen01Icon, PanelLeftIcon } from "@/components/foundations/icons";

import { useSources } from "@/hooks/use-sources";
import { Counter } from "@/components/base/badges/counter";
import { Button } from "@/components/base/buttons/button";
import { Tooltip, TooltipTrigger } from "@/components/base/tooltip/tooltip";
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
        <Button
          variant="primary"
          size="small"
          iconOnly
          leadingIcon={Add01Icon}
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
              leadingIcon={BookOpen01Icon}
              aria-label={`Browse ${sourceCount} sources`}
              onClick={onExpand}
            />
            <Tooltip placement="right">
              {sourceCount} {sourceCount === 1 ? "source" : "sources"} (⌘B)
            </Tooltip>
          </TooltipTrigger>
          <Counter color="neutral">{sourceCount}</Counter>
        </div>
      ) : null}
    </div>
  );
}
