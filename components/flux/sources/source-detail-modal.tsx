"use client";

import * as React from "react";
import { ArrowUpRight01Icon, PencilEdit02Icon } from "@/components/foundations/icons";

import type { Source, SourceStatus } from "@/lib/api";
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
  SOURCE_TYPE_LABELS,
  displayUrl,
} from "@/components/flux/sources/source-meta";

function SourceStatusDisplay({ status }: { status: SourceStatus }) {
  switch (status) {
    case "READY":
      return (
        <span className="inline-flex items-center gap-1.5 text-body-2-medium text-text-primary">
          <StatusDot color="green" />
          <span>Ready</span>
        </span>
      );
    case "PROCESSING":
    case "PENDING":
      return (
        <span className="inline-flex items-center gap-1.5 text-body-2-medium text-text-secondary">
          <Spinner size="xs" />
          <span>{status === "PENDING" ? "Pending" : "Processing"}</span>
        </span>
      );
    case "FAILED":
      return (
        <span className="inline-flex items-center gap-1.5 text-body-2-medium text-text-error-primary">
          <StatusDot color="yellow" />
          <span>Failed</span>
        </span>
      );
  }
}

export interface SourceDetailModalProps {
  source: Source | null;
  onClose: () => void;
  onRename: (source: Source) => void;
}

export function SourceDetailModal({
  source,
  onClose,
  onRename,
}: SourceDetailModalProps) {
  const metadata = source?.metadata ?? null;
  const totalPages =
    typeof metadata?.totalPages === "number" ? metadata.totalPages : null;
  const processingError =
    typeof metadata?.processingError === "string" &&
    metadata.processingError.length > 0
      ? metadata.processingError
      : null;

  return (
    <Modal
      size="lg"
      isOpen={source !== null}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      {source ? (
        <>
          <ModalHeader
            title={source.title}
            description={`${SOURCE_TYPE_LABELS[source.type]} · Added ${formatDate(source.createdAt)}`}
          />

          <ModalBody className="flex flex-col gap-4">
            <dl className="grid gap-3 rounded-2xl bg-background-secondary-default p-4 text-body-2-regular">
              <div className="flex items-center justify-between gap-4">
                <dt className="text-text-secondary">Status</dt>
                <dd>
                  <SourceStatusDisplay status={source.status} />
                </dd>
              </div>

              {source.url ? (
                <div className="flex items-start justify-between gap-4">
                  <dt className="shrink-0 text-text-secondary">Link</dt>
                  <dd className="min-w-0 text-end">
                    <a
                      href={source.url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 break-all text-accent-600 hover:underline"
                    >
                      <span>{displayUrl(source.url)}</span>
                      <ArrowUpRight01Icon className="size-3.5 shrink-0" aria-hidden />
                    </a>
                  </dd>
                </div>
              ) : null}

              {totalPages !== null ? (
                <div className="flex items-center justify-between gap-4">
                  <dt className="text-text-secondary">Pages</dt>
                  <dd className="font-mono text-text-primary">{totalPages}</dd>
                </div>
              ) : null}
            </dl>

            {source.status === "FAILED" ? (
              <div
                role="alert"
                className="rounded-2xl border border-border-error-default bg-background-tertiary-error p-3.5"
              >
                <p className="text-body-2-semibold text-text-error-primary">
                  Processing failed
                </p>
                <p className="mt-1 text-body-2-regular text-text-secondary">
                  {processingError ??
                    "The source could not be processed. Delete it and try importing again."}
                </p>
              </div>
            ) : null}

            {source.content ? (
              <div className="flex flex-col gap-1.5">
                <p className="text-caption-1-semibold text-text-tertiary">
                  Content preview
                </p>
                <div className="max-h-56 overflow-y-auto rounded-2xl border border-border-button-default bg-background-secondary-default p-3.5">
                  <p className="font-mono text-caption-1-regular leading-relaxed whitespace-pre-wrap text-text-primary">
                    {source.content.length > 4000
                      ? `${source.content.slice(0, 4000)}…`
                      : source.content}
                  </p>
                </div>
              </div>
            ) : null}
          </ModalBody>

          <ModalFooter>
            <Button
              variant="ghost"
              size="small"
              leadingIcon={PencilEdit02Icon}
              onClick={() => onRename(source)}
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
