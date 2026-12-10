"use client";

import * as React from "react";
import Link from "next/link";
import {
  RiBookOpenLine,
  RiBrainLine,
  RiCheckLine,
  RiFileCopyLine,
  RiMoreFill,
  RiSettings3Line,
  RiSideBarLine,
  RiSparklingLine,
} from "@remixicon/react";

import { useUpdateWorkspace } from "@/hooks/use-workspaces";
import { Button } from "@/components/base/buttons/button";
import {
  Dropdown,
  DropdownDivider,
  DropdownItem,
  DropdownPopover,
  DropdownTrigger,
} from "@/components/base/dropdown/dropdown";
import { Input } from "@/components/base/input/input";
import { Spinner } from "@/components/base/spinner/spinner";
import { Tooltip, TooltipTrigger } from "@/components/base/tooltip/tooltip";
import { FluxLogo } from "@/components/foundations/logo/flux-logo";
import { useWorkspaceContext } from "@/components/flux/workspace/workspace-context";
import { useWorkspacePanel } from "@/components/flux/workspace/workspace-panel-context";
import { WorkspaceSwitcher } from "@/components/flux/workspace/workspace-switcher";
import { cx } from "@/utils/cx";

export interface WorkspaceCenterHeaderProps {
  workspaceId: string;
  scrolledUnder: boolean;
  canCopyTranscript?: boolean;
  onCopyTranscript?: () => void;
  onOpenSettings: () => void;
  onOpenMemories: () => void;
}

