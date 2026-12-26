"use client";

import * as React from "react";
import {
  RiAddLine,
  RiArrowLeftLine,
  RiDeleteBinLine,
  RiExpandDiagonalLine,
  RiEyeLine,
  RiMoreFill,
  RiPencilLine,
  RiSideBarLine,
} from "@remixicon/react";

import {
  getErrorMessage,
  type ArtifactType,
  type LearningArtifact,
} from "@/lib/api";
import {
  useArtifact,
  useArtifacts,
  useDeleteArtifact,
} from "@/hooks/use-artifacts";
import { Button } from "@/components/base/buttons/button";
import {
  Dropdown,
  DropdownDivider,
  DropdownItem,
  DropdownPopover,
  DropdownTrigger,
} from "@/components/base/dropdown/dropdown";
import { Spinner } from "@/components/base/spinner/spinner";
import { toast } from "@/components/base/toast/toast";
import { Tooltip, TooltipTrigger } from "@/components/base/tooltip/tooltip";
import {
  ScrollFade,
  useScrollFade,
} from "@/components/foundations/scroll-fade/scroll-fade";
import { ArtifactConfigModal } from "@/components/flux/artifacts/artifact-config-modal";
import { ArtifactDetailModal } from "@/components/flux/artifacts/artifact-detail-modal";
import { ArtifactFullscreenModal } from "@/components/flux/artifacts/artifact-fullscreen-modal";
import {
  ARTIFACT_TYPE_DESCRIPTIONS,
  ARTIFACT_TYPE_ICONS,
  ARTIFACT_TYPE_LABELS,
  ARTIFACT_TYPE_ORDER,
  ArtifactTypeIcon,
  cleanArtifactTitle,
} from "@/components/flux/artifacts/artifact-meta";
import { ArtifactViewer } from "@/components/flux/artifacts/artifact-viewers";
import { RenameArtifactModal } from "@/components/flux/artifacts/rename-artifact-modal";
import { ConfirmDeleteModal } from "@/components/flux/shared/confirm-delete-modal";
import { ErrorState, LoadingState } from "@/components/flux/shared/state-cards";
import { useWorkspacePreview } from "@/components/flux/workspace/workspace-panel-context";
import { cx } from "@/utils/cx";

export interface FluxArtifactsPanelProps {
  workspaceId: string;
  onClose?: () => void;
  onPreviewArtifact?: (id: string) => void;
}

