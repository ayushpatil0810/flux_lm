"use client";

import * as React from "react";
import Link from "next/link";
import { RiSideBarLine } from "@remixicon/react";

import { useArtifacts } from "@/hooks/use-artifacts";
import { usePanelResize } from "@/hooks/use-panel-resize";
import { useSources } from "@/hooks/use-sources";
import { Button } from "@/components/base/buttons/button";
import { Drawer, DrawerBody, DrawerHeader } from "@/components/base/drawer/drawer";
import { Tooltip, TooltipTrigger } from "@/components/base/tooltip/tooltip";
import { FluxLogo } from "@/components/foundations/logo/flux-logo";
import { FluxArtifactsPanel } from "@/components/flux/artifacts/flux-artifacts-panel";
import { FluxArtifactsRail } from "@/components/flux/artifacts/flux-artifacts-rail";
import { FluxChatView } from "@/components/flux/chat/flux-chat-view";
import { MemoriesDrawer } from "@/components/flux/memories/memories-drawer";
import { EditWorkspaceModal } from "@/components/flux/workspaces/edit-workspace-modal";
import { FluxSourcesPanel } from "@/components/flux/sources/flux-sources-panel";
import { FluxSourcesRail } from "@/components/flux/sources/flux-sources-rail";
import { ImportSourceModal } from "@/components/flux/sources/import-source-modal";

import { useWorkspaceContext } from "@/components/flux/workspace/workspace-context";
import {
  useWorkspacePanel,
  useWorkspacePreview,
} from "@/components/flux/workspace/workspace-panel-context";

import { cx } from "@/utils/cx";

export interface WorkspaceViewProps {
  workspaceId: string;
}

