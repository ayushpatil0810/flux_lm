"use client";

import * as React from "react";
import { PencilEdit02Icon } from "@/components/foundations/icons";

import type { LearningArtifact } from "@/lib/api";
import { formatDate } from "@/lib/utils";
import { StatusDot } from "@/components/base/badges/status-dot";
import { Button } from "@/components/base/buttons/button";
import {
  Modal,
  ModalBody,
  ModalFooter,
  ModalHeader,
} from "@/components/base/modal/modal";
import { Spinner } from "@/components/base/spinner/spinner";
import {
  ARTIFACT_TYPE_LABELS,
  cleanArtifactTitle,
} from "@/components/flux/artifacts/artifact-meta";

function getArtifactStats(artifact: LearningArtifact): string | null {
  if (!artifact.content) return null;
  const content = artifact.content;

  switch (artifact.type) {
    case "FLASHCARDS": {
      const cards = content.cards ?? content.flashcards;
      if (Array.isArray(cards)) {
        return `${cards.length} card${cards.length === 1 ? "" : "s"}`;
      }
      return null;
    }
    case "QUIZ": {
      const questions = content.questions ?? content.quiz;
      if (Array.isArray(questions)) {
        return `${questions.length} question${questions.length === 1 ? "" : "s"}`;
      }
      return null;
    }
    case "MINDMAP": {
      const nodes = content.nodes;
      if (Array.isArray(nodes)) {
        return `${nodes.length} node${nodes.length === 1 ? "" : "s"}`;
      }
      return null;
    }
    case "TAKEAWAYS": {
      const items = content.takeaways ?? content.items;
      if (Array.isArray(items)) {
        return `${items.length} key takeaway${items.length === 1 ? "" : "s"}`;
      }
      return null;
    }
    case "SUMMARY": {
      const text = content.summary ?? content.text;
      if (typeof text === "string" && text.length > 0) {
        return `~${text.trim().split(/\s+/).length} words`;
      }
      return null;
    }
    case "REPORT": {
      const text = content.markdown ?? content.text;
      if (typeof text === "string" && text.length > 0) {
        return `~${text.trim().split(/\s+/).length} words`;
      }
      return null;
    }
    default:
      return null;
  }
}

export interface ArtifactDetailModalProps {
  artifact: LearningArtifact | null;
  onClose: () => void;
  onRename: (artifact: LearningArtifact) => void;
}

export function ArtifactDetailModal({
  artifact,
  onClose,
  onRename,
}: ArtifactDetailModalProps) {
  const processingError =
    typeof artifact?.metadata?.processingError === "string" &&
    artifact.metadata.processingError.length > 0
      ? artifact.metadata.processingError
      : null;

  const stats = artifact ? getArtifactStats(artifact) : null;
  const sourceCount = artifact?.sourceIds?.length ?? 0;

  return (
    <Modal
      size="md"
      isOpen={artifact !== null}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      {artifact ? (
        <>
          <ModalHeader
            title={cleanArtifactTitle(artifact.title)}
            description={`${ARTIFACT_TYPE_LABELS[artifact.type]} · Created ${formatDate(artifact.createdAt)}`}
          />

          <ModalBody className="flex flex-col gap-4">
            <dl className="grid gap-3 rounded-2xl bg-background-secondary-default p-4 text-body-2-regular">
              <div className="flex items-center justify-between gap-4">
                <dt className="text-text-secondary">Status</dt>
                <dd>
                  {artifact.status === "READY" ? (
                    <span className="inline-flex items-center gap-1.5 text-body-2-medium text-text-primary">
                      <StatusDot color="green" />
                      <span>Ready</span>
                    </span>
                  ) : artifact.status === "FAILED" ? (
                    <span className="inline-flex items-center gap-1.5 text-body-2-medium text-text-error-primary">
                      <StatusDot color="yellow" />
                      <span>Failed</span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 text-body-2-medium text-text-secondary">
                      <Spinner size="xs" />
                      <span>Generating</span>
                    </span>
                  )}
                </dd>
              </div>

              {stats ? (
                <div className="flex items-center justify-between gap-4">
                  <dt className="text-text-secondary">Content size</dt>
                  <dd className="font-mono text-text-primary">{stats}</dd>
                </div>
              ) : null}

              {sourceCount > 0 ? (
                <div className="flex items-center justify-between gap-4">
                  <dt className="text-text-secondary">Sources referenced</dt>
                  <dd className="text-text-primary">
                    {sourceCount} {sourceCount === 1 ? "source" : "sources"}
                  </dd>
                </div>
              ) : null}

              {artifact.updatedAt &&
              artifact.updatedAt !== artifact.createdAt ? (
                <div className="flex items-center justify-between gap-4">
                  <dt className="text-text-secondary">Last updated</dt>
                  <dd className="text-text-primary">
                    {formatDate(artifact.updatedAt)}
                  </dd>
                </div>
              ) : null}
            </dl>

            {artifact.status === "FAILED" ? (
              <div
                role="alert"
                className="rounded-2xl border border-border-error-default bg-background-tertiary-error p-3.5"
              >
                <p className="text-body-2-semibold text-text-error-primary">
                  Generation failed
                </p>
                <p className="mt-1 text-body-2-regular text-text-secondary">
                  {processingError ??
                    "The artifact could not be generated. Please try creating it again."}
                </p>
              </div>
            ) : null}
          </ModalBody>

          <ModalFooter>
            <Button
              variant="ghost"
              size="small"
              leadingIcon={PencilEdit02Icon}
              onClick={() => onRename(artifact)}
            >
              Rename
            </Button>
            <Button variant="secondary" size="small" onClick={onClose}>
              Close
            </Button>
          </ModalFooter>
        </>
      ) : null}
    </Modal>
  );
}
