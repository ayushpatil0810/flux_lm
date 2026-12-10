"use client";

import * as React from "react";

import { getErrorMessage, getFieldErrors, type Source } from "@/lib/api";
import { useRenameSource } from "@/hooks/use-sources";
import { Button } from "@/components/base/buttons/button";
import { Input } from "@/components/base/input/input";
import {
  Modal,
  ModalBody,
  ModalFooter,
  ModalHeader,
} from "@/components/base/modal/modal";
import { toast } from "@/components/base/toast/toast";

export interface RenameSourceModalProps {
  workspaceId: string;
  source: Source | null;
  onClose: () => void;
}

export function RenameSourceModal({
  workspaceId,
  source,
  onClose,
}: RenameSourceModalProps) {
  return (
    <Modal
      size="md"
      isOpen={source !== null}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      {source ? (
        <RenameSourceForm
          key={source.id}
          workspaceId={workspaceId}
          source={source}
          onClose={onClose}
        />
      ) : null}
    </Modal>
  );
}

function RenameSourceForm({
  workspaceId,
  source,
  onClose,
}: {
  workspaceId: string;
  source: Source;
  onClose: () => void;
}) {
  const rename = useRenameSource(workspaceId);
  const [title, setTitle] = React.useState(source.title);
  const [fieldError, setFieldError] = React.useState<string | null>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFieldError(null);
    const trimmed = title.trim();
    if (!trimmed) {
      setFieldError("Title is required.");
      return;
    }

    try {
      await rename.mutateAsync({ sourceId: source.id, title: trimmed });
      toast.success("Source renamed");
      onClose();
    } catch (error) {
      const fields = getFieldErrors(error);
      if (fields.title) {
        setFieldError(fields.title);
      } else {
        toast.error("Could not rename source", {
          description: getErrorMessage(error),
        });
      }
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <ModalHeader title="Rename source" />
      <ModalBody>
        <Input
          label="Title"
          isRequired
          autoFocus
          value={title}
          onChange={(next) => {
            setTitle(next);
            if (fieldError) setFieldError(null);
          }}
          maxLength={200}
          errorMessage={fieldError ?? undefined}
        />
      </ModalBody>
      <ModalFooter>
        <Button type="button" variant="ghost" size="small" onClick={onClose}>
          Cancel
        </Button>
        <Button
          type="submit"
          size="small"
          loading={rename.isPending}
          isDisabled={title.trim().length === 0}
        >
          Save
        </Button>
      </ModalFooter>
    </form>
  );
}
