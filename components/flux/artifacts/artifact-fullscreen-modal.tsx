"use client";

import * as React from "react";
import {
  Dialog as AriaDialog,
  Heading,
  Modal as AriaModal,
  ModalOverlay as AriaModalOverlay,
} from "react-aria-components";
import {
  Cancel01Icon,
  MinimizeScreenIcon,
  Delete02Icon,
  MaximizeScreenIcon,
  ViewIcon,
  MoreHorizontalIcon,
  PencilEdit02Icon,
} from "@/components/foundations/icons";

import { getErrorMessage } from "@/lib/api";
import { useArtifact, useDeleteArtifact } from "@/hooks/use-artifacts";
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
import { ArtifactDetailModal } from "@/components/flux/artifacts/artifact-detail-modal";
import {
  ARTIFACT_TYPE_LABELS,
  ArtifactTypeIcon,
  cleanArtifactTitle,
} from "@/components/flux/artifacts/artifact-meta";
import { ArtifactViewer } from "@/components/flux/artifacts/artifact-viewers";
import { RenameArtifactModal } from "@/components/flux/artifacts/rename-artifact-modal";
import { ConfirmDeleteModal } from "@/components/flux/shared/confirm-delete-modal";
import { ErrorState } from "@/components/flux/shared/state-cards";
import { useWorkspacePreview } from "@/components/flux/workspace/workspace-panel-context";
import { cx } from "@/utils/cx";

