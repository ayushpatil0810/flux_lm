"use client";

import * as React from "react";
import { BrainIcon, Folder01Icon, Settings02Icon } from "@/components/foundations/icons";

import { useUpdateWorkspace } from "@/hooks/use-workspaces";
import { Button } from "@/components/base/buttons/button";
import { Kbd } from "@/components/base/kbd/kbd";
import { Spinner } from "@/components/base/spinner/spinner";
import { Tooltip, TooltipTrigger } from "@/components/base/tooltip/tooltip";
import { FluxSplitTopbar } from "@/components/flux/shell/flux-split-topbar";
import { useWorkspaceContext } from "@/components/flux/workspace/workspace-context";
import { WorkspaceSwitcher } from "@/components/flux/workspace/workspace-switcher";

export interface WorkspaceTopbarProps {
  workspaceId: string;
  onOpenSettings: () => void;
  onOpenMemories: () => void;
}

export function WorkspaceTopbar({
  workspaceId,
  onOpenSettings,
  onOpenMemories,
}: WorkspaceTopbarProps) {
  const { data: workspace } = useWorkspaceContext();
  const updateWorkspace = useUpdateWorkspace();

  const [editing, setEditing] = React.useState(false);
  const [draftTitle, setDraftTitle] = React.useState("");
  const inputRef = React.useRef<HTMLInputElement>(null);

  function startEditing() {
    setDraftTitle(workspace?.title ?? "");
    setEditing(true);
    setTimeout(() => inputRef.current?.select(), 0);
  }

  async function commitEdit() {
    if (!editing || !workspace) return;
    setEditing(false);
    const trimmed = draftTitle.trim();
    if (trimmed && trimmed !== workspace.title) {
      await updateWorkspace.mutateAsync({
        id: workspaceId,
        input: { title: trimmed },
      });
    }
  }

  function cancelEdit() {
    setEditing(false);
    setDraftTitle("");
  }

  const centerPill = (
    <div className="flex h-10 min-w-0 max-w-full items-center gap-1.5 rounded-full border border-border-button-default bg-background-primary-default/85 px-3 py-1 shadow-xs backdrop-blur-md transition-colors sm:h-11 sm:max-w-sm sm:gap-2 sm:px-3.5 md:max-w-md">
      <Folder01Icon
        className="hidden size-4 shrink-0 text-foreground-icon-secondary xs:block"
        aria-hidden
      />

      {editing ? (
        <input
          ref={inputRef}
          type="text"
          aria-label="Workspace title"
          value={draftTitle}
          onChange={(e) => setDraftTitle(e.target.value)}
          onBlur={() => void commitEdit()}
          onKeyDown={(e) => {
            if (e.key === "Enter") inputRef.current?.blur();
            if (e.key === "Escape") cancelEdit();
          }}
          maxLength={100}
          autoFocus
          className="min-w-0 max-w-[130px] rounded-md bg-transparent px-1.5 py-0.5 text-body-2-semibold text-text-primary ring-1 ring-border-focus-ring outline-none xs:max-w-[180px] sm:max-w-xs sm:text-body-medium"
        />
      ) : (
        <div className="flex min-w-0 items-center gap-0.5">
          <button
            type="button"
            onClick={startEditing}
            title="Rename workspace"
            className="flex min-w-0 cursor-pointer items-center rounded-md px-1.5 py-0.5 text-body-2-medium text-text-primary transition-colors hover:bg-background-secondary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring sm:text-body-medium"
          >
            <span className="max-w-[110px] truncate xs:max-w-[160px] sm:max-w-[220px] md:max-w-[280px]">
              {workspace?.title ?? "Workspace"}
            </span>
          </button>
          {workspace ? <WorkspaceSwitcher workspace={workspace} /> : null}
        </div>
      )}

      {updateWorkspace.isPending ? (
        <Spinner size="xs" className="shrink-0" />
      ) : null}
    </div>
  );

  const rightActions = (
    <div className="flex items-center gap-0.5">
      <TooltipTrigger delay={300}>
        <Button
          variant="ghost"
          size="small"
          iconOnly
          leadingIcon={BrainIcon}
          aria-label="Memories"
          onClick={onOpenMemories}
          className="hidden rounded-full sm:inline-flex"
        />
        <Tooltip placement="bottom">Memories</Tooltip>
      </TooltipTrigger>

      <TooltipTrigger delay={300}>
        <Button
          variant="ghost"
          size="small"
          iconOnly
          leadingIcon={Settings02Icon}
          aria-label="Workspace settings"
          onClick={onOpenSettings}
          className="rounded-full"
        />
        <Tooltip placement="bottom">Workspace settings</Tooltip>
      </TooltipTrigger>
    </div>
  );

  return (
    <FluxSplitTopbar
      homeHref="/dashboard"
      homeAriaLabel="Flux dashboard"
      backHref="/dashboard"
      backAriaLabel="Back to workspaces"
      backTooltip={
        <span className="inline-flex items-center gap-1.5">
          <span>Back to workspaces</span>
          <Kbd>Esc</Kbd>
        </span>
      }
      centerSlot={centerPill}
      rightActions={rightActions}
      onMemoriesOpen={onOpenMemories}
    />
  );
}
