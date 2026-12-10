"use client";

import * as React from "react";
import Link from "next/link";
import {
  RiBookOpenLine,
  RiBrainLine,
  RiCheckLine,
  RiFileCopyLine,
  RiSettings3Line,
  RiSideBarFill,
  RiSideBarLine,
  RiSparklingLine,
} from "@remixicon/react";

import { useUpdateWorkspace } from "@/hooks/use-workspaces";
import { Counter } from "@/components/base/badges/counter";
import { Button } from "@/components/base/buttons/button";
import { Input } from "@/components/base/input/input";
import { Spinner } from "@/components/base/spinner/spinner";
import { Tooltip, TooltipTrigger } from "@/components/base/tooltip/tooltip";
import { ThemeToggle } from "@/components/application/theme/theme-toggle";
import { FluxLogo } from "@/components/foundations/logo/flux-logo";
import { FluxUserMenu } from "@/components/flux/shell/flux-user-menu";
import { WorkspaceSwitcher } from "@/components/flux/workspace/workspace-switcher";
import { useWorkspaceContext } from "@/components/flux/workspace/workspace-context";
import { useWorkspacePanel } from "@/components/flux/workspace/workspace-panel-context";
import { cx } from "@/utils/cx";

export interface WorkspaceCenterHeaderProps {
  workspaceId: string;
  scrolledUnder: boolean;
  canCopyTranscript?: boolean;
  onCopyTranscript?: () => void;
  onOpenSettings: () => void;
  onOpenMemories: () => void;
  sourcesCount?: number;
  artifactsCount?: number;
}

export function WorkspaceCenterHeader({
  workspaceId,
  scrolledUnder,
  canCopyTranscript = false,
  onCopyTranscript,
  onOpenSettings,
  onOpenMemories,
  sourcesCount = 0,
  artifactsCount = 0,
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
        "absolute inset-x-0 top-0 z-10 flex h-12 items-center justify-between gap-2 border-b px-3 pt-1 transition-colors duration-150 sm:px-4",
        scrolledUnder
          ? "border-separator-border bg-background-secondary-default/80 backdrop-blur-xl"
          : "border-transparent bg-transparent",
      )}
    >
      {/* Start: Mobile sources button / collapsed logo + Inline workspace title & switcher */}
      <div className="flex min-w-0 flex-1 items-center gap-1.5">
        <Button
          variant="ghost"
          size="small"
          iconOnly
          leadingIcon={RiBookOpenLine}
          aria-label="Open sources"
          onClick={() => setMobileTab("sources")}
          className="relative md:hidden"
        />
        {sourcesCount > 0 ? (
          <span className="-ms-1 me-0.5 md:hidden">
            <Counter color="neutral">{sourcesCount}</Counter>
          </span>
        ) : null}

        {!leftOpen ? (
          <div className="hidden items-center gap-1 md:flex">
            <TooltipTrigger delay={300}>
              <Button
                variant="ghost"
                size="small"
                iconOnly
                leadingIcon={RiSideBarLine}
                aria-label="Show sources panel"
                onClick={toggleLeftOpen}
              />
              <Tooltip placement="bottom">Show sources (⌘B)</Tooltip>
            </TooltipTrigger>
            <Link
              href="/dashboard"
              aria-label="Back to workspaces"
              className="flex size-8 items-center justify-center rounded-lg transition-colors hover:bg-background-secondary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring"
            >
              <FluxLogo className="size-5" />
            </Link>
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
              className="flex min-w-0 cursor-pointer items-center rounded-lg px-2 py-1 text-body-medium text-text-primary transition-colors hover:bg-background-secondary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring"
            >
              <span className="max-w-[130px] truncate xs:max-w-[190px] sm:max-w-[260px]">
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

      {/* End: Transcript copy, Memories, Settings, Theme, Account, Artifacts toggle */}
      <div className="flex shrink-0 items-center gap-1">
        {canCopyTranscript && onCopyTranscript ? (
          <TooltipTrigger delay={300}>
            <Button
              variant="ghost"
              size="small"
              iconOnly
              leadingIcon={copiedTranscript ? RiCheckLine : RiFileCopyLine}
              aria-label={
                copiedTranscript ? "Transcript copied" : "Copy conversation"
              }
              onClick={handleCopyTranscript}
              className="hidden sm:inline-flex"
            />
            <Tooltip placement="bottom">
              {copiedTranscript ? "Copied!" : "Copy conversation"}
            </Tooltip>
          </TooltipTrigger>
        ) : null}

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

        <ThemeToggle className="hidden sm:inline-flex" />

        <FluxUserMenu variant="compact" onMemoriesOpen={onOpenMemories} />

        {/* Mobile Artifacts Drawer trigger */}
        <Button
          variant="ghost"
          size="small"
          iconOnly
          leadingIcon={RiSparklingLine}
          aria-label="Open artifacts"
          onClick={() => setMobileTab("studio")}
          className="md:hidden"
        />
        {artifactsCount > 0 ? (
          <span className="-ms-1 md:hidden">
            <Counter color="neutral">{artifactsCount}</Counter>
          </span>
        ) : null}

        {/* Desktop Right Panel toggle */}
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
            className="hidden md:inline-flex"
          />
          <Tooltip placement="bottom">Toggle Artifacts (⌘J)</Tooltip>
        </TooltipTrigger>
      </div>
    </header>
  );
}
