"use client";

import * as React from "react";

import { usePanelMotion } from "@/hooks/use-panel-motion";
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
        <WorkspacePanel side="sources" open={leftOpen} resize={leftResize}>
          {leftOpen ? (
            <FluxSourcesPanel
              workspaceId={workspaceId}
              onCollapse={() => setLeftOpen(false)}
            />
          ) : (
            <FluxSourcesRail
              workspaceId={workspaceId}
              onExpand={() => setLeftOpen(true)}
            />
          )}
        </WorkspacePanel>

        {/* Centre — Primary Chat Stage */}
        <main className="relative flex h-full min-h-0 min-w-0 flex-1 flex-col overflow-hidden rounded-3xl bg-background-secondary-default lg:min-w-96">
          <FluxChatView
            key={workspaceId}
            workspaceId={workspaceId}
            onOpenSettings={() => setSettingsOpen(true)}
            onOpenMemories={() => setMemoriesOpen(true)}
          />
        </main>

        <WorkspacePanel side="artifacts" open={rightOpen} resize={rightResize}>
          {rightOpen ? (
            <FluxArtifactsPanel
              workspaceId={workspaceId}
              onClose={() => setRightOpen(false)}
            />
          ) : (
            <FluxArtifactsRail
              workspaceId={workspaceId}
              onExpand={() => setRightOpen(true)}
              onPreviewArtifact={setPreviewArtifactId}
            />
          )}
        </WorkspacePanel>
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

function WorkspacePanel({
  side,
  open,
  resize,
  children,
}: {
  side: "sources" | "artifacts";
  open: boolean;
  resize: ReturnType<typeof usePanelResize>;
  children: React.ReactNode;
}) {
  const sources = side === "sources";
  const content = usePanelMotion(open, sources ? -8 : 8);
  const label = sources ? "Sources rail" : "Artifacts rail";
  const handle = (
    <div className="hidden h-full w-3 shrink-0 lg:block">
      {open && (
        <div
          role="separator"
          aria-orientation="vertical"
          aria-label={"Resize " + side + " panel"}
          aria-valuenow={resize.width}
          onMouseDown={resize.onMouseDown}
          className="group relative z-20 flex h-full cursor-col-resize touch-none items-center justify-center select-none"
          title={"Drag to resize " + side + " panel"}
        >
          <div className="absolute inset-y-0 -inset-x-1" />
          <div
            className={cx(
              "h-8 w-1 rounded-full motion-safe:transition-opacity",
              resize.isDragging
                ? "bg-accent-500"
                : "bg-border-button-hover opacity-0 group-hover:opacity-100",
            )}
          />
        </div>
      )}
    </div>
  );

  return (
    <>
      {!sources && handle}
      <aside
        aria-label={open ? "Workspace " + side : label}
        data-open={open}
        data-panel={side}
        className={cx(
          "flux-panel hidden h-full overflow-hidden rounded-3xl bg-background-secondary-default lg:flex",
          sources
            ? "border border-border-button-white"
            : "justify-end",
        )}
        style={{ "--panel-width": resize.width + "px" } as React.CSSProperties}
      >
        <div ref={content} className="flux-panel-content h-full shrink-0">
          {children}
        </div>
      </aside>
      {sources && handle}
    </>
  );
}
