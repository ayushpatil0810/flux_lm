"use client";

import * as React from "react";
import {
  RiArrowLeftLine,
  RiDeleteBinLine,
  RiExpandDiagonalLine,
  RiEyeLine,
  RiMoreLine,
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
import { Counter } from "@/components/base/badges/counter";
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
  const [detailTarget, setDetailTarget] =
    React.useState<LearningArtifact | null>(null);
  const [renameTarget, setRenameTarget] =
    React.useState<LearningArtifact | null>(null);
  const [deleteTarget, setDeleteTarget] =
    React.useState<LearningArtifact | null>(null);
  const [previewMenuOpen, setPreviewMenuOpen] = React.useState(false);

  const listFade = useScrollFade();
  const viewerFade = useScrollFade();

  const { data: singleArtifact, isPending: isSinglePending } = useArtifact(
    workspaceId,
    previewArtifactId ?? "",
  );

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
    <div className="flex h-full min-h-0 flex-col">
      {activeArtifact ? (
        <>
          {/* Preview Header */}
          <div className="flex shrink-0 items-center justify-between gap-2 border-b border-separator-border px-3 py-2.5">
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
                  size="small"
                  iconOnly
                  leadingIcon={RiExpandDiagonalLine}
                  aria-label="View full screen"
                  onClick={() => setPreviewExpanded(true)}
                />
                <Tooltip placement="bottom">View full screen (⌘E)</Tooltip>
              </TooltipTrigger>

              <Dropdown
                isOpen={previewMenuOpen}
                onOpenChange={setPreviewMenuOpen}
              >
                <DropdownTrigger
                  aria-label={`Options for ${activeArtifact.title}`}
                  className="flex size-8 items-center justify-center rounded-lg text-foreground-icon-secondary transition-colors hover:bg-background-secondary-hover hover:text-foreground-icon-primary"
                >
                  <RiMoreLine className="size-4" aria-hidden />
                </DropdownTrigger>
                <DropdownPopover
                  aria-label="Artifact options"
                  placement="bottom end"
                  variant="compact"
                  className="w-40"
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
                    size="small"
                    iconOnly
                    leadingIcon={RiSideBarLine}
                    aria-label="Collapse artifacts panel"
                    onClick={onClose}
                  />
                  <Tooltip placement="left">Collapse panel (⌘J)</Tooltip>
                </TooltipTrigger>
              ) : null}
            </div>
          </div>

          {/* Preview Body */}
          <div className="relative min-h-0 flex-1">
            <div
              onScroll={viewerFade.onScroll}
              className="h-full overflow-y-auto p-3.5 sm:p-4"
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
          <div className="flex shrink-0 items-center justify-between gap-2 border-b border-separator-border px-3 py-2.5">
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
          {/* Rail Header */}
          <div className="flex shrink-0 items-center justify-between gap-2 px-3 pt-3 pb-1">
            <div className="flex items-center gap-2">
              <span className="text-body-2-semibold text-text-secondary">
                Artifacts
              </span>
              {artifacts && artifacts.length > 0 ? (
                <Counter color="neutral">{artifacts.length}</Counter>
              ) : null}
            </div>
            {onClose ? (
              <TooltipTrigger delay={300}>
                <Button
                  variant="ghost"
                  size="small"
                  iconOnly
                  leadingIcon={RiSideBarLine}
                  aria-label="Collapse artifacts panel"
                  onClick={onClose}
                />
                <Tooltip placement="left">Collapse panel (⌘J)</Tooltip>
              </TooltipTrigger>
            ) : null}
          </div>

          <div className="relative min-h-0 flex-1">
            <div
              onScroll={listFade.onScroll}
              className="h-full space-y-4 overflow-y-auto px-3 pt-2 pb-4"
            >
              {/* Generate Tools Grid */}
              <div>
                <p className="mb-2 px-1 text-caption-1-semibold text-text-tertiary">
                  Tools
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {ARTIFACT_TYPE_ORDER.map((type) => (
                    <TooltipTrigger key={type} delay={400}>
                      <Button
                        variant="secondary"
                        size="small"
                        onClick={() => setActiveType(type)}
                        className="h-auto justify-start gap-2 rounded-2xl border-transparent bg-background-primary-default px-2.5 py-2.5 text-start shadow-2xs hover:bg-background-primary-hover"
                      >
                        <ArtifactTypeIcon type={type} className="size-4.5 shrink-0" />
                        <span className="min-w-0 flex-1 truncate text-caption-1-medium text-text-primary">
                          {ARTIFACT_TYPE_LABELS[type]}
                        </span>
                      </Button>
                      <Tooltip placement="top">
                        {ARTIFACT_TYPE_DESCRIPTIONS[type]}
                      </Tooltip>
                    </TooltipTrigger>
                  ))}
                </div>
              </div>

              {/* Generated Artifacts */}
              <div>
                {artifacts && artifacts.length > 0 ? (
                  <p className="mb-1.5 px-1 text-caption-1-semibold text-text-tertiary">
                    Generated
                  </p>
                ) : null}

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
                ) : null}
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
          "group flex items-center gap-2 rounded-xl px-2 py-1.5 transition-colors",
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
          <ArtifactTypeIcon type={artifact.type} className="size-4.5 shrink-0" />
          <span className="min-w-0 flex-1 truncate text-body-2-medium text-text-primary">
            {cleanArtifactTitle(artifact.title)}
          </span>
          {isProcessing ? <Spinner size="xs" className="shrink-0" /> : null}
        </button>

        <Dropdown isOpen={menuOpen} onOpenChange={setMenuOpen}>
          <DropdownTrigger
            aria-label={`Options for ${artifact.title}`}
            className="flex size-7 shrink-0 items-center justify-center rounded-lg text-foreground-icon-tertiary opacity-0 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100 hover:bg-background-primary-default hover:text-foreground-icon-primary data-[pressed]:opacity-100"
          >
            <RiMoreLine className="size-4" aria-hidden />
          </DropdownTrigger>

          <DropdownPopover
            aria-label="Artifact actions"
            placement="bottom end"
            variant="compact"
            className="w-40"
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
