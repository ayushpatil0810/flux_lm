"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Add01Icon,
  ArrowRight01Icon,
  ArrowRight02Icon,
  Delete02Icon,
  Edit02Icon,
  File02Icon,
  Folder01Icon,
  FolderOpenIcon,
  Layers01Icon,
  MoreHorizontalIcon,
  Search01Icon,
} from "@/components/foundations/icons";

import type { Workspace } from "@/lib/api";
import { getErrorMessage } from "@/lib/api";
import { useDeleteWorkspace, useWorkspaces } from "@/hooks/use-workspaces";
import { Button } from "@/components/base/buttons/button";
import {
  Dropdown,
  DropdownDivider,
  DropdownItem,
  DropdownPopover,
  DropdownTrigger,
} from "@/components/base/dropdown/dropdown";
import { toast } from "@/components/base/toast/toast";
import { ConfirmDeleteModal } from "@/components/flux/shared/confirm-delete-modal";
import { EmptyState } from "@/components/flux/shared/state-cards";
import { useDashboardSearch } from "@/components/flux/shell/dashboard-search-context";
import { CreateWorkspaceModal } from "@/components/flux/workspaces/create-workspace-modal";
import { EditWorkspaceModal } from "@/components/flux/workspaces/edit-workspace-modal";
import {
  ExcelGlyph,
  PdfGlyph,
  WordGlyph,
  YouTubeGlyph,
} from "@/components/landing/source-stickers";
import { cx } from "@/utils/cx";

const subscribe = () => () => {};

type SortMode = "recent" | "name";

const FOLDER_TONES = [
  "bg-status-blue-background text-status-blue-text",
  "bg-status-lime-background text-status-lime-text",
  "bg-status-purple-background text-status-purple-text",
  "bg-status-orange-background text-status-orange-text",
  "bg-status-cyan-background text-status-cyan-text",
  "bg-status-rose-background text-status-rose-text",
] as const;

function getFolderTone(id: string) {
  let hash = 0;
  for (let i = 0; i < id.length; i++) {
    hash = (hash * 31 + id.charCodeAt(i)) >>> 0;
  }
  return FOLDER_TONES[hash % FOLDER_TONES.length];
}

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

function formatUpdatedDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
}

function GlossyPrimaryButton({
  onClick,
  children,
  className,
}: {
  onClick: () => void;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cx(
        "group/pixel relative isolate inline-flex h-10 shrink-0 cursor-pointer items-center justify-center gap-2 overflow-hidden rounded-full bg-accent-600 px-4 text-body-2-medium font-medium whitespace-nowrap text-text-white outline-none select-none shadow-[var(--shadow-button-primary)] ring-1 ring-button-primary-ring transition-[scale,box-shadow] duration-150 ease-out hover:shadow-[var(--shadow-button-primary-hover)] active:scale-[0.985] active:shadow-[var(--shadow-button-primary-active)] motion-reduce:transition-none motion-reduce:active:scale-100 focus-visible:ring-3 focus-visible:ring-accent-600/40 focus-visible:ring-offset-2 focus-visible:ring-offset-background-full [text-shadow:0_1px_1px_color-mix(in_srgb,var(--color-accent-950)_35%,transparent)]",
        className,
      )}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 rounded-[inherit] bg-[linear-gradient(180deg,rgb(255_255_255/0.12),transparent_45%,color-mix(in_srgb,var(--color-accent-950)_18%,transparent))]"
      />
      <Add01Icon className="size-4 shrink-0" aria-hidden />
      <span>{children}</span>
    </button>
  );
}

