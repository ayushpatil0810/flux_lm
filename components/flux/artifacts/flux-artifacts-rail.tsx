"use client";

import * as React from "react";
import { RiAddLine, RiSideBarLine, RiSparklingLine } from "@remixicon/react";

import type { ArtifactType } from "@/lib/api";
import { useArtifacts } from "@/hooks/use-artifacts";
import { Button } from "@/components/base/buttons/button";
import { Tooltip, TooltipTrigger } from "@/components/base/tooltip/tooltip";
import { ArtifactConfigModal } from "@/components/flux/artifacts/artifact-config-modal";
import {
  ARTIFACT_TYPE_ICONS,
  ARTIFACT_TYPE_LABELS,
  ARTIFACT_TYPE_ORDER,
} from "@/components/flux/artifacts/artifact-meta";

export interface FluxArtifactsRailProps {
  workspaceId: string;
  onExpand: () => void;
  onPreviewArtifact: (id: string) => void;
}

export function FluxArtifactsRail({
  workspaceId,
  onExpand,
  onPreviewArtifact,
}: FluxArtifactsRailProps) {
  const { data: artifacts } = useArtifacts(workspaceId);
  const [activeType, setActiveType] = React.useState<ArtifactType | null>(null);
  const artifactCount = artifacts?.length ?? 0;

  return (
    <>
      <div className="flex h-full w-[60px] shrink-0 flex-col items-center gap-2 py-3 select-none">
        <TooltipTrigger delay={300}>
          <Button
            variant="ghost"
            size="small"
            iconOnly
            leadingIcon={RiSideBarLine}
            aria-label="Expand artifacts panel"
            onClick={onExpand}
          />
          <Tooltip placement="left">Expand artifacts (⌘J)</Tooltip>
        </TooltipTrigger>

        <TooltipTrigger delay={300}>
          <Button
            variant="secondary"
            size="small"
            iconOnly
            leadingIcon={RiAddLine}
            aria-label="Create summary"
            onClick={() => setActiveType("SUMMARY")}
          />
          <Tooltip placement="left">Create artifact</Tooltip>
        </TooltipTrigger>

        <div className="my-1 h-px w-6 bg-separator-border" />

        <div className="flex min-h-0 flex-1 flex-col items-center gap-1 overflow-y-auto py-0.5">
          {ARTIFACT_TYPE_ORDER.map((type) => {
            const Icon = ARTIFACT_TYPE_ICONS[type];
            return (
              <TooltipTrigger key={type} delay={300}>
                <Button
                  variant="ghost"
                  size="small"
                  iconOnly
                  leadingIcon={Icon}
                  aria-label={`Create ${ARTIFACT_TYPE_LABELS[type]}`}
                  onClick={() => setActiveType(type)}
                  className="text-foreground-icon-secondary hover:text-foreground-icon-primary"
                />
                <Tooltip placement="left">
                  Create {ARTIFACT_TYPE_LABELS[type]}
                </Tooltip>
              </TooltipTrigger>
            );
          })}
        </div>

        {artifactCount > 0 ? (
          <div className="mt-auto flex flex-col items-center gap-1 pt-2">
            <TooltipTrigger delay={300}>
              <Button
                variant="ghost"
                size="small"
                iconOnly
                leadingIcon={RiSparklingLine}
                aria-label={`Browse ${artifactCount} generated artifacts`}
                onClick={onExpand}
              />
              <Tooltip placement="left">
                {artifactCount}{" "}
                {artifactCount === 1 ? "artifact" : "artifacts"} (⌘J)
              </Tooltip>
            </TooltipTrigger>
          </div>
        ) : null}
      </div>

      <ArtifactConfigModal
        workspaceId={workspaceId}
        type={activeType}
        onOpenChange={(open) => {
          if (!open) setActiveType(null);
        }}
        onCreated={(id) => onPreviewArtifact(id)}
      />
    </>
  );
}
