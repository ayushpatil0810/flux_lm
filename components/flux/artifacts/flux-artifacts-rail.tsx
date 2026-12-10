"use client";

import * as React from "react";
import { RiAddLine, RiSideBarLine, RiSparklingLine } from "@remixicon/react";

import type { ArtifactType } from "@/lib/api";
import { useArtifacts } from "@/hooks/use-artifacts";
import { Counter } from "@/components/base/badges/counter";
import { Button } from "@/components/base/buttons/button";
import { Tooltip, TooltipTrigger } from "@/components/base/tooltip/tooltip";
import { ArtifactConfigModal } from "@/components/flux/artifacts/artifact-config-modal";
import {
  ARTIFACT_TYPE_COLOR_CLASSES,
  ARTIFACT_TYPE_ICONS,
  ARTIFACT_TYPE_LABELS,
  ARTIFACT_TYPE_ORDER,
} from "@/components/flux/artifacts/artifact-meta";
import { cx } from "@/utils/cx";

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
      <div className="flex h-full w-[56px] shrink-0 flex-col items-center gap-2 py-3 select-none sm:w-[60px]">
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

        <div className="my-1 h-px w-6 bg-separator-border" />

        <div className="flex min-h-0 flex-1 flex-col items-center gap-1.5 overflow-y-auto py-0.5">
          {ARTIFACT_TYPE_ORDER.map((type) => {
            const Icon = ARTIFACT_TYPE_ICONS[type];
            return (
              <TooltipTrigger key={type} delay={300}>
                <Button
                  variant="ghost"
                  size="small"
                  iconOnly
                  aria-label={`Create ${ARTIFACT_TYPE_LABELS[type]}`}
                  onClick={() => setActiveType(type)}
                  className="relative"
                >
                  <Icon
                    className={cx("size-4.5", ARTIFACT_TYPE_COLOR_CLASSES[type])}
                    aria-hidden
                  />
                  <span className="absolute end-0.5 bottom-0.5 flex size-3.5 items-center justify-center rounded-full bg-button-primary text-white shadow-2xs ring-1 ring-background-secondary-default">
                    <RiAddLine className="size-2.5" aria-hidden />
                  </span>
                </Button>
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
                Browse {artifactCount}{" "}
                {artifactCount === 1 ? "artifact" : "artifacts"} (⌘J)
              </Tooltip>
            </TooltipTrigger>
            <Counter color="neutral">{artifactCount}</Counter>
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
