"use client";

import * as React from "react";
import Link from "next/link";
import {
  RiAddLine,
  RiArrowLeftLine,
  RiDeleteBinLine,
  RiExternalLinkLine,
  RiEyeLine,
  RiMoreFill,
  RiPencilLine,
  RiSettings3Line,
  RiSideBarLine,
} from "@remixicon/react";

import { getErrorMessage, type Source } from "@/lib/api";
import { useDeleteSource, useSources } from "@/hooks/use-sources";
import { Button } from "@/components/base/buttons/button";
import {
  Dropdown,
  DropdownDivider,
  DropdownItem,
  DropdownPopover,
  DropdownTrigger,
} from "@/components/base/dropdown/dropdown";
import { SearchField } from "@/components/base/search-field/search-field";
import {
  SegmentedControl,
  SegmentedControlItem,
} from "@/components/base/segmented-control/segmented-control";
import { Spinner } from "@/components/base/spinner/spinner";
import { toast } from "@/components/base/toast/toast";
import { Tooltip, TooltipTrigger } from "@/components/base/tooltip/tooltip";
import { ThemeToggle } from "@/components/application/theme/theme-toggle";
import { FluxLogo } from "@/components/foundations/logo/flux-logo";
import {
  ScrollFade,
  useScrollFade,
} from "@/components/foundations/scroll-fade/scroll-fade";
import { FluxUserMenu } from "@/components/flux/shell/flux-user-menu";
import { ConfirmDeleteModal } from "@/components/flux/shared/confirm-delete-modal";
import { FluxMarkdown } from "@/components/flux/shared/flux-markdown";
import { ErrorState, LoadingState } from "@/components/flux/shared/state-cards";
import { DocxDocumentView } from "@/components/flux/sources/docx-document-view";
import { ExcelTableView } from "@/components/flux/sources/excel-table-view";
import { PptSlideView } from "@/components/flux/sources/ppt-slide-view";
import { RenameSourceModal } from "@/components/flux/sources/rename-source-modal";
import { SourceDetailModal } from "@/components/flux/sources/source-detail-modal";
import {
  SourceTypeIcon,
  getSourceFormat,
} from "@/components/flux/sources/source-meta";
import { YouTubePlayerView } from "@/components/flux/sources/youtube-player-view";
import {
  useWorkspacePanel,
  useWorkspacePreview,
} from "@/components/flux/workspace/workspace-panel-context";
import { cx } from "@/utils/cx";

export interface FluxSourcesPanelProps {
  workspaceId: string;
  onCollapse?: () => void;
  onOpenSettings?: () => void;
  onOpenMemories?: () => void;
}

