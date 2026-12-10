"use client";

import * as React from "react";
import Link from "next/link";
import {
  RiArrowLeftLine,
  RiBrainLine,
  RiSettings3Line,
  RiSideBarFill,
  RiSideBarLine,
} from "@remixicon/react";

import { useUpdateWorkspace } from "@/hooks/use-workspaces";
import { Button } from "@/components/base/buttons/button";
import { Input } from "@/components/base/input/input";
import { Spinner } from "@/components/base/spinner/spinner";
import { Tooltip, TooltipTrigger } from "@/components/base/tooltip/tooltip";
import { ThemeToggle } from "@/components/application/theme/theme-toggle";
import { FluxLogo } from "@/components/foundations/logo/flux-logo";
import { FluxUserMenu } from "@/components/flux/shell/flux-user-menu";
import { useWorkspaceContext } from "@/components/shell/workspace-context";
import { useWorkspacePanel } from "@/components/shell/workspace-panel-context";
import { WorkspaceSwitcher } from "@/components/flux/workspace/workspace-switcher";
import { cx } from "@/utils/cx";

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
  const { leftOpen, toggleLeftOpen, rightOpen, toggleRightOpen } =
    useWorkspacePanel();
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

  return (
    <header className="flex h-14 shrink-0 items-center justify-between gap-2 bg-background-full px-3 sm:px-4">
      {/* Left: Back, Brand, Workspace Title + Switcher */}
      <div className="flex min-w-0 flex-1 items-center gap-1.5 sm:gap-2">
        <TooltipTrigger delay={300}>
          <Link
            href="/dashboard"
            aria-label="Back to workspaces"
            className="flex size-8 shrink-0 items-center justify-center rounded-lg text-foreground-icon-secondary transition-colors hover:bg-background-secondary-hover hover:text-foreground-icon-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring"
          >
            <RiArrowLeftLine className="size-4" aria-hidden />
          </Link>
          <Tooltip placement="bottom">Back to workspaces</Tooltip>
        </TooltipTrigger>

        <Link
          href="/dashboard"
          aria-label="Flux dashboard"
          className="hidden items-center gap-2 rounded-lg px-1.5 py-1 text-text-primary transition-opacity hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring sm:inline-flex"
        >
          <FluxLogo className="size-5" />
          <span className="text-body-medium text-text-primary">Flux</span>
        </Link>

        <span
          aria-hidden
          className="hidden text-body-regular text-text-tertiary select-none sm:inline"
        >
          /
        </span>

        {editing ? (
          <Input
            ref={inputRef}
            size="small"
            aria-label="Workspace title"
            value={draftTitle}
            onChange={setDraftTitle}
            onBlur={() => void commitEdit()}
            onKeyDown={(e) => {
              if (e.key === "Enter") inputRef.current?.blur();
              if (e.key === "Escape") cancelEdit();
            }}
            maxLength={100}
            autoFocus
            className="w-40 xs:w-52 sm:w-64"
          />
        ) : (
          <div className="flex min-w-0 items-center gap-0.5">
            <button
              type="button"
              onClick={startEditing}
              title="Rename workspace"
              className="flex min-w-0 cursor-pointer items-center rounded-lg px-2 py-1 text-body-medium text-text-primary transition-colors hover:bg-background-secondary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring"
            >
              <span className="max-w-[140px] truncate xs:max-w-[200px] sm:max-w-[280px]">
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

      {/* Right: Panel toggles (desktop), Memories, Settings, Theme, Account */}
      <div className="flex shrink-0 items-center gap-1 sm:gap-1.5">
        <div className="hidden items-center gap-1 md:flex">
          <TooltipTrigger delay={300}>
            <Button
              variant="ghost"
              size="small"
              iconOnly
              leadingIcon={leftOpen ? RiSideBarFill : RiSideBarLine}
              aria-label={leftOpen ? "Hide sources panel" : "Show sources panel"}
              aria-pressed={leftOpen}
              onClick={toggleLeftOpen}
              className={cx(leftOpen && "bg-background-secondary-default")}
            />
            <Tooltip placement="bottom">Toggle Sources (⌘B)</Tooltip>
          </TooltipTrigger>

          <TooltipTrigger delay={300}>
            <Button
              variant="ghost"
              size="small"
              iconOnly
              leadingIcon={rightOpen ? RiSideBarFill : RiSideBarLine}
              aria-label={
                rightOpen ? "Hide artifacts panel" : "Show artifacts panel"
              }
              aria-pressed={rightOpen}
              onClick={toggleRightOpen}
              className={cx(
                "[&_svg]:-scale-x-100",
                rightOpen && "bg-background-secondary-default",
              )}
            />
            <Tooltip placement="bottom">Toggle Artifacts (⌘J)</Tooltip>
          </TooltipTrigger>
        </div>

        <TooltipTrigger delay={300}>
          <Button
            variant="ghost"
            size="small"
            iconOnly
            leadingIcon={RiBrainLine}
            aria-label="Memories"
            onClick={onOpenMemories}
          />
          <Tooltip placement="bottom">Memories</Tooltip>
        </TooltipTrigger>

        <TooltipTrigger delay={300}>
          <Button
            variant="ghost"
            size="small"
            iconOnly
            leadingIcon={RiSettings3Line}
            aria-label="Workspace settings"
            onClick={onOpenSettings}
          />
          <Tooltip placement="bottom">Workspace settings</Tooltip>
        </TooltipTrigger>

        <ThemeToggle appearance="segmented" size="small" />

        <FluxUserMenu variant="compact" onMemoriesOpen={onOpenMemories} />
      </div>
    </header>
  );
}
