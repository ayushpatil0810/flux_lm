"use client";

import * as React from "react";

import { usePanelResize } from "@/hooks/use-panel-resize";
import { Drawer, DrawerBody, DrawerHeader } from "@/components/base/drawer/drawer";
import { FluxArtifactsPanel } from "@/components/flux/artifacts/flux-artifacts-panel";
import { FluxArtifactsRail } from "@/components/flux/artifacts/flux-artifacts-rail";
import { FluxChatView } from "@/components/flux/chat/flux-chat-view";
import { MemoriesDrawer } from "@/components/flux/memories/memories-drawer";
import { FluxSourcesPanel } from "@/components/flux/sources/flux-sources-panel";
import { FluxSourcesRail } from "@/components/flux/sources/flux-sources-rail";
import { ImportSourceModal } from "@/components/flux/sources/import-source-modal";
import { useWorkspaceContext } from "@/components/flux/workspace/workspace-context";
import {
  useWorkspacePanel,
  useWorkspacePreview,
} from "@/components/flux/workspace/workspace-panel-context";
import { WorkspaceTopbar } from "@/components/flux/workspace/workspace-topbar";
import { EditWorkspaceModal } from "@/components/flux/workspaces/edit-workspace-modal";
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

  const leftResize = usePanelResize({
    id: "sidebar-left",
    initialWidth: 260,
    minWidth: 232,
    maxWidth: 480,
    side: "left",
  });

  const rightResize = usePanelResize({
    id: "sidebar-right",
    initialWidth: 272,
    minWidth: 240,
    maxWidth: 520,
    side: "right",
  });

  return (
    <div className="flux-workspace flex h-dvh w-full flex-col overflow-hidden bg-background-full">
      <WorkspaceTopbar
        workspaceId={workspaceId}
        onOpenSettings={() => setSettingsOpen(true)}
        onOpenMemories={() => setMemoriesOpen(true)}
      />

      <div className="relative flex min-h-0 flex-1 overflow-hidden px-2 pt-1 pb-2 sm:px-3 sm:pb-3">
        {/* Left — Sources Floating Tray */}
        {leftOpen ? (
          <aside
            aria-label="Workspace sources"
            className="hidden h-full min-w-58 flex-col overflow-hidden rounded-3xl border border-border-button-white bg-background-secondary-default shadow-sidebar lg:flex"
            style={{ width: leftResize.width }}
          >
            <FluxSourcesPanel
              workspaceId={workspaceId}
              onCollapse={() => setLeftOpen(false)}
            />
          </aside>
        ) : (
          <aside
            aria-label="Sources rail"
            className="hidden h-full shrink-0 pe-3 lg:flex"
          >
            <div className="flex h-full flex-col overflow-hidden rounded-3xl border border-border-button-white bg-background-secondary-default shadow-sidebar">
              <FluxSourcesRail
                workspaceId={workspaceId}
                onExpand={() => setLeftOpen(true)}
              />
            </div>
          </aside>
        )}

        {/* Left Resize Track */}
        {leftOpen ? (
          <div
            role="separator"
            aria-orientation="vertical"
            aria-label="Resize sources panel"
            aria-valuenow={leftResize.width}
            onMouseDown={leftResize.onMouseDown}
            className="group relative z-20 hidden h-full w-3 shrink-0 cursor-col-resize items-center justify-center select-none touch-none lg:flex"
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

        {/* Centre — Primary Chat Stage */}
        <main className="relative flex h-full min-h-0 min-w-0 flex-1 flex-col overflow-hidden rounded-3xl bg-background-secondary-default lg:min-w-96">
          <FluxChatView
            key={workspaceId}
            workspaceId={workspaceId}
            onOpenSettings={() => setSettingsOpen(true)}
            onOpenMemories={() => setMemoriesOpen(true)}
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
            className="group relative z-20 hidden h-full w-3 shrink-0 cursor-col-resize items-center justify-center select-none touch-none lg:flex"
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

        {/* Right — Artifacts Rail */}
        {rightOpen ? (
          <aside
            aria-label="Workspace artifacts"
            className="hidden h-full min-w-60 flex-col overflow-hidden rounded-3xl bg-background-secondary-default lg:flex"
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
            className="hidden h-full shrink-0 ps-3 lg:flex"
          >
            <div className="flex h-full flex-col overflow-hidden rounded-3xl bg-background-secondary-default">
              <FluxArtifactsRail
                workspaceId={workspaceId}
                onExpand={() => setRightOpen(true)}
                onPreviewArtifact={(id) => {
                  setPreviewArtifactId(id);
                }}
              />
            </div>
          </aside>
        )}
      </div>

      {/* Mobile Slide-over Drawers */}
      <Drawer
        placement="start"
        size="sm"
        isOpen={mobileTab === "sources"}
        onOpenChange={(open) => {
          if (!open) setMobileTab("chat");
        }}
      >
        <DrawerHeader title="Sources" description={workspace?.title} />
        <DrawerBody className="flux-workspace flex min-h-0 flex-1 flex-col overflow-hidden p-0">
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
        <DrawerHeader title="Artifacts" description={workspace?.title} />
        <DrawerBody className="flux-workspace flex min-h-0 flex-1 flex-col overflow-hidden p-0">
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