export function FluxSourcesPanel({
  workspaceId,
  onCollapse,
  onOpenSettings,
  onOpenMemories,
}: FluxSourcesPanelProps) {
  const {
    data: sources,
    isPending,
    isError,
    error,
    refetch,
  } = useSources(workspaceId);
  const deleteSource = useDeleteSource(workspaceId);
  const { previewSource, setPreviewSource } = useWorkspacePreview();
  const { setImportDialogOpen } = useWorkspacePanel();

  const [searchQuery, setSearchQuery] = React.useState("");
  const [detailSource, setDetailSource] = React.useState<Source | null>(null);
  const [renameSource, setRenameSource] = React.useState<Source | null>(null);
  const [deleteTarget, setDeleteTarget] = React.useState<Source | null>(null);
  const [previewMenuOpen, setPreviewMenuOpen] = React.useState(false);

  const [viewMode, setViewMode] = React.useState<"preview" | "text">("preview");
  const [isPdfLoading, setIsPdfLoading] = React.useState(true);

  const listFade = useScrollFade();
  const textFade = useScrollFade();

  const activeSource = React.useMemo(() => {
    if (!previewSource) return null;
    return sources?.find((s) => s.id === previewSource.id) ?? previewSource;
  }, [previewSource, sources]);

  const sourceFormat = React.useMemo(
    () => getSourceFormat(activeSource),
    [activeSource],
  );

  const hasTwoViews =
    sourceFormat === "pdf" ||
    sourceFormat === "xlsx" ||
    sourceFormat === "pptx" ||
    sourceFormat === "docx";

  const previewLabel =
    sourceFormat === "pdf"
      ? "PDF"
      : sourceFormat === "xlsx"
        ? "Table"
        : sourceFormat === "pptx"
          ? "Slides"
          : sourceFormat === "docx"
            ? "Document"
            : "Preview";

  React.useEffect(() => {
    if (activeSource) {
      setIsPdfLoading(true);
      const fmt = getSourceFormat(activeSource);
      setViewMode(
        ["pdf", "xlsx", "pptx", "docx"].includes(fmt) ? "preview" : "text",
      );
      textFade.reset();
    }
  }, [activeSource?.id, activeSource?.type, textFade]);

  const filteredSources = React.useMemo(() => {
    if (!sources) return [];
    if (!searchQuery.trim()) return sources;
    const q = searchQuery.toLowerCase();
    return sources.filter(
      (s) =>
        s.title.toLowerCase().includes(q) ||
        (s.url && s.url.toLowerCase().includes(q)),
    );
  }, [sources, searchQuery]);

  async function confirmDelete() {
    if (!deleteTarget) return;
    try {
      await deleteSource.mutateAsync(deleteTarget.id);
      toast.success("Source deleted", {
        description: `"${deleteTarget.title}" was removed.`,
      });
      if (previewSource?.id === deleteTarget.id) {
        setPreviewSource(null);
      }
      setDeleteTarget(null);
    } catch (deleteError) {
      toast.error("Could not delete source", {
        description: getErrorMessage(deleteError),
      });
    }
  }

  return (
    <div className="flex h-full min-h-0 flex-col p-3">
      {activeSource ? (
        <>
          {/* Source Preview Header */}
          <div className="flex shrink-0 items-center justify-between gap-2 pb-2.5">
            <div className="flex min-w-0 flex-1 items-center gap-1.5">
              <Button
                variant="ghost"
                size="xs"
                leadingIcon={RiArrowLeftLine}
                onClick={() => setPreviewSource(null)}
                aria-label="Back to sources"
              >
                Sources
              </Button>
              <span
                aria-hidden
                className="text-caption-1-regular text-text-tertiary select-none"
              >
                /
              </span>
              <div className="flex min-w-0 items-center gap-1.5">
                <SourceTypeIcon source={activeSource} className="size-4" />
                <span
                  className="truncate text-body-2-semibold text-text-primary"
                  title={activeSource.title}
                >
                  {activeSource.title}
                </span>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-1">
              {activeSource.url && !activeSource.metadata?.storageKey ? (
                <a
                  href={activeSource.url}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Open original link"
                  title="Open link"
                  className="flex size-7 items-center justify-center rounded-md text-foreground-icon-secondary transition-colors hover:bg-background-secondary-hover hover:text-foreground-icon-primary"
                >
                  <RiExternalLinkLine className="size-4" aria-hidden />
                </a>
              ) : activeSource.metadata?.storageKey ? (
                <a
                  href={`/api/sources/${activeSource.id}/file`}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Open file in new tab"
                  title="Open file"
                  className="flex size-7 items-center justify-center rounded-md text-foreground-icon-secondary transition-colors hover:bg-background-secondary-hover hover:text-foreground-icon-primary"
                >
                  <RiExternalLinkLine className="size-4" aria-hidden />
                </a>
              ) : null}

              <Dropdown
                isOpen={previewMenuOpen}
                onOpenChange={setPreviewMenuOpen}
              >
                <DropdownTrigger
                  aria-label={`Options for ${activeSource.title}`}
                  className="flex size-7 items-center justify-center rounded-md text-foreground-icon-secondary transition-colors hover:bg-background-secondary-hover hover:text-foreground-icon-primary"
                >
                  <RiMoreFill className="size-4" aria-hidden />
                </DropdownTrigger>
                <DropdownPopover
                  aria-label="Source actions"
                  placement="bottom end"
                  variant="compact"
                  className="w-40"
                >
                  <DropdownItem
                    onSelect={() => {
                      setPreviewMenuOpen(false);
                      setDetailSource(activeSource);
                    }}
                  >
                    <RiEyeLine className="size-4 shrink-0" aria-hidden />
                    <span>View details</span>
                  </DropdownItem>
                  <DropdownItem
                    onSelect={() => {
                      setPreviewMenuOpen(false);
                      setRenameSource(activeSource);
                    }}
                  >
                    <RiPencilLine className="size-4 shrink-0" aria-hidden />
                    <span>Rename</span>
                  </DropdownItem>
                  <DropdownDivider />
                  <DropdownItem
                    className="text-text-error-primary"
                    onSelect={() => {
                      setPreviewMenuOpen(false);
                      setDeleteTarget(activeSource);
                    }}
                  >
                    <RiDeleteBinLine className="size-4 shrink-0" aria-hidden />
                    <span>Delete</span>
                  </DropdownItem>
                </DropdownPopover>
              </Dropdown>
            </div>
          </div>

          {hasTwoViews && activeSource.content ? (
            <div className="flex shrink-0 items-center justify-between border-y border-separator-border py-2">
              <span className="text-caption-1-medium text-text-tertiary">
                View as
              </span>
              <SegmentedControl
                aria-label="Source view format"
                selectedKeys={[viewMode]}
                onSelectionChange={(keys) => {
                  const next = [...(keys as Set<string>)][0];
                  if (next === "preview" || next === "text") {
                    setViewMode(next);
                  }
                }}
              >
                <SegmentedControlItem id="text">Text</SegmentedControlItem>
                <SegmentedControlItem id="preview">
                  {previewLabel}
                </SegmentedControlItem>
              </SegmentedControl>
            </div>
          ) : null}

          <div
            className={cx(
              "-mx-3 mt-1 min-h-0 flex-1",
              activeSource.type === "YOUTUBE" ||
                (viewMode === "preview" &&
                  (sourceFormat === "xlsx" || sourceFormat === "pptx"))
                ? "flex flex-col overflow-hidden"
                : "relative overflow-hidden",
            )}
          >
            {activeSource.type === "YOUTUBE" && activeSource.url ? (
              <YouTubePlayerView
                url={activeSource.url}
                title={activeSource.title}
                content={activeSource.content}
              />
            ) : viewMode === "preview" && sourceFormat === "pdf" ? (
              <div className="relative h-full w-full bg-background-primary-default">
                {isPdfLoading ? (
                  <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-2 bg-background-secondary-default/90 backdrop-blur-xs">
                    <Spinner size="md" />
                    <p className="text-caption-1-medium text-text-secondary">
                      Loading PDF document…
                    </p>
                  </div>
                ) : null}
                <iframe
                  src={`/api/sources/${activeSource.id}/file`}
                  title={activeSource.title}
                  onLoad={() => setIsPdfLoading(false)}
                  className="h-full w-full border-0"
                />
              </div>
            ) : viewMode === "preview" && sourceFormat === "xlsx" ? (
              <ExcelTableView source={activeSource} />
            ) : viewMode === "preview" && sourceFormat === "pptx" ? (
              <PptSlideView source={activeSource} />
            ) : viewMode === "preview" && sourceFormat === "docx" ? (
              <div className="relative h-full">
                <div onScroll={textFade.onScroll} className="h-full overflow-y-auto">
                  <DocxDocumentView source={activeSource} />
                </div>
                <ScrollFade
                  progress={textFade.progress}
                  surfaceClassName="from-background-secondary-default"
                />
              </div>
            ) : (
              <div className="relative h-full">
                <div
                  onScroll={textFade.onScroll}
                  className="h-full overflow-y-auto px-3.5 py-2"
                >
                  {activeSource.url ? (
                    <a
                      href={activeSource.url}
                      target="_blank"
                      rel="noreferrer"
                      className="mb-3 inline-flex max-w-full items-center gap-1.5 font-mono text-caption-1-medium text-accent-600 hover:underline"
                    >
                      <RiExternalLinkLine
                        className="size-3.5 shrink-0"
                        aria-hidden
                      />
                      <span className="truncate">{activeSource.url}</span>
                    </a>
                  ) : null}
                  <FluxMarkdown
                    content={activeSource.content || "*No content available.*"}
                  />
                </div>
                <ScrollFade
                  progress={textFade.progress}
                  surfaceClassName="from-background-secondary-default"
                />
              </div>
            )}
          </div>
        </>
      ) : (
        <>
          {/* Single clean header row matching chat-starter */}
          {onCollapse ? (
            <div className="flex shrink-0 items-center justify-between px-1 pb-2">
              <Link
                href="/dashboard"
                aria-label="Back to workspaces"
                className="inline-flex items-center gap-2 rounded-lg px-1.5 py-1 text-body-medium text-text-primary transition-colors hover:bg-background-secondary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring"
              >
                <FluxLogo className="size-5 shrink-0" />
                <span>Flux</span>
              </Link>

              <TooltipTrigger delay={300}>
                <Button
                  variant="ghost"
                  size="xs"
                  iconOnly
                  leadingIcon={RiSideBarLine}
                  aria-label="Collapse sources panel"
                  onClick={onCollapse}
                  className="size-7 rounded-md"
                />
                <Tooltip placement="right">Collapse sources (⌘B)</Tooltip>
              </TooltipTrigger>
            </div>
          ) : null}

          {/* Primary action row matching chat-starter "+ New chat" */}
          <button
            type="button"
            onClick={() => setImportDialogOpen(true)}
            className="flex h-9 w-full shrink-0 cursor-pointer items-center gap-2 rounded-xl px-2 text-body-2-medium text-text-primary transition-colors hover:bg-background-secondary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring"
          >
            <RiAddLine
              className="size-4 shrink-0 text-foreground-icon-secondary"
              aria-hidden
            />
            <span>Add source</span>
          </button>

          {sources && sources.length > 3 ? (
            <div className="shrink-0 pt-2">
              <SearchField
                size="small"
                aria-label="Filter sources"
                placeholder="Filter sources"
                value={searchQuery}
                onChange={setSearchQuery}
              />
            </div>
          ) : null}

          {/* Scrollable Sources List */}
          <div className="relative mt-2 min-h-0 flex-1">
            <div
              onScroll={listFade.onScroll}
              className="flex h-full flex-col gap-1 overflow-y-auto pb-2"
            >
              <div className="flex items-center justify-between px-2 py-1">
                <span className="text-caption-1-medium text-text-tertiary">
                  Sources
                </span>
                {sources && sources.length > 0 ? (
                  <span className="font-mono text-caption-1-regular text-text-tertiary">
                    {sources.length}
                  </span>
                ) : null}
              </div>

              {isPending ? (
                <LoadingState label="Loading sources" />
              ) : isError ? (
                <div className="p-1">
                  <ErrorState
                    title="Could not load sources"
                    message={getErrorMessage(error)}
                    onRetry={() => refetch()}
                  />
                </div>
              ) : sources.length === 0 ? (
                <p className="px-2 py-2 text-body-2-regular text-text-tertiary">
                  Sources you add show up here.
                </p>
              ) : filteredSources.length === 0 ? (
                <div className="px-2 py-6 text-center">
                  <p className="text-body-2-regular text-text-tertiary">
                    No matches for &ldquo;{searchQuery}&rdquo;
                  </p>
                  <Button
                    variant="ghost"
                    size="xs"
                    className="mt-1.5"
                    onClick={() => setSearchQuery("")}
                  >
                    Clear filter
                  </Button>
                </div>
              ) : (
                <ul className="flex flex-col gap-0.5">
                  {filteredSources.map((source) => (
                    <SourceRow
                      key={source.id}
                      source={source}
                      isSelected={previewSource?.id === source.id}
                      onSelect={() => setPreviewSource(source)}
                      onDetails={() => setDetailSource(source)}
                      onRename={() => setRenameSource(source)}
                      onDelete={() => setDeleteTarget(source)}
                    />
                  ))}
                </ul>
              )}
            </div>
            <ScrollFade
              progress={listFade.progress}
              surfaceClassName="from-background-secondary-default"
            />
          </div>

          {/* Pinned Footer matching chat-starter rail */}
          <div className="mt-auto flex shrink-0 items-center justify-between gap-2 border-t border-separator-border pt-2.5">
            <div className="min-w-0 flex-1">
              <FluxUserMenu variant="sidebar" onMemoriesOpen={onOpenMemories} />
            </div>
            <div className="flex shrink-0 items-center gap-1">
              <ThemeToggle />
              {onOpenSettings ? (
                <TooltipTrigger delay={300}>
                  <Button
                    variant="ghost"
                    size="xs"
                    iconOnly
                    leadingIcon={RiSettings3Line}
                    aria-label="Workspace settings"
                    onClick={onOpenSettings}
                    className="size-7 rounded-md"
                  />
                  <Tooltip placement="top">Workspace settings</Tooltip>
                </TooltipTrigger>
              ) : null}
            </div>
          </div>
        </>
      )}

      <SourceDetailModal
        source={detailSource}
        onClose={() => setDetailSource(null)}
        onRename={(src) => {
          setDetailSource(null);
          setRenameSource(src);
        }}
      />
      <RenameSourceModal
        workspaceId={workspaceId}
        source={renameSource}
        onClose={() => setRenameSource(null)}
      />
      <ConfirmDeleteModal
        isOpen={deleteTarget !== null}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
        title={`Delete ${deleteTarget?.title ?? "source"}`}
        confirmLabel="Delete source"
        pendingLabel="Deleting…"
        isPending={deleteSource.isPending}
        onConfirm={confirmDelete}
      />
    </div>
  );
}