function WorkspaceCard({
  workspace,
  onEdit,
  onDelete,
}: {
  workspace: Workspace;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const router = useRouter();
  const [menuOpen, setMenuOpen] = React.useState(false);

  const sourceCount = workspace.sourceCount ?? 0;
  const artifactCount = workspace.artifactCount ?? 0;
  const folderTone = getFolderTone(workspace.id);

  return (
    <article className="group relative flex min-h-[184px] flex-col justify-between gap-5 rounded-3xl border border-border-button-default bg-background-primary-default p-5 shadow-card transition-[transform,border-color,box-shadow] duration-200 ease-out hover:-translate-y-0.5 hover:border-border-button-hover hover:shadow-md motion-reduce:transition-none motion-reduce:hover:translate-y-0">
      <div className="flex flex-col gap-4">
        <div className="flex items-start justify-between gap-3">
          <span
            className={cx(
              "grid size-11 shrink-0 place-items-center rounded-2xl",
              folderTone,
            )}
          >
            <Folder01Icon
              className="col-start-1 row-start-1 size-5 group-hover:opacity-0 group-focus-within:opacity-0 motion-safe:transition-opacity motion-safe:duration-150"
              aria-hidden
            />
            <FolderOpenIcon
              className="col-start-1 row-start-1 size-5 opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 motion-safe:transition-opacity motion-safe:duration-150"
              aria-hidden
            />
          </span>

          <div className="relative z-20">
            <Dropdown isOpen={menuOpen} onOpenChange={setMenuOpen}>
              <DropdownTrigger
                aria-label={`Options for ${workspace.title}`}
                className="flex size-8 items-center justify-center rounded-xl text-foreground-icon-secondary transition-colors hover:bg-background-secondary-hover hover:text-foreground-icon-primary"
              >
                <MoreHorizontalIcon className="size-4" aria-hidden />
              </DropdownTrigger>
              <DropdownPopover
                aria-label={`${workspace.title} actions`}
                placement="bottom end"
                variant="compact"
                className="w-44"
              >
                <DropdownItem
                  onSelect={() => {
                    setMenuOpen(false);
                    router.push(`/workspace/${workspace.id}`);
                  }}
                >
                  <ArrowRight02Icon
                    className="size-4 shrink-0 text-foreground-icon-secondary"
                    aria-hidden
                  />
                  <span>Open</span>
                </DropdownItem>
                <DropdownItem
                  onSelect={() => {
                    setMenuOpen(false);
                    onEdit();
                  }}
                >
                  <Edit02Icon
                    className="size-4 shrink-0 text-foreground-icon-secondary"
                    aria-hidden
                  />
                  <span>Settings</span>
                </DropdownItem>
                <DropdownDivider />
                <DropdownItem
                  onSelect={() => {
                    setMenuOpen(false);
                    onDelete();
                  }}
                  className="text-text-error-primary"
                >
                  <Delete02Icon className="size-4 shrink-0" aria-hidden />
                  <span>Delete</span>
                </DropdownItem>
              </DropdownPopover>
            </Dropdown>
          </div>
        </div>

        <div className="flex flex-col gap-1">
          <h2 className="truncate text-headline-semibold text-text-primary">
            <Link
              href={`/workspace/${workspace.id}`}
              className="outline-none after:absolute after:inset-0 after:z-10 after:rounded-3xl focus-visible:after:ring-2 focus-visible:after:ring-border-focus-ring"
            >
              <span>{workspace.title}</span>
            </Link>
          </h2>
          <p
            className={cx(
              "line-clamp-2 text-body-2-regular",
              workspace.description ? "text-text-secondary" : "text-text-tertiary",
            )}
          >
            {workspace.description || "No description yet"}
          </p>
        </div>
      </div>

      <div className="flex items-center justify-between gap-3 border-t border-separator-border pt-3.5 text-caption-1-medium">
        <div className="flex min-w-0 items-center gap-3 text-text-secondary">
          {sourceCount === 0 && artifactCount === 0 ? (
            <span className="text-text-tertiary">Empty</span>
          ) : (
            <>
              <span className="inline-flex items-center gap-1 whitespace-nowrap">
                <File02Icon
                  className="size-3.5 shrink-0 text-foreground-icon-tertiary"
                  aria-hidden
                />
                <span>
                  {sourceCount} {sourceCount === 1 ? "file" : "files"}
                </span>
              </span>
              {artifactCount > 0 ? (
                <span className="inline-flex items-center gap-1 whitespace-nowrap">
                  <Layers01Icon
                    className="size-3.5 shrink-0 text-foreground-icon-tertiary"
                    aria-hidden
                  />
                  <span>
                    {artifactCount} {artifactCount === 1 ? "tool" : "tools"}
                  </span>
                </span>
              ) : null}
            </>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-1.5 text-text-tertiary">
          <time dateTime={workspace.updatedAt}>
            {formatUpdatedDate(workspace.updatedAt)}
          </time>
          <ArrowRight01Icon
            className="size-3.5 shrink-0 text-foreground-icon-tertiary transition-transform duration-150 ease-out group-hover:translate-x-0.5 group-hover:text-text-primary motion-reduce:transition-none rtl:rotate-180 rtl:group-hover:-translate-x-0.5"
            aria-hidden
          />
        </div>
      </div>
    </article>
  );
}

export function DashboardClient({
  initialWorkspaces,
  firstName,
}: {
  initialWorkspaces: Workspace[];
  firstName: string;
}) {
  const { data: workspaces } = useWorkspaces(initialWorkspaces);
  const deleteWorkspace = useDeleteWorkspace();

  const { searchQuery, setSearchQuery, searchInputRef } = useDashboardSearch();
  const [sortMode, setSortMode] = React.useState<SortMode>("recent");
  const [createOpen, setCreateOpen] = React.useState(false);
  const [editTarget, setEditTarget] = React.useState<Workspace | null>(null);
  const [deleteTarget, setDeleteTarget] = React.useState<Workspace | null>(
    null,
  );

  const greeting = React.useSyncExternalStore(
    subscribe,
    getGreeting,
    () => "Welcome back",
  );

  const visibleWorkspaces = React.useMemo(() => {
    if (!workspaces) return [];
    const query = searchQuery.trim().toLowerCase();
    const filtered = query
      ? workspaces.filter((ws) => {
          const titleMatch = ws.title.toLowerCase().includes(query);
          const descMatch = ws.description
            ? ws.description.toLowerCase().includes(query)
            : false;
          return titleMatch || descMatch;
        })
      : workspaces;

    return [...filtered].sort((a, b) =>
      sortMode === "name"
        ? a.title.localeCompare(b.title)
        : b.updatedAt.localeCompare(a.updatedAt),
    );
  }, [workspaces, searchQuery, sortMode]);

  const totalCount = workspaces?.length ?? 0;
  const totalSources = React.useMemo(
    () => (workspaces ?? []).reduce((sum, ws) => sum + (ws.sourceCount ?? 0), 0),
    [workspaces],
  );
  const totalArtifacts = React.useMemo(
    () =>
      (workspaces ?? []).reduce((sum, ws) => sum + (ws.artifactCount ?? 0), 0),
    [workspaces],
  );

  async function confirmDelete() {
    if (!deleteTarget) return;
    try {
      await deleteWorkspace.mutateAsync(deleteTarget.id);
      toast.success("Workspace deleted", {
        description: `"${deleteTarget.title}" and its contents were removed.`,
      });
      setDeleteTarget(null);
    } catch (error) {
      toast.error("Could not delete workspace", {
        description: getErrorMessage(error),
      });
      throw error;
    }
  }

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 pt-8 pb-12 sm:gap-8 sm:px-6 sm:pt-12 md:px-8 md:pt-14">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex flex-col gap-1.5">
          <h1 className="font-display text-display-4-semibold tracking-[-0.025em] text-text-primary sm:text-display-3-semibold">
            {greeting}
            {firstName ? `, ${firstName}` : ""}
          </h1>
          {totalCount > 0 ? (
            <p className="text-body-regular text-text-secondary">
              {searchQuery.trim()
                ? `Showing ${visibleWorkspaces.length} of ${totalCount} ${totalCount === 1 ? "workspace" : "workspaces"}`
                : [
                    `${totalCount} ${totalCount === 1 ? "workspace" : "workspaces"}`,
                    totalSources > 0
                      ? `${totalSources} ${totalSources === 1 ? "file" : "files"}`
                      : null,
                    totalArtifacts > 0
                      ? `${totalArtifacts} ${totalArtifacts === 1 ? "study tool" : "study tools"}`
                      : null,
                  ]
                    .filter(Boolean)
                    .join(" · ")}
            </p>
          ) : null}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {totalCount > 1 ? (
            <div
              role="group"
              aria-label="Sort workspaces"
              className="inline-flex h-10 items-center gap-1 rounded-full bg-segmented-control-background p-1 ring-1 ring-separator-border"
            >
              {(
                [
                  { id: "recent", label: "Recent" },
                  { id: "name", label: "Name" },
                ] as const
              ).map((option) => (
                <button
                  key={option.id}
                  type="button"
                  aria-pressed={sortMode === option.id}
                  onClick={() => setSortMode(option.id)}
                  className={cx(
                    "cursor-pointer rounded-full px-3 py-1 text-caption-1-medium transition-colors focus-visible:ring-2 focus-visible:ring-border-focus-ring focus-visible:outline-none",
                    sortMode === option.id
                      ? "bg-segmented-control-selected-background text-text-primary shadow-2xs"
                      : "text-text-secondary hover:text-text-primary",
                  )}
                >
                  {option.label}
                </button>
              ))}
            </div>
          ) : null}

          {totalCount > 0 ? (
            <GlossyPrimaryButton onClick={() => setCreateOpen(true)}>
              New workspace
            </GlossyPrimaryButton>
          ) : null}
        </div>
      </header>

      {totalCount === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-3xl border border-border-button-default bg-background-primary-default px-6 py-14 text-center shadow-card sm:py-16">
          <div className="mb-6 flex items-center justify-center -space-x-2">
            <div className="-rotate-12 inline-flex items-center justify-center rounded-2xl border border-border-button-default bg-background-primary-default p-2.5 shadow-md ring-2 ring-background-primary-default">
              <PdfGlyph />
            </div>
            <div className="-translate-y-2 rotate-3 inline-flex items-center justify-center rounded-2xl border border-border-button-default bg-background-primary-default p-2.5 shadow-md ring-2 ring-background-primary-default">
              <YouTubeGlyph />
            </div>
            <div className="translate-y-0.5 -rotate-6 inline-flex items-center justify-center rounded-2xl border border-border-button-default bg-background-primary-default p-2.5 shadow-md ring-2 ring-background-primary-default">
              <WordGlyph />
            </div>
            <div className="rotate-12 inline-flex items-center justify-center rounded-2xl border border-border-button-default bg-background-primary-default p-2.5 shadow-md ring-2 ring-background-primary-default">
              <ExcelGlyph />
            </div>
          </div>

          <h2 className="font-display text-title-1-semibold tracking-[-0.02em] text-text-primary">
            Start your first workspace
          </h2>
          <p className="mt-2 max-w-md text-body-regular text-text-secondary">
            Drop in PDFs, Word docs, videos, or links to ask questions and
            create study tools.
          </p>
          <div className="mt-6">
            <GlossyPrimaryButton onClick={() => setCreateOpen(true)}>
              Create workspace
            </GlossyPrimaryButton>
          </div>
        </div>
      ) : visibleWorkspaces.length === 0 ? (
        <EmptyState
          icon={Search01Icon}
          title="No workspaces found"
          description={`No workspaces matched "${searchQuery}".`}
          action={
            <div className="flex flex-wrap items-center justify-center gap-2">
              <Button
                variant="secondary"
                onClick={() => {
                  setSearchQuery("");
                  searchInputRef.current?.focus();
                }}
              >
                Clear search
              </Button>
              <GlossyPrimaryButton onClick={() => setCreateOpen(true)}>
                New workspace
              </GlossyPrimaryButton>
            </div>
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
          {visibleWorkspaces.map((ws) => (
            <WorkspaceCard
              key={ws.id}
              workspace={ws}
              onEdit={() => setEditTarget(ws)}
              onDelete={() => setDeleteTarget(ws)}
            />
          ))}
        </div>
      )}

      <CreateWorkspaceModal isOpen={createOpen} onOpenChange={setCreateOpen} />
      <EditWorkspaceModal
        workspace={editTarget}
        isOpen={editTarget !== null}
        onOpenChange={(open) => {
          if (!open) setEditTarget(null);
        }}
      />
      <ConfirmDeleteModal
        isOpen={deleteTarget !== null}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
        title={`Delete ${deleteTarget?.title ?? "workspace"}`}
        description="This permanently removes the workspace, its sources, conversations, and artifacts."
        confirmLabel="Delete workspace"
        pendingLabel="Deleting…"
        onConfirm={confirmDelete}
      />
    </div>
  );
}
