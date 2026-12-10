"use client";

import type { ReactNode } from "react";
import { RiDeleteBinLine } from "@remixicon/react";
import { AlertDialog } from "@/components/base/modal/modal";

export interface ConfirmDeleteModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  title: ReactNode;
  description?: ReactNode;
  confirmLabel?: ReactNode;
  pendingLabel?: ReactNode;
  isPending?: boolean;
  onConfirm: () => void | Promise<unknown>;
}

/** Shared BoardUI destructive-confirmation dialog built on AlertDialog. */
export function ConfirmDeleteModal({
  isOpen,
  onOpenChange,
  title,
  description = "This action cannot be undone.",
  confirmLabel = "Delete",
  pendingLabel = "Deleting…",
  onConfirm,
}: ConfirmDeleteModalProps) {
  return (
    <AlertDialog
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      variant="danger"
      icon={RiDeleteBinLine}
      title={title}
      description={description}
      confirmLabel={confirmLabel}
      pendingLabel={pendingLabel}
      onConfirm={onConfirm}
    />
  );
}
