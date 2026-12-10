"use client";

import * as React from "react";

import {
  getErrorMessage,
  getFieldErrors,
  type LearningArtifact,
} from "@/lib/api";
import { useRenameArtifact } from "@/hooks/use-artifacts";
import { Button } from "@/components/base/buttons/button";
import { Input } from "@/components/base/input/input";
import {
  Modal,
  ModalBody,
  ModalFooter,
  ModalHeader,
} from "@/components/base/modal/modal";
import { toast } from "@/components/base/toast/toast";
import { cleanArtifactTitle } from "@/components/flux/artifacts/artifact-meta";

export interface RenameArtifactModalProps {
  workspaceId: string;
  artifact: LearningArtifact | null;
  onClose: () => void;
}

export function RenameArtifactModal({
  workspaceId,
  artifact,
  onClose,
}: RenameArtifactModalProps) {
  return (
    <Modal
      size="md"
      isOpen={artifact !== null}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      {artifact ? (
        <RenameArtifactForm
          key={artifact.id}
          workspaceId={workspaceId}
          artifact={artifact}
          onClose={onClose}
        />
      ) : null}
    </Modal>
  );
}

function RenameArtifactForm({
  workspaceId,
  artifact,
  onClose,
}: {
  workspaceId: string;
  artifact: LearningArtifact;
  onClose: () => void;
}) {
  const rename = useRenameArtifact(workspaceId);
  const [title, setTitle] = React.useState(cleanArtifactTitle(artifact.title));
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
      await rename.mutateAsync({
        artifactId: artifact.id,
        title: trimmed,
      });
      toast.success("Artifact renamed");
      onClose();
    } catch (error) {
      const fields = getFieldErrors(error);
      if (fields.title) {
        setFieldError(fields.title);
      } else {
        toast.error("Could not rename artifact", {
          description: getErrorMessage(error),
        });
      }
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <ModalHeader title="Rename artifact" />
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