export function WorkspaceView({ workspaceId }: WorkspaceViewProps) {
  const {
    leftOpen,
    setLeftOpen,
    rightOpen,
    setRightOpen,
    mobileTab,
    setMobileTab,
    importDialogOpen,
    setImportDialogOpen,
  } = useWorkspacePanel();

  const { setPreviewArtifactId } = useWorkspacePreview();

  const [settingsOpen, setSettingsOpen] = React.useState(false);
  const [memoriesOpen, setMemoriesOpen] = React.useState(false);

  const { data: workspace } = useWorkspaceContext();
  const { data: sources } = useSources(workspaceId);
  const { data: artifacts } = useArtifacts(workspaceId);

  const leftResize = usePanelResize({
    id: "sidebar-left",
    initialWidth: 272,
    minWidth: 240,
    maxWidth: 520,
    side: "left",
  });

  const rightResize = usePanelResize({
    id: "sidebar-right",
    initialWidth: 312,
    minWidth: 272,
    maxWidth: 560,
    side: "right",
  });

  return (
    <div className="relative flex h-dvh w-full overflow-hidden bg-background-full p-2 sm:p-3">
      {/* Left — Sources Floating Tray (Desktop) */}
      {leftOpen ? (
        <aside
          aria-label="Workspace sources"
          className="hidden h-full shrink-0 flex-col overflow-hidden rounded-3xl bg-background-secondary-default md:flex"
          style={{ width: leftResize.width }}
        >
          <div className="flex shrink-0 items-center justify-between gap-2 px-3 pt-3 pb-1">
            <Link
              href="/dashboard"
              aria-label="Back to workspaces"
              className="inline-flex items-center gap-2 rounded-lg px-1.5 py-1 text-body-medium text-text-primary transition-colors hover:bg-background-secondary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring"
            >
              <FluxLogo className="size-5 shrink-0" />
              <span>Flux</span>
            </Link>

            <TooltipTrigger delay={300}>
              <Button
                variant="ghost"
                size="small"
                iconOnly
                leadingIcon={RiSideBarLine}
                aria-label="Collapse sources panel"
                onClick={() => setLeftOpen(false)}
              />
              <Tooltip placement="right">Collapse sources (⌘B)</Tooltip>
            </TooltipTrigger>
          </div>

          <div className="min-h-0 flex-1 overflow-hidden">
            <FluxSourcesPanel workspaceId={workspaceId} />
          </div>
        </aside>
      ) : (
        <aside
          aria-label="Sources rail"
          className="hidden h-full shrink-0 pe-3 md:flex"
        >
          <div className="flex h-full flex-col overflow-hidden rounded-3xl bg-background-secondary-default">
            <FluxSourcesRail
              workspaceId={workspaceId}
              onExpand={() => setLeftOpen(true)}
            />
          </div>
        </aside>
      )}

      {/* Left Resize Track (acts as the 12px gap between floating panels) */}
      {leftOpen ? (
        <div
          role="separator"
          aria-orientation="vertical"
          aria-label="Resize sources panel"
          aria-valuenow={leftResize.width}
          onMouseDown={leftResize.onMouseDown}
          className="group relative z-20 hidden h-full w-3 shrink-0 cursor-col-resize items-center justify-center select-none touch-none md:flex"
          title="Drag to resize sources panel"
        >
          <div className="absolute inset-y-0 -inset-x-1 z-10" />
          <div
            className={cx(
              "h-8 w-1 rounded-full transition-all duration-150",
              leftResize.isDragging
                ? "bg-accent-500 opacity-100"
                : "bg-border-button-hover opacity-0 group-hover:opacity-100",
            )}
          />
        </div>
      ) : null}

      {/* Centre — Primary Chat Stage Floating Card */}
      <main className="relative flex h-full min-h-0 min-w-0 flex-1 flex-col overflow-hidden rounded-3xl bg-background-secondary-default">
        <FluxChatView
          workspaceId={workspaceId}
          onOpenSettings={() => setSettingsOpen(true)}
          onOpenMemories={() => setMemoriesOpen(true)}
          sourcesCount={sources?.length ?? 0}
          artifactsCount={artifacts?.length ?? 0}
        />
      </main>

      {/* Right Resize Track */}
      {rightOpen ? (
        <div
          role="separator"
          aria-orientation="vertical"
          aria-label="Resize artifacts panel"
          aria-valuenow={rightResize.width}
          onMouseDown={rightResize.onMouseDown}
          className="group relative z-20 hidden h-full w-3 shrink-0 cursor-col-resize items-center justify-center select-none touch-none md:flex"
          title="Drag to resize artifacts panel"
        >
          <div className="absolute inset-y-0 -inset-x-1 z-10" />
          <div
            className={cx(
              "h-8 w-1 rounded-full transition-all duration-150",
              rightResize.isDragging
                ? "bg-accent-500 opacity-100"
                : "bg-border-button-hover opacity-0 group-hover:opacity-100",
            )}
          />
        </div>
      ) : null}

      {/* Right — Artifacts Floating Tray (Desktop) */}
      {rightOpen ? (
        <aside
          aria-label="Workspace artifacts"
          className="hidden h-full shrink-0 flex-col overflow-hidden rounded-3xl bg-background-secondary-default md:flex"
          style={{ width: rightResize.width }}
        >
          <FluxArtifactsPanel
            workspaceId={workspaceId}
            onClose={() => setRightOpen(false)}
          />
        </aside>
      ) : (
        <aside
          aria-label="Artifacts rail"
          className="hidden h-full shrink-0 ps-3 md:flex"
        >
          <div className="flex h-full flex-col overflow-hidden rounded-3xl bg-background-secondary-default">
            <FluxArtifactsRail
              workspaceId={workspaceId}
              onExpand={() => setRightOpen(true)}
              onPreviewArtifact={(id) => {
                setRightOpen(true);
                setPreviewArtifactId(id);
              }}
            />
          </div>
        </aside>
      )}

      {/* Mobile Slide-over Drawers (chat-starter mobile pattern) */}
      <Drawer
        placement="start"
        size="sm"
        isOpen={mobileTab === "sources"}
        onOpenChange={(open) => {
          if (!open) setMobileTab("chat");
        }}
      >
        <DrawerHeader
          title="Sources"
          description={workspace?.title}
        />
        <DrawerBody className="flex min-h-0 flex-1 flex-col overflow-hidden p-0">
          <FluxSourcesPanel workspaceId={workspaceId} />
        </DrawerBody>
      </Drawer>

      <Drawer
        placement="end"
        size="sm"
        isOpen={mobileTab === "studio"}
        onOpenChange={(open) => {
          if (!open) setMobileTab("chat");
        }}
      >
        <DrawerHeader
          title="Artifacts"
          description={workspace?.title}
        />
        <DrawerBody className="flex min-h-0 flex-1 flex-col overflow-hidden p-0">
          <FluxArtifactsPanel workspaceId={workspaceId} />
        </DrawerBody>
      </Drawer>

      {/* Global Dialogs & Drawers */}
      <ImportSourceModal
        workspaceId={workspaceId}
        isOpen={importDialogOpen}
        onOpenChange={setImportDialogOpen}
      />
      <EditWorkspaceModal
        workspace={workspace ?? null}
        isOpen={settingsOpen}
        onOpenChange={setSettingsOpen}
      />
      <MemoriesDrawer isOpen={memoriesOpen} onOpenChange={setMemoriesOpen} />
    </div>
  );
}