export interface ArtifactFullscreenModalProps {
  workspaceId: string;
  artifactId: string | null;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ArtifactFullscreenModal({
  workspaceId,
  artifactId,
  isOpen,
  onOpenChange,
}: ArtifactFullscreenModalProps) {
  const { setPreviewArtifactId } = useWorkspacePreview();
  const [isEdgeToEdge, setIsEdgeToEdge] = React.useState(false);
  const [menuOpen, setMenuOpen] = React.useState(false);
  const [detailOpen, setDetailOpen] = React.useState(false);
  const [renameOpen, setRenameOpen] = React.useState(false);
  const [deleteOpen, setDeleteOpen] = React.useState(false);

  const fade = useScrollFade();

  const {
    data: artifact,
    isPending,
    isError,
    error,
    refetch,
  } = useArtifact(workspaceId, artifactId ?? "");

  const deleteArtifact = useDeleteArtifact(workspaceId);

  const isGenerating =
    artifact?.status === "PENDING" || artifact?.status === "PROCESSING";

  React.useEffect(() => {
    if (!isOpen || !artifact || !isGenerating) return;
    const timer = setInterval(() => refetch(), 2000);
    return () => clearInterval(timer);
  }, [isOpen, artifact, isGenerating, refetch]);

  React.useEffect(() => {
    if (isOpen) fade.reset();
  }, [isOpen, artifactId, fade]);

  async function confirmDelete() {
    if (!artifactId) return;
    try {
      await deleteArtifact.mutateAsync(artifactId);
      toast.success("Artifact deleted");
      setDeleteOpen(false);
      setPreviewArtifactId(null);
      onOpenChange(false);
    } catch (deleteError) {
      setDeleteOpen(false);
      toast.error("Could not delete artifact", {
        description: getErrorMessage(deleteError),
      });
    }
  }

  if (!artifactId) return null;

  return (
    <>
      <AriaModalOverlay
        isDismissable
        isOpen={isOpen}
        onOpenChange={onOpenChange}
        className={cx(
          "group/modal fixed inset-0 z-100 flex items-center justify-center",
          isEdgeToEdge ? "p-0" : "p-2 sm:p-5 md:p-7",
        )}
      >
        <div
          aria-hidden
          className="absolute inset-0 bg-black/70 transition-opacity duration-300 ease-out group-data-[entering]/modal:opacity-0 group-data-[exiting]/modal:opacity-0"
        />

        <AriaModal
          className={cx(
            "relative flex h-full w-full flex-col outline-none transition-all duration-300 ease-[cubic-bezier(0.32,0.72,0,1)]",
            "data-[entering]:opacity-0 data-[exiting]:opacity-0",
            "motion-safe:data-[entering]:scale-[0.94] motion-safe:data-[exiting]:scale-[0.94]",
          )}
        >
          <AriaDialog
            aria-label={
              artifact
                ? cleanArtifactTitle(artifact.title)
                : "Artifact full screen view"
            }
            className={cx(
              "flex h-full min-h-0 flex-col overflow-clip bg-background-secondary-default outline-none",
              isEdgeToEdge
                ? "rounded-none border-0"
                : "rounded-3xl border border-separator-border shadow-xl",
            )}
          >
            {/* Header */}
            <header className="flex h-14 shrink-0 items-center justify-between gap-3 border-b border-separator-border bg-background-secondary-default px-4 sm:px-6">
              <div className="flex min-w-0 flex-1 items-center gap-2.5">
                {artifact ? (
                  <>
                    <ArtifactTypeIcon type={artifact.type} className="size-5 shrink-0" />
                    <Heading
                      slot="title"
                      className="truncate text-headline-semibold text-text-primary"
                    >
                      {cleanArtifactTitle(artifact.title)}
                    </Heading>
                  </>
                ) : (
                  <Heading
                    slot="title"
                    className="text-headline-semibold text-text-primary"
                  >
                    Artifact
                  </Heading>
                )}
              </div>

              <div className="flex shrink-0 items-center gap-1">
                <TooltipTrigger delay={300}>
                  <Button
                    variant="ghost"
                    size="small"
                    iconOnly
                    leadingIcon={
                      isEdgeToEdge
                        ? MinimizeScreenIcon
                        : MaximizeScreenIcon
                    }
                    aria-label={
                      isEdgeToEdge
                        ? "Windowed view"
                        : "Edge-to-edge full screen"
                    }
                    onClick={() => setIsEdgeToEdge((prev) => !prev)}
                  />
                  <Tooltip placement="bottom">
                    {isEdgeToEdge
                      ? "Windowed view"
                      : "Edge-to-edge full screen"}
                  </Tooltip>
                </TooltipTrigger>

                <Dropdown isOpen={menuOpen} onOpenChange={setMenuOpen}>
                  <DropdownTrigger
                    aria-label="More artifact options"
                    className="flex size-8 items-center justify-center rounded-lg text-foreground-icon-secondary transition-colors hover:bg-background-secondary-hover hover:text-foreground-icon-primary"
                  >
                    <MoreHorizontalIcon className="size-4" aria-hidden />
                  </DropdownTrigger>
                  <DropdownPopover
                    aria-label="Artifact options"
                    placement="bottom end"
                    variant="compact"
                    className="w-36 rounded-xl"
                  >
                    <DropdownItem
                      onSelect={() => {
                        setMenuOpen(false);
                        setDetailOpen(true);
                      }}
                    >
                      <ViewIcon className="size-4 shrink-0" aria-hidden />
                      <span>View details</span>
                    </DropdownItem>
                    <DropdownItem
                      onSelect={() => {
                        setMenuOpen(false);
                        setRenameOpen(true);
                      }}
                    >
                      <PencilEdit02Icon className="size-4 shrink-0" aria-hidden />
                      <span>Rename</span>
                    </DropdownItem>
                    <DropdownDivider />
                    <DropdownItem
                      className="text-text-error-primary"
                      onSelect={() => {
                        setMenuOpen(false);
                        setDeleteOpen(true);
                      }}
                    >
                      <Delete02Icon className="size-4 shrink-0" aria-hidden />
                      <span>Delete</span>
                    </DropdownItem>
                  </DropdownPopover>
                </Dropdown>

                <TooltipTrigger delay={300}>
                  <Button
                    variant="ghost"
                    size="small"
                    iconOnly
                    leadingIcon={Cancel01Icon}
                    aria-label="Close full screen"
                    onClick={() => onOpenChange(false)}
                  />
                  <Tooltip placement="bottom">Close (Esc)</Tooltip>
                </TooltipTrigger>
              </div>
            </header>

            {/* Body */}
            <div className="relative min-h-0 flex-1">
              <div
                onScroll={fade.onScroll}
                className="h-full overflow-y-auto p-4 sm:p-6 md:p-8"
              >
                {isPending ? (
                  <div className="flex min-h-[300px] flex-col items-center justify-center gap-3 text-center">
                    <Spinner size="md" />
                    <p className="text-body-2-medium text-text-secondary">
                      Loading artifact…
                    </p>
                  </div>
                ) : isError || !artifact ? (
                  <div className="mx-auto max-w-md pt-12">
                    <ErrorState
                      title="Could not load artifact"
                      message={
                        isError
                          ? getErrorMessage(error)
                          : "This artifact could not be found."
                      }
                      onRetry={() => refetch()}
                    />
                  </div>
                ) : isGenerating ? (
                  <div
                    role="status"
                    className="flex min-h-[340px] flex-col items-center justify-center gap-3 text-center"
                  >
                    <Spinner size="lg" />
                    <p className="text-body-medium text-text-primary">
                      Generating{" "}
                      {ARTIFACT_TYPE_LABELS[artifact.type].toLowerCase()}…
                    </p>
                  </div>
                ) : artifact.status === "FAILED" ? (
                  <div
                    role="alert"
                    className="mx-auto max-w-xl rounded-2xl border border-border-error-default bg-background-tertiary-error p-6 text-center"
                  >
                    <h3 className="text-body-semibold text-text-error-primary">
                      Generation failed
                    </h3>
                    <p className="mt-1.5 text-body-2-regular leading-relaxed text-text-secondary">
                      {artifact.metadata?.processingError ||
                        "There was an error creating this artifact. You may need to try again with different sources."}
                    </p>
                  </div>
                ) : (
                  <ArtifactViewer artifact={artifact} isExpanded />
                )}
              </div>
              <ScrollFade
                progress={fade.progress}
                surfaceClassName="from-background-secondary-default"
              />
            </div>
          </AriaDialog>
        </AriaModal>
      </AriaModalOverlay>

      <ArtifactDetailModal
        artifact={detailOpen ? (artifact ?? null) : null}
        onClose={() => setDetailOpen(false)}
        onRename={() => {
          setDetailOpen(false);
          setRenameOpen(true);
        }}
      />
      <RenameArtifactModal
        workspaceId={workspaceId}
        artifact={renameOpen ? (artifact ?? null) : null}
        onClose={() => setRenameOpen(false)}
      />
      <ConfirmDeleteModal
        isOpen={deleteOpen}
        onOpenChange={setDeleteOpen}
        title={`Delete ${artifact?.title ?? "artifact"}`}
        confirmLabel="Delete artifact"
        pendingLabel="Deleting…"
        isPending={deleteArtifact.isPending}
        onConfirm={confirmDelete}
      />
    </>
  );
}