export function WorkspaceCenterHeader({
  workspaceId,
  scrolledUnder,
  canCopyTranscript = false,
  onCopyTranscript,
  onOpenSettings,
  onOpenMemories,
}: WorkspaceCenterHeaderProps) {
  const { data: workspace } = useWorkspaceContext();
  const {
    leftOpen,
    toggleLeftOpen,
    rightOpen,
    toggleRightOpen,
    setMobileTab,
  } = useWorkspacePanel();
  const updateWorkspace = useUpdateWorkspace();

  const [editing, setEditing] = React.useState(false);
  const [draftTitle, setDraftTitle] = React.useState("");
  const [copiedTranscript, setCopiedTranscript] = React.useState(false);
  const [moreOpen, setMoreOpen] = React.useState(false);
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

  function handleCopyTranscript() {
    if (!onCopyTranscript) return;
    onCopyTranscript();
    setCopiedTranscript(true);
    setTimeout(() => setCopiedTranscript(false), 1800);
  }

  return (
    <header
      className={cx(
        "absolute inset-x-0 top-0 z-10 flex h-12 items-center justify-between gap-2 border-b px-4 pt-[5px] transition-colors duration-150",
        scrolledUnder
          ? "border-separator-border bg-background-secondary-default/80 backdrop-blur-xl"
          : "border-transparent bg-transparent",
      )}
    >
      {/* Start: Mobile sources trigger (when < md), optional collapsed expand, Workspace Title + Switcher */}
      <div className="flex min-w-0 flex-1 items-center gap-1.5">
        <Button
          variant="ghost"
          size="xs"
          iconOnly
          leadingIcon={RiBookOpenLine}
          aria-label="Open sources"
          onClick={() => setMobileTab("sources")}
          className="md:hidden"
        />

        {!leftOpen ? (
          <div className="hidden items-center gap-1 md:flex">
            <Link
              href="/dashboard"
              aria-label="Back to workspaces"
              className="flex size-7 items-center justify-center rounded-lg transition-colors hover:bg-background-secondary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring"
            >
              <FluxLogo className="size-4.5" />
            </Link>
            <TooltipTrigger delay={300}>
              <Button
                variant="ghost"
                size="xs"
                iconOnly
                leadingIcon={RiSideBarLine}
                aria-label="Show sources panel"
                onClick={toggleLeftOpen}
              />
              <Tooltip placement="bottom">Show sources (⌘B)</Tooltip>
            </TooltipTrigger>
          </div>
        ) : null}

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
            className="w-40 sm:w-56"
          />
        ) : (
          <div className="flex min-w-0 items-center gap-0.5">
            <button
              type="button"
              onClick={startEditing}
              title="Rename workspace"
              className="flex min-w-0 cursor-pointer items-center rounded-lg px-1.5 py-1 text-headline-medium text-text-primary transition-colors hover:bg-background-secondary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring"
            >
              <span className="max-w-[160px] truncate sm:max-w-[280px]">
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

      {/* End: Quiet chat-starter actions (Copy + More + mobile/collapsed rail trigger) */}
      <div className="flex shrink-0 items-center gap-1">
        {canCopyTranscript && onCopyTranscript ? (
          <TooltipTrigger delay={300}>
            <Button
              variant="ghost"
              size="xs"
              iconOnly
              leadingIcon={copiedTranscript ? RiCheckLine : RiFileCopyLine}
              aria-label={
                copiedTranscript ? "Transcript copied" : "Copy conversation"
              }
              onClick={handleCopyTranscript}
              className="size-7 rounded-md"
            />
            <Tooltip placement="bottom">
              {copiedTranscript ? "Copied" : "Copy conversation"}
            </Tooltip>
          </TooltipTrigger>
        ) : null}

        <Dropdown isOpen={moreOpen} onOpenChange={setMoreOpen}>
          <DropdownTrigger
            aria-label="Workspace actions"
            className="flex size-7 items-center justify-center rounded-md text-foreground-icon-secondary transition-colors hover:bg-background-secondary-hover hover:text-foreground-icon-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring"
          >
            <RiMoreFill className="size-4" aria-hidden />
          </DropdownTrigger>

          <DropdownPopover
            aria-label="Workspace actions"
            placement="bottom end"
            variant="compact"
            className="w-48"
          >
            <DropdownItem
              onSelect={() => {
                setMoreOpen(false);
                onOpenMemories();
              }}
            >
              <RiBrainLine className="size-4 shrink-0" aria-hidden />
              <span>Memories</span>
            </DropdownItem>
            <DropdownItem
              onSelect={() => {
                setMoreOpen(false);
                onOpenSettings();
              }}
            >
              <RiSettings3Line className="size-4 shrink-0" aria-hidden />
              <span>Workspace settings</span>
            </DropdownItem>
            <DropdownDivider />
            <DropdownItem
              onSelect={() => {
                setMoreOpen(false);
                toggleLeftOpen();
              }}
            >
              <RiBookOpenLine className="size-4 shrink-0" aria-hidden />
              <span>{leftOpen ? "Hide sources" : "Show sources"}</span>
            </DropdownItem>
            <DropdownItem
              onSelect={() => {
                setMoreOpen(false);
                toggleRightOpen();
              }}
            >
              <RiSparklingLine className="size-4 shrink-0" aria-hidden />
              <span>{rightOpen ? "Hide artifacts" : "Show artifacts"}</span>
            </DropdownItem>
          </DropdownPopover>
        </Dropdown>

        {/* Mobile Artifacts Drawer trigger */}
        <Button
          variant="ghost"
          size="xs"
          iconOnly
          leadingIcon={RiSparklingLine}
          aria-label="Open artifacts"
          onClick={() => setMobileTab("studio")}
          className="md:hidden"
        />

        {!rightOpen ? (
          <TooltipTrigger delay={300}>
            <Button
              variant="ghost"
              size="xs"
              iconOnly
              leadingIcon={RiSideBarLine}
              aria-label="Show artifacts panel"
              onClick={toggleRightOpen}
              className="hidden md:inline-flex"
            />
            <Tooltip placement="bottom">Show artifacts (⌘J)</Tooltip>
          </TooltipTrigger>
        ) : null}
      </div>
    </header>
  );
}