export function FluxArtifactsPanel({
  workspaceId,
  onClose,
  onPreviewArtifact,
}: FluxArtifactsPanelProps) {
  const {
    data: artifacts,
    isPending,
    isError,
    error,
    refetch,
  } = useArtifacts(workspaceId);
  const deleteArtifact = useDeleteArtifact(workspaceId);

  const {
    previewArtifactId,
    setPreviewArtifactId,
    previewExpanded,
    setPreviewExpanded,
  } = useWorkspacePreview();

  const [activeType, setActiveType] = React.useState<ArtifactType | null>(null);
  const [createMenuOpen, setCreateMenuOpen] = React.useState(false);
  const [detailTarget, setDetailTarget] =
    React.useState<LearningArtifact | null>(null);
  const [renameTarget, setRenameTarget] =
    React.useState<LearningArtifact | null>(null);
  const [deleteTarget, setDeleteTarget] =
    React.useState<LearningArtifact | null>(null);
  const [previewMenuOpen, setPreviewMenuOpen] = React.useState(false);

  const listFade = useScrollFade();
  const viewerFade = useScrollFade();

  const detail = useArtifact(workspaceId, previewArtifactId ?? "");
  const { data: singleArtifact, isPending: isSinglePending } = detail;

  const activeArtifact = React.useMemo(() => {
    if (!previewArtifactId) return null;
    return (
      singleArtifact ??
      artifacts?.find((a) => a.id === previewArtifactId) ??
      null
    );
  }, [previewArtifactId, singleArtifact, artifacts]);

  React.useEffect(() => {
    viewerFade.reset();
  }, [previewArtifactId, viewerFade]);

  async function confirmDelete() {
    if (!deleteTarget) return;
    try {
      await deleteArtifact.mutateAsync(deleteTarget.id);
      toast.success("Artifact deleted", {
        description: `"${cleanArtifactTitle(deleteTarget.title)}" was removed.`,
      });
      if (previewArtifactId === deleteTarget.id) {
        setPreviewArtifactId(null);
      }
      setDeleteTarget(null);
    } catch (deleteError) {
      toast.error("Could not delete artifact", {
        description: getErrorMessage(deleteError),
      });
    }
  }

  return (
    <div className="flex h-full min-h-0 flex-col p-3">
      {activeArtifact ? (
        <>
          {/* Preview Header */}
          <div className="flex shrink-0 items-center justify-between gap-2 pb-2.5">
            <div className="flex min-w-0 flex-1 items-center gap-1.5">
              <Button
                variant="ghost"
                size="xs"
                leadingIcon={RiArrowLeftLine}
                onClick={() => setPreviewArtifactId(null)}
                aria-label="Back to artifacts"
              >
                Artifacts
              </Button>
              <span
                aria-hidden
                className="text-caption-1-regular text-text-tertiary select-none"
              >
                /
              </span>
              <div className="flex min-w-0 items-center gap-1.5">
                <ArtifactTypeIcon
                  type={activeArtifact.type}
                  className="size-4 shrink-0"
                />
                <span
                  className="truncate text-body-2-semibold text-text-primary"
                  title={cleanArtifactTitle(activeArtifact.title)}
                >
                  {cleanArtifactTitle(activeArtifact.title)}
                </span>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-1">
              <TooltipTrigger delay={300}>
                <Button
                  variant="ghost"
                  size="xs"
                  iconOnly
                  leadingIcon={RiExpandDiagonalLine}
                  aria-label="View full screen"
                  onClick={() => setPreviewExpanded(true)}
                  className="size-7 rounded-md"
                />
                <Tooltip placement="bottom">View full screen (⌘E)</Tooltip>
              </TooltipTrigger>

              <Dropdown
                isOpen={previewMenuOpen}
                onOpenChange={setPreviewMenuOpen}
              >
                <DropdownTrigger
                  aria-label={`Options for ${activeArtifact.title}`}
                  className="flex size-7 items-center justify-center rounded-md text-foreground-icon-secondary transition-colors hover:bg-background-secondary-hover hover:text-foreground-icon-primary"
                >
                  <RiMoreFill className="size-4" aria-hidden />
                </DropdownTrigger>
                <DropdownPopover
                  aria-label="Artifact options"
                  placement="bottom end"
                  variant="compact"
                  className="w-36 rounded-xl"
                >
                  <DropdownItem
                    onSelect={() => {
                      setPreviewMenuOpen(false);
                      setDetailTarget(activeArtifact);
                    }}
                  >
                    <RiEyeLine className="size-4 shrink-0" aria-hidden />
                    <span>View details</span>
                  </DropdownItem>
                  <DropdownItem
                    onSelect={() => {
                      setPreviewMenuOpen(false);
                      setRenameTarget(activeArtifact);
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
                      setDeleteTarget(activeArtifact);
                    }}
                  >
                    <RiDeleteBinLine className="size-4 shrink-0" aria-hidden />
                    <span>Delete</span>
                  </DropdownItem>
                </DropdownPopover>
              </Dropdown>

              {onClose ? (
                <TooltipTrigger delay={300}>
                  <Button
                    variant="ghost"
                    size="xs"
                    iconOnly
                    leadingIcon={RiSideBarLine}
                    aria-label="Collapse artifacts panel"
                    onClick={onClose}
                    className="size-7 rounded-md"
                  />
                  <Tooltip placement="left">Collapse panel (⌘J)</Tooltip>
                </TooltipTrigger>
              ) : null}
            </div>
          </div>

          <div className="relative -mx-3 min-h-0 flex-1 border-t border-separator-border">
            <div
              onScroll={viewerFade.onScroll}
              className="h-full overflow-y-auto p-3.5"
            >
              {activeArtifact.status === "PENDING" ||
              activeArtifact.status === "PROCESSING" ? (
                <div
                  role="status"
                  className="flex min-h-[200px] flex-col items-center justify-center gap-3 text-center"
                >
                  <Spinner size="md" />
                  <p className="text-body-2-medium text-text-secondary">
                    Generating{" "}
                    {ARTIFACT_TYPE_LABELS[activeArtifact.type].toLowerCase()}…
                  </p>
                </div>
              ) : activeArtifact.status === "FAILED" ? (
                <div
                  role="alert"
                  className="rounded-2xl border border-border-error-default bg-background-tertiary-error p-4 text-center"
                >
                  <h3 className="text-body-2-semibold text-text-error-primary">
                    Generation failed
                  </h3>
                  <p className="mt-1 text-caption-1-regular text-text-secondary">
                    {activeArtifact.metadata?.processingError ||
                      "There was an error creating this artifact. You may need to try again with different sources."}
                  </p>
                </div>
              ) : isSinglePending ? (
                <LoadingState label="Opening artifact" />
              ) : detail.isError && !activeArtifact.content ? (
                <ErrorState
                  title="Could not open artifact"
                  message={getErrorMessage(detail.error)}
                  onRetry={() => detail.refetch()}
                />
              ) : (
                <ArtifactViewer artifact={activeArtifact} />
              )}
            </div>
            <ScrollFade
              progress={viewerFade.progress}
              surfaceClassName="from-background-secondary-default"
            />
          </div>
        </>
      ) : previewArtifactId && isSinglePending ? (
        <>
          <div className="flex shrink-0 items-center justify-between gap-2 pb-2.5">
            <Button
              variant="ghost"
              size="xs"
              leadingIcon={RiArrowLeftLine}
              onClick={() => setPreviewArtifactId(null)}
            >
              Artifacts
            </Button>
          </div>
          <div className="flex flex-1 items-center justify-center p-4">
            <LoadingState label="Loading artifact…" />
          </div>
        </>
      ) : (
        <>
          {/* Top action bar matching chat-starter right rail ("+ New chat") */}
          <div className="flex shrink-0 items-center justify-between gap-1">
            <Dropdown isOpen={createMenuOpen} onOpenChange={setCreateMenuOpen}>
              <DropdownTrigger
                aria-label="New artifact"
                className="flex h-9 min-w-0 flex-1 cursor-pointer items-center gap-2 rounded-xl px-2 text-body-2-medium text-text-primary transition-colors hover:bg-background-secondary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring"
              >
                <RiAddLine
                  className="size-4 shrink-0 text-foreground-icon-secondary"
                  aria-hidden
                />
                <span>New artifact</span>
              </DropdownTrigger>

              <DropdownPopover
                aria-label="Create artifact"
                placement="bottom start"
                variant="compact"
                className="w-56"
              >
                {ARTIFACT_TYPE_ORDER.map((type) => {
                  const Icon = ARTIFACT_TYPE_ICONS[type];
                  return (
                    <DropdownItem
                      key={type}
                      onSelect={() => {
                        setCreateMenuOpen(false);
                        setActiveType(type);
                      }}
                    >
                      <Icon
                        className="size-4 shrink-0 text-foreground-icon-secondary"
                        aria-hidden
                      />
                      <span className="min-w-0 flex-1 truncate">
                        {ARTIFACT_TYPE_LABELS[type]}
                      </span>
                    </DropdownItem>
                  );
                })}
              </DropdownPopover>
            </Dropdown>

            {onClose ? (
              <TooltipTrigger delay={300}>
                <Button
                  variant="ghost"
                  size="xs"
                  iconOnly
                  leadingIcon={RiSideBarLine}
                  aria-label="Collapse artifacts panel"
                  onClick={onClose}
                  className="size-7 shrink-0 rounded-md"
                />
                <Tooltip placement="left">Collapse panel (⌘J)</Tooltip>
              </TooltipTrigger>
            ) : null}
          </div>

          <div className="relative mt-2 min-h-0 flex-1">
            <div
              onScroll={listFade.onScroll}
              className="flex h-full flex-col gap-3 overflow-y-auto hide-scrollbar pb-3"
            >
              <div className="grid grid-cols-2 gap-1.5">
                {ARTIFACT_TYPE_ORDER.map((type) => {
                  const Icon = ARTIFACT_TYPE_ICONS[type];
                  return (
                    <TooltipTrigger key={type} delay={450}>
                      <Button
                        variant="ghost"
                        size="xs"
                        leadingIcon={Icon}
                        onClick={() => setActiveType(type)}
                        className="h-9 justify-start gap-1.5 rounded-lg border border-border-button-default px-2 text-caption-1-medium text-text-primary hover:border-border-button-hover"
                      >
                        {type === "TAKEAWAYS" ? "Takeaways" : ARTIFACT_TYPE_LABELS[type]}
                      </Button>
                      <Tooltip placement="top">
                        {ARTIFACT_TYPE_DESCRIPTIONS[type]}
                      </Tooltip>
                    </TooltipTrigger>
                  );
                })}
              </div>

              {/* Generated Artifacts matching chat-starter "Recent" list */}
              <div className="flex flex-col gap-1">
                <div className="flex items-center justify-between px-2 py-1">
                  <span className="text-caption-1-medium text-text-tertiary">
                    Artifacts
                  </span>
                  {artifacts && artifacts.length > 0 ? (
                    <span className="font-mono text-caption-1-regular text-text-tertiary">
                      {artifacts.length}
                    </span>
                  ) : null}
                </div>

                {isPending ? (
                  <LoadingState label="Loading artifacts" />
                ) : isError ? (
                  <ErrorState
                    title="Could not load artifacts"
                    message={getErrorMessage(error)}
                    onRetry={() => refetch()}
                  />
                ) : artifacts && artifacts.length > 0 ? (
                  <ul className="flex flex-col gap-0.5">
                    {artifacts.map((artifact) => (
                      <ArtifactRow
                        key={artifact.id}
                        artifact={artifact}
                        isSelected={previewArtifactId === artifact.id}
                        onSelect={() => {
                          setPreviewArtifactId(artifact.id);
                          onPreviewArtifact?.(artifact.id);
                        }}
                        onRename={() => setRenameTarget(artifact)}
                        onDelete={() => setDeleteTarget(artifact)}
                      />
                    ))}
                  </ul>
                ) : (
                  <p className="px-2 py-1 text-body-2-regular text-text-tertiary">
                    Artifacts you generate show up here.
                  </p>
                )}
              </div>
            </div>
            <ScrollFade
              progress={listFade.progress}
              surfaceClassName="from-background-secondary-default"
            />
          </div>
        </>
      )}

      <ArtifactConfigModal
        workspaceId={workspaceId}
        type={activeType}
        onOpenChange={(open) => {
          if (!open) setActiveType(null);
        }}
      />
      <ArtifactDetailModal
        artifact={detailTarget}
        onClose={() => setDetailTarget(null)}
        onRename={(artifact) => {
          setDetailTarget(null);
          setRenameTarget(artifact);
        }}
      />
      <RenameArtifactModal
        workspaceId={workspaceId}
        artifact={renameTarget}
        onClose={() => setRenameTarget(null)}
      />
      <ConfirmDeleteModal
        isOpen={deleteTarget !== null}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
        title={`Delete ${deleteTarget?.title ?? "artifact"}`}
        confirmLabel="Delete artifact"
        pendingLabel="Deleting…"
        isPending={deleteArtifact.isPending}
        onConfirm={confirmDelete}
      />

      <ArtifactFullscreenModal
        workspaceId={workspaceId}
        artifactId={previewArtifactId}
        isOpen={previewExpanded && Boolean(previewArtifactId)}
        onOpenChange={setPreviewExpanded}
      />
    </div>
  );
}

