"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Add01Icon,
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
import { authClient } from "@/lib/auth-client";
import { useDeleteWorkspace, useWorkspaces } from "@/hooks/use-workspaces";
import { Chip } from "@/components/base/badges/chip";
import { Button } from "@/components/base/buttons/button";
import {
  Dropdown,
  DropdownDivider,
  DropdownItem,
  DropdownPopover,
  DropdownTrigger,
} from "@/components/base/dropdown/dropdown";
import {
  SegmentedControl,
  SegmentedControlItem,
} from "@/components/base/segmented-control/segmented-control";
import { toast } from "@/components/base/toast/toast";
import { ConfirmDeleteModal } from "@/components/flux/shared/confirm-delete-modal";
import { EmptyState } from "@/components/flux/shared/state-cards";
import { useDashboardSearch } from "@/components/flux/shell/dashboard-search-context";
import { CreateWorkspaceModal } from "@/components/flux/workspaces/create-workspace-modal";
import { EditWorkspaceModal } from "@/components/flux/workspaces/edit-workspace-modal";

const MODEL_LABELS: Record<string, string> = {
  "gpt-5.4-mini": "GPT-5.4 mini",
  "gpt-5.4-nano": "GPT-5.4 nano",
};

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

  const modelLabel = workspace.defaultModel
    ? MODEL_LABELS[workspace.defaultModel] ?? workspace.defaultModel
    : null;

  return (
    <article className="group relative flex flex-col justify-between gap-6 rounded-3xl border border-border-button-default bg-background-primary-default p-5 shadow-card transition-colors duration-150 hover:border-border-button-hover hover:bg-background-primary-hover">
      <div className="flex flex-col gap-4">
        <div className="flex items-start justify-between gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-2lg bg-accent-50 text-accent-600">
            <Folder01Icon
              className="col-start-1 row-start-1 size-5 group-hover:opacity-0 group-focus-within:opacity-0 motion-safe:transition-opacity motion-safe:duration-100"
              aria-hidden
            />
            <FolderOpenIcon
              className="col-start-1 row-start-1 size-5 opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 motion-safe:transition-opacity motion-safe:duration-100"
              aria-hidden
            />
          </span>

          <div className="relative z-20">
            <Dropdown isOpen={menuOpen} onOpenChange={setMenuOpen}>
              <DropdownTrigger
                aria-label={`Options for ${workspace.title}`}
                className="flex size-8 items-center justify-center rounded-lg text-foreground-icon-tertiary transition-colors hover:bg-background-secondary-hover hover:text-foreground-icon-primary"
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
          <h2 className="truncate text-headline-medium text-text-primary">
            <Link
              href={`/workspace/${workspace.id}`}
              className="outline-none after:absolute after:inset-0 after:z-10 after:rounded-3xl focus-visible:after:ring-2 focus-visible:after:ring-border-focus-ring"
            >
              {workspace.title}
            </Link>
          </h2>
          <p className="line-clamp-2 min-h-[2.5rem] text-body-regular text-text-secondary">
            {workspace.description || "No description provided."}
          </p>
        </div>
      </div>

      <div className="flex items-center justify-between gap-2 pt-1">
        <span className="text-caption-1-medium text-text-tertiary">
          {new Date(workspace.createdAt).toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
          })}
        </span>
        {modelLabel ? (
          <Chip variant="subtle" color="neutral">
            {modelLabel}
          </Chip>
        ) : (
          <span className="inline-flex items-center gap-1 text-caption-1-semibold text-text-secondary transition-colors group-hover:text-text-primary">
            Open
            <ArrowRight02Icon className="size-3.5" aria-hidden />
          </span>
        )}
      </div>
    </article>
  );
}

export function DashboardClient({
  initialWorkspaces,
}: {
  initialWorkspaces: Workspace[];
}) {
  const { data: workspaces } = useWorkspaces(initialWorkspaces);
  const deleteWorkspace = useDeleteWorkspace();
  const { data: session } = authClient.useSession();

  const { searchQuery, setSearchQuery } = useDashboardSearch();
  const [sortBy, setSortBy] = React.useState<"recent" | "name">("recent");
  const [createOpen, setCreateOpen] = React.useState(false);
  const [editTarget, setEditTarget] = React.useState<Workspace | null>(null);
  const [deleteTarget, setDeleteTarget] = React.useState<Workspace | null>(
    null,
  );

  const firstName = session?.user?.name ? session.user.name.split(" ")[0] : "";

  const greetingPrefix = React.useMemo(() => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 17) return "Good afternoon";
    return "Good evening";
  }, []);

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

    const sorted = [...filtered];
    if (sortBy === "name") {
      sorted.sort((a, b) => a.title.localeCompare(b.title));
    } else {
      sorted.sort(
        (a, b) =>
          new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
      );
    }
    return sorted;
  }, [workspaces, searchQuery, sortBy]);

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
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-6 sm:px-6 sm:py-8">
      {/* Header */}
      <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-1">
          <h1 className="text-title-1-medium text-text-primary">
            {greetingPrefix}
            {firstName ? `, ${firstName}` : ""}
          </h1>
          {totalCount > 0 ? (
            <p className="text-body-regular text-text-secondary">
              {searchQuery.trim()
                ? `Showing ${visibleWorkspaces.length} of ${totalCount} workspace${totalCount === 1 ? "" : "s"}`
                : `${totalCount} workspace${totalCount === 1 ? "" : "s"}`}
            </p>
          ) : null}
        </div>

        <Button
          leadingIcon={Add01Icon}
          onClick={() => setCreateOpen(true)}
          className="self-start sm:self-auto"
        >
          New workspace
        </Button>
      </header>

      {/* Sort Toolbar */}
      {totalCount > 0 ? (
        <div className="flex items-center justify-end">
          <SegmentedControl
            aria-label="Sort workspaces"
            selectedKeys={[sortBy]}
            onSelectionChange={(keys) => {
              const next = [...(keys as Set<string>)][0];
              if (next === "recent" || next === "name") setSortBy(next);
            }}
          >
            <SegmentedControlItem id="recent">Recent</SegmentedControlItem>
            <SegmentedControlItem id="name">Name</SegmentedControlItem>
          </SegmentedControl>
        </div>
      ) : null}

      {/* Content */}
      {totalCount === 0 ? (
        <EmptyState
          icon={FolderAddIcon}
          title="No workspaces yet"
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
              <Button variant="secondary" onClick={() => setSearchQuery("")}>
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
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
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
