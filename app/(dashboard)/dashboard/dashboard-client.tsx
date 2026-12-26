"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Add01Icon,
  ArrowRight01Icon,
  ArrowRight02Icon,
  Delete02Icon,
  Edit02Icon,
  Folder01Icon,
  FolderOpenIcon,
  FolderAddIcon,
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

const subscribe = () => () => {};

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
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

  return (
    <article className="group relative flex min-h-44 flex-col justify-between gap-6 rounded-3xl border border-text-white/15 bg-accent-800 p-4 text-text-white shadow-sm sm:min-h-48 sm:p-5">
      <Image
        src="/workspace-card-bg.jpg"
        alt=""
        fill
        sizes="(min-width: 1152px) 352px, (min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
        className="pointer-events-none rounded-3xl object-cover"
      />
      <div className="flex flex-col gap-4">
        <div className="relative flex items-start justify-between gap-3">
          <span className="grid size-8 shrink-0 place-items-center">
            <Folder01Icon
              className="col-start-1 row-start-1 size-7 group-hover:opacity-0 group-focus-within:opacity-0 motion-safe:transition-opacity motion-safe:duration-100"
              aria-hidden
            />
            <FolderOpenIcon
              className="col-start-1 row-start-1 size-7 opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 motion-safe:transition-opacity motion-safe:duration-100"
              aria-hidden
            />
          </span>

          <div className="relative z-20">
            <Dropdown isOpen={menuOpen} onOpenChange={setMenuOpen}>
              <DropdownTrigger
                aria-label={`Options for ${workspace.title}`}
                className="flex size-8 items-center justify-center rounded-lg text-text-white/80 transition-colors hover:bg-text-white/15 hover:text-text-white"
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
          <h2 className="truncate text-lg font-semibold tracking-tight text-text-white">
            <Link
              href={`/workspace/${workspace.id}`}
              className="outline-none after:absolute after:inset-0 after:z-10 after:rounded-3xl focus-visible:after:ring-2 focus-visible:after:ring-border-focus-ring"
            >
              <span className="relative">{workspace.title}</span>
            </Link>
          </h2>
          <p className="relative line-clamp-2 text-body-2-regular text-text-white/85">
            {workspace.description || "No description provided."}
          </p>
        </div>
      </div>

      <div className="relative flex items-center justify-between gap-2 text-caption-1-medium">
        <time dateTime={workspace.createdAt} className="text-text-white/75">
          {new Date(workspace.createdAt).toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
            timeZone: "UTC",
          })}
        </time>
        <span aria-hidden className="inline-flex items-center gap-1 text-text-white">
          Open
          <ArrowRight01Icon className="size-3.5 rtl:rotate-180" />
        </span>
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
  const [createOpen, setCreateOpen] = React.useState(false);
  const [editTarget, setEditTarget] = React.useState<Workspace | null>(null);
  const [deleteTarget, setDeleteTarget] = React.useState<Workspace | null>(
    null,
  );

  const greeting = React.useSyncExternalStore(subscribe, getGreeting, () => "Welcome back");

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

    return [...filtered].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  }, [workspaces, searchQuery]);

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

  const totalCount = workspaces?.length ?? 0;

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 pt-8 pb-8 sm:gap-8 sm:px-6 sm:pt-12 md:px-8 md:pt-16">
      <header className="flex flex-col gap-2">
        <h1 className="text-2xl font-semibold tracking-tight text-text-primary sm:text-3xl md:text-4xl">
          {greeting}
          {firstName && <>, <span className="text-text-accent">{firstName}</span></>}
        </h1>
        {totalCount > 0 && (
          <p className="text-body-regular text-text-secondary">
            {searchQuery.trim()
              ? `Showing ${visibleWorkspaces.length} of ${totalCount} workspace${totalCount === 1 ? "" : "s"}`
              : `${totalCount} workspace${totalCount === 1 ? "" : "s"}`}
          </p>
        )}
      </header>

      {totalCount === 0 ? (
        <EmptyState
          icon={FolderAddIcon}
          title="Your desk is clear"
          description="Create your first workspace to organize sources, chat with your documents, and generate study artifacts."
          action={
            <Button
              leadingIcon={Add01Icon}
              onClick={() => setCreateOpen(true)}
            >
              Create workspace
            </Button>
          }
        />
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
              <Button
                leadingIcon={Add01Icon}
                onClick={() => setCreateOpen(true)}
              >
                New workspace
              </Button>
            </div>
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
          {!searchQuery.trim() && (
            <button
              type="button"
              onClick={() => setCreateOpen(true)}
              className="group flex min-h-44 cursor-pointer flex-col items-start justify-between rounded-3xl border-2 border-dashed border-border-button-hover bg-background-full/65 p-4 text-start shadow-sm transition-colors hover:border-text-secondary hover:bg-background-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring sm:min-h-48 sm:p-5"
            >
              <span className="grid size-10 place-items-center rounded-2xl border border-border-button-hover bg-background-secondary-default text-foreground-icon-primary shadow-xs sm:size-11">
                <Add01Icon className="size-5" strokeWidth={2.2} />
              </span>
              <span className="text-lg font-semibold tracking-tight text-text-primary">New Workspace</span>
            </button>
          )}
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

      {/* Modals */}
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