function ArtifactRow({
  artifact,
  isSelected,
  onSelect,
  onRename,
  onDelete,
}: {
  artifact: LearningArtifact;
  isSelected: boolean;
  onSelect: () => void;
  onRename: () => void;
  onDelete: () => void;
}) {
  const [menuOpen, setMenuOpen] = React.useState(false);
  const isProcessing =
    artifact.status === "PENDING" || artifact.status === "PROCESSING";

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
          <ArtifactTypeIcon type={artifact.type} className="size-4 shrink-0" />
          <span className="min-w-0 flex-1 truncate text-body-2-regular text-text-primary">
            {cleanArtifactTitle(artifact.title)}
          </span>
          {isProcessing ? <Spinner size="xs" className="shrink-0" /> : null}
        </button>

        <Dropdown isOpen={menuOpen} onOpenChange={setMenuOpen}>
          <DropdownTrigger
            aria-label={`Options for ${artifact.title}`}
            className="flex size-6 shrink-0 items-center justify-center rounded-md text-foreground-icon-tertiary opacity-0 transition-opacity pointer-coarse:opacity-100 group-hover:opacity-100 group-focus-within:opacity-100 aria-expanded:opacity-100 hover:bg-background-primary-default hover:text-foreground-icon-primary data-[pressed]:opacity-100"
          >
            <RiMoreFill className="size-3.5" aria-hidden />
          </DropdownTrigger>

          <DropdownPopover
            aria-label="Artifact actions"
            placement="bottom end"
            variant="compact"
            className="w-36 rounded-xl"
          >
            <DropdownItem
              onSelect={() => {
                setMenuOpen(false);
                onSelect();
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
