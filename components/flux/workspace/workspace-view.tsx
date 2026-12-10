"use client";

import * as React from "react";
import {
  RiBookOpenLine,
  RiChat3Line,
  RiSparklingLine,
} from "@remixicon/react";

import { useArtifacts } from "@/hooks/use-artifacts";
import { usePanelResize } from "@/hooks/use-panel-resize";
import { useSources } from "@/hooks/use-sources";
import { Counter } from "@/components/base/badges/counter";
import {
  SegmentedControl,
  SegmentedControlItem,
} from "@/components/base/segmented-control/segmented-control";
import { MemoriesDrawer } from "@/components/flux/memories/memories-drawer";
import { EditWorkspaceModal } from "@/components/flux/workspaces/edit-workspace-modal";
import { WorkspaceTopbar } from "@/components/flux/workspace/workspace-topbar";
import { SidebarArtifacts } from "@/components/artifacts/sidebar-artifacts";
import { SidebarArtifactsRail } from "@/components/artifacts/sidebar-artifacts-rail";
import { ChatView } from "@/components/chat/chat-view";
import { useWorkspaceContext } from "@/components/shell/workspace-context";
import {
  useWorkspacePanel,
  useWorkspacePreview,
} from "@/components/shell/workspace-panel-context";
import { ImportSourceDialog } from "@/components/sources/import-dialog";
import { SidebarSources } from "@/components/sources/sidebar-sources";
import { SidebarSourcesRail } from "@/components/sources/sidebar-sources-rail";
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
    initialWidth: 280,
    minWidth: 240,
    maxWidth: 560,
    side: "left",
  });

  const rightResize = usePanelResize({
    id: "sidebar-right",
    initialWidth: 320,
    minWidth: 280,
    maxWidth: 600,
    side: "right",
  });

  return (
    <div className="flex h-full w-full flex-col overflow-hidden bg-background-full">
      <WorkspaceTopbar
        workspaceId={workspaceId}
        onOpenSettings={() => setSettingsOpen(true)}
        onOpenMemories={() => setMemoriesOpen(true)}
      />

      {/* 3-Section Workspace Body */}
      <div className="relative flex min-h-0 flex-1 overflow-hidden px-0 pb-0 md:px-3 md:pb-3">
        {/* Left — Sources (Desktop) */}
        {leftOpen ? (
          <div
            className="hidden shrink-0 flex-col overflow-hidden rounded-3xl border border-border-button-default bg-background-primary-default shadow-card md:flex"
            style={{ width: leftResize.width }}
          >
            <SidebarSources
              workspaceId={workspaceId}
              onClose={() => setLeftOpen(false)}
            />
          </div>
        ) : (
          <div className="hidden shrink-0 pe-2.5 md:flex">
            <SidebarSourcesRail
              workspaceId={workspaceId}
              onExpand={() => setLeftOpen(true)}
            />
          </div>
        )}

        {/* Left Resize Gutter */}
        {leftOpen ? (
          <div
            role="separator"
            aria-orientation="vertical"
            aria-label="Resize sources panel"
            aria-valuenow={leftResize.width}
            onMouseDown={leftResize.onMouseDown}
            className="group relative z-20 hidden h-full w-2.5 shrink-0 cursor-col-resize items-center justify-center select-none touch-none md:flex"
            title="Drag to resize sources panel"
          >
            <div className="absolute inset-y-0 -inset-x-1.5 z-10" />
            <div
              className={cx(
                "h-8 w-1 rounded-full transition-colors duration-150",
                leftResize.isDragging
                  ? "bg-accent-500"
                  : "bg-border-button-default group-hover:bg-accent-400",
              )}
            />
          </div>
        ) : null}

        {/* Centre — Chat Stage (Desktop) / Active Tab (Mobile) */}
        <main className="flex h-full min-h-0 min-w-0 flex-1 flex-col overflow-hidden bg-background-primary-default md:rounded-3xl md:border md:border-border-button-default md:shadow-card">
          <div className="flex h-full min-h-0 min-w-0 flex-1 flex-col overflow-hidden md:hidden">
            {mobileTab === "sources" ? (
              <SidebarSources workspaceId={workspaceId} />
            ) : mobileTab === "studio" ? (
              <SidebarArtifacts workspaceId={workspaceId} />
            ) : (
              <ChatView workspaceId={workspaceId} />
            )}
          </div>

          <div className="hidden h-full min-h-0 flex-1 flex-col overflow-hidden md:flex">
            <ChatView workspaceId={workspaceId} />
          </div>
        </main>

        {/* Right Resize Gutter */}
        {rightOpen ? (
          <div
            role="separator"
            aria-orientation="vertical"
            aria-label="Resize artifacts panel"
            aria-valuenow={rightResize.width}
            onMouseDown={rightResize.onMouseDown}
            className="group relative z-20 hidden h-full w-2.5 shrink-0 cursor-col-resize items-center justify-center select-none touch-none md:flex"
            title="Drag to resize artifacts panel"
          >
            <div className="absolute inset-y-0 -inset-x-1.5 z-10" />
            <div
              className={cx(
                "h-8 w-1 rounded-full transition-colors duration-150",
                rightResize.isDragging
                  ? "bg-accent-500"
                  : "bg-border-button-default group-hover:bg-accent-400",
              )}
            />
          </div>
        ) : null}

        {/* Right — Artifacts (Desktop) */}
        {rightOpen ? (
          <div
            className="hidden shrink-0 flex-col overflow-hidden rounded-3xl border border-border-button-default bg-background-primary-default shadow-card md:flex"
            style={{ width: rightResize.width }}
          >
            <SidebarArtifacts
              workspaceId={workspaceId}
              onClose={() => setRightOpen(false)}
            />
          </div>
        ) : (
          <div className="hidden shrink-0 ps-2.5 md:flex">
            <SidebarArtifactsRail
              workspaceId={workspaceId}
              onExpand={() => setRightOpen(true)}
              onPreviewArtifact={(id) => {
                setRightOpen(true);
                setPreviewArtifactId(id);
              }}
            />
          </div>
        )}
      </div>

      {/* Mobile Bottom Tab Bar */}
      <nav
        aria-label="Workspace navigation"
        className="shrink-0 border-t border-separator-border bg-background-primary-default px-3 py-2 pb-[max(env(safe-area-inset-bottom),0.5rem)] md:hidden"
      >
        <SegmentedControl
          aria-label="Workspace sections"
          selectedKeys={[mobileTab]}
          onSelectionChange={(keys) => {
            const next = [...(keys as Set<string>)][0];
            if (next === "sources" || next === "chat" || next === "studio") {
              setMobileTab(next);
            }
          }}
          className="grid w-full grid-cols-3"
        >
          <SegmentedControlItem id="sources" className="gap-1.5 py-2">
            <RiBookOpenLine className="size-4 shrink-0" aria-hidden />
            <span>Sources</span>
            {sources && sources.length > 0 ? (
              <Counter color="neutral">{sources.length}</Counter>
            ) : null}
          </SegmentedControlItem>

          <SegmentedControlItem id="chat" className="gap-1.5 py-2">
            <RiChat3Line className="size-4 shrink-0" aria-hidden />
            <span>Chat</span>
          </SegmentedControlItem>

          <SegmentedControlItem id="studio" className="gap-1.5 py-2">
            <RiSparklingLine className="size-4 shrink-0" aria-hidden />
            <span>Artifacts</span>
            {artifacts && artifacts.length > 0 ? (
              <Counter color="neutral">{artifacts.length}</Counter>
            ) : null}
          </SegmentedControlItem>
        </SegmentedControl>
      </nav>

      {/* Global Dialogs & Drawers */}
      <ImportSourceDialog
        workspaceId={workspaceId}
        open={importDialogOpen}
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
