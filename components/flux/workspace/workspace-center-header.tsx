"use client";

import * as React from "react";
import Link from "next/link";
import {
  AiSparklesIcon,
  BookOpen01Icon,
  BrainIcon,
  Copy01Icon,
  Settings02Icon,
  Tick02Icon,
} from "@/components/foundations/icons";

import { useUpdateWorkspace } from "@/hooks/use-workspaces";
import { ThemeToggle } from "@/components/application/theme/theme-toggle";
import { Button } from "@/components/base/buttons/button";
import { Spinner } from "@/components/base/spinner/spinner";
import { Tooltip, TooltipTrigger } from "@/components/base/tooltip/tooltip";
import { FluxLogo } from "@/components/foundations/logo/flux-logo";
import { FluxUserMenu } from "@/components/flux/shell/flux-user-menu";
import { useWorkspaceContext } from "@/components/flux/workspace/workspace-context";
import { useWorkspacePanel } from "@/components/flux/workspace/workspace-panel-context";
import { WorkspaceSwitcher } from "@/components/flux/workspace/workspace-switcher";
import { cx } from "@/utils/cx";

interface WorkspaceCenterHeaderProps {
  workspaceId: string;
  scrolledUnder: boolean;
  canCopyTranscript?: boolean;
  onCopyTranscript?: () => void;
  onOpenSettings?: () => void;
  onOpenMemories?: () => void;
}

export function WorkspaceCenterHeader({
  workspaceId,
  scrolledUnder,
  canCopyTranscript = false,
  onCopyTranscript,
  onOpenSettings,
  onOpenMemories,
}: WorkspaceCenterHeaderProps) {
  const { setMobileTab } = useWorkspacePanel();
  const { data: workspace } = useWorkspaceContext();
  const updateWorkspace = useUpdateWorkspace();

  const [copiedTranscript, setCopiedTranscript] = React.useState(false);
  const [editing, setEditing] = React.useState(false);
  const [draftTitle, setDraftTitle] = React.useState("");
  const inputRef = React.useRef<HTMLInputElement>(null);

  function handleCopyTranscript() {
    if (!onCopyTranscript) return;
    onCopyTranscript();
    setCopiedTranscript(true);
    setTimeout(() => setCopiedTranscript(false), 1800);
  }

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
    <header
      className={cx(
        "absolute inset-x-0 top-0 z-10 flex h-12 items-center justify-between gap-2 border-b px-3 transition-colors duration-150 sm:px-4",
        scrolledUnder
          ? "border-separator-border bg-background-secondary-default/85 backdrop-blur-md"
          : "border-transparent bg-transparent",
      )}
    >
      {/* Left cluster: mobile sources, home logo, separator, inline-editable title + switcher */}
      <div className="flex min-w-0 items-center gap-1.5">
        <Button
          variant="ghost"
          size="small"
          iconOnly
          leadingIcon={BookOpen01Icon}
          aria-label="Open sources"
          onClick={() => setMobileTab("sources")}
          className="size-8 rounded-lg lg:hidden"
        />

        <TooltipTrigger delay={300}>
          <Link
            href="/dashboard"
            aria-label="Back to workspaces"
            className="flex size-8 shrink-0 items-center justify-center rounded-lg transition-colors hover:bg-background-secondary-hover focus-visible:ring-2 focus-visible:ring-border-focus-ring focus-visible:outline-none"
          >
            <FluxLogo className="size-5" />
          </Link>
          <Tooltip placement="bottom">Back to workspaces</Tooltip>
        </TooltipTrigger>

        <span
          aria-hidden
          className="hidden text-caption-1-regular text-text-tertiary select-none sm:inline"
        >
          /
        </span>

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
            className="min-w-0 max-w-[140px] rounded-md bg-transparent px-1.5 py-0.5 text-body-2-semibold text-text-primary ring-1 ring-border-focus-ring outline-none xs:max-w-[200px] sm:max-w-xs sm:text-body-medium"
          />
        ) : (
          <div className="flex min-w-0 items-center gap-0.5">
            <button
              type="button"
              onClick={startEditing}
              title="Rename workspace"
              className="flex min-w-0 cursor-pointer items-center rounded-md px-1.5 py-0.5 text-body-2-medium text-text-primary transition-colors hover:bg-background-secondary-hover focus-visible:ring-2 focus-visible:ring-border-focus-ring focus-visible:outline-none sm:text-body-medium"
            >
              <span className="max-w-[120px] truncate xs:max-w-[180px] sm:max-w-[240px] md:max-w-[300px]">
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

      {/* Right cluster: copy, memories, settings, theme toggle, mobile artifacts, user menu */}
      <div className="flex shrink-0 items-center gap-1">
        {canCopyTranscript && onCopyTranscript ? (
          <TooltipTrigger delay={300}>
            <Button
              variant="ghost"
              size="small"
              iconOnly
              leadingIcon={copiedTranscript ? Tick02Icon : Copy01Icon}
              aria-label={
                copiedTranscript ? "Transcript copied" : "Copy conversation"
              }
              onClick={handleCopyTranscript}
              className="size-8 rounded-lg"
            />
            <Tooltip placement="bottom">
              {copiedTranscript ? "Copied" : "Copy conversation"}
            </Tooltip>
          </TooltipTrigger>
        ) : null}

        {onOpenMemories ? (
          <TooltipTrigger delay={300}>
            <Button
              variant="ghost"
              size="small"
              iconOnly
              leadingIcon={BrainIcon}
              aria-label="Memories"
              onClick={onOpenMemories}
              className="hidden size-8 rounded-lg sm:inline-flex"
            />
            <Tooltip placement="bottom">Memories</Tooltip>
          </TooltipTrigger>
        ) : null}

        {onOpenSettings ? (
          <TooltipTrigger delay={300}>
            <Button
              variant="ghost"
              size="small"
              iconOnly
              leadingIcon={Settings02Icon}
              aria-label="Workspace settings"
              onClick={onOpenSettings}
              className="hidden size-8 rounded-lg sm:inline-flex"
            />
            <Tooltip placement="bottom">Workspace settings</Tooltip>
          </TooltipTrigger>
        ) : null}

        <ThemeToggle collapsed className="hidden size-8 rounded-lg sm:flex" />

        <Button
          variant="ghost"
          size="small"
          iconOnly
          leadingIcon={AiSparklesIcon}
          aria-label="Open artifacts"
          onClick={() => setMobileTab("studio")}
          className="size-8 rounded-lg lg:hidden"
        />

        <FluxUserMenu
          variant="compact"
          onMemoriesOpen={onOpenMemories}
          onSettingsOpen={onOpenSettings}
          showWorkspaceActions
          className="size-8"
        />
      </div>
    </header>
  );
}