function SourceRow({
  source,
  isSelected,
  onSelect,
  onDetails,
  onRename,
  onDelete,
}: {
  source: Source;
  isSelected: boolean;
  onSelect: () => void;
  onDetails: () => void;
  onRename: () => void;
  onDelete: () => void;
}) {
  const [menuOpen, setMenuOpen] = React.useState(false);
  const isProcessing =
    source.status === "PENDING" || source.status === "PROCESSING";

  return (
    <li>
      <div
        className={cx(
          "group flex h-8.5 items-center gap-2 rounded-xl px-2 transition-colors",
          isSelected
            ? "bg-background-primary-default shadow-2xs"
            : "hover:bg-background-secondary-hover",
        )}
      >
        <button
          type="button"
          onClick={onSelect}
          className="flex min-w-0 flex-1 cursor-pointer items-center gap-2 rounded-lg text-start focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring"
        >
          <SourceTypeIcon source={source} className="size-4 shrink-0" />
          <span className="min-w-0 flex-1 truncate text-body-2-regular text-text-primary">
            {source.title}
          </span>
          {isProcessing ? <Spinner size="xs" className="shrink-0" /> : null}
        </button>

        <Dropdown isOpen={menuOpen} onOpenChange={setMenuOpen}>
          <DropdownTrigger
            aria-label={`Options for ${source.title}`}
            className="flex size-6 shrink-0 items-center justify-center rounded-md text-foreground-icon-tertiary opacity-0 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100 hover:bg-background-primary-default hover:text-foreground-icon-primary data-[pressed]:opacity-100"
          >
            <RiMoreFill className="size-3.5" aria-hidden />
          </DropdownTrigger>

          <DropdownPopover
            aria-label="Source actions"
            placement="bottom end"
            variant="compact"
            className="w-40"
          >
            <DropdownItem
              onSelect={() => {
                setMenuOpen(false);
                onDetails();
              }}
            >
              <RiEyeLine className="size-4 shrink-0" aria-hidden />
              <span>View details</span>
            </DropdownItem>
            <DropdownItem
              onSelect={() => {
                setMenuOpen(false);
                onRename();
              }}
            >
              <RiPencilLine className="size-4 shrink-0" aria-hidden />
              <span>Rename</span>
            </DropdownItem>
            <DropdownDivider />
            <DropdownItem
              className="text-text-error-primary"
              onSelect={() => {
                setMenuOpen(false);
                onDelete();
              }}
            >
              <RiDeleteBinLine className="size-4 shrink-0" aria-hidden />
              <span>Delete</span>
            </DropdownItem>
          </DropdownPopover>
        </Dropdown>
      </div>
    </li>
  );
}
