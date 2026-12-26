"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { FolderAddIcon } from "@/components/foundations/icons";

import { getErrorMessage, getFieldErrors, type Workspace } from "@/lib/api";
import { useCreateWorkspace } from "@/hooks/use-workspaces";
import { Button } from "@/components/base/buttons/button";
import { Input } from "@/components/base/input/input";
import {
  Modal,
  ModalBody,
  ModalFooter,
  ModalHeader,
} from "@/components/base/modal/modal";
import { Textarea } from "@/components/base/textarea/textarea";
import { toast } from "@/components/base/toast/toast";

export interface CreateWorkspaceModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  initialValues?: { title?: string; description?: string };
  onCreated?: (workspace: Workspace) => void;
}

export function CreateWorkspaceModal({
  isOpen,
  onOpenChange,
  initialValues,
  onCreated,
}: CreateWorkspaceModalProps) {
  const router = useRouter();
  const createWorkspace = useCreateWorkspace();

  const [title, setTitle] = React.useState(initialValues?.title ?? "");
  const [description, setDescription] = React.useState(
    initialValues?.description ?? "",
  );
  const [fieldErrors, setFieldErrors] = React.useState<Record<string, string>>(
    {},
  );

  React.useEffect(() => {
    if (isOpen) {
      setTitle(initialValues?.title ?? "");
      setDescription(initialValues?.description ?? "");
      setFieldErrors({});
    }
  }, [isOpen, initialValues]);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFieldErrors({});

    try {
      const workspace = await createWorkspace.mutateAsync({
        title: title.trim(),
        description: description.trim() || undefined,
      });
      toast.success("Workspace created");
      onOpenChange(false);
      setTitle("");
      setDescription("");
      if (onCreated) {
        onCreated(workspace);
      } else {
        router.push(`/workspace/${workspace.id}`);
      }
    } catch (error) {
      const fields = getFieldErrors(error);
      if (Object.keys(fields).length > 0) {
        setFieldErrors(fields);
      } else {
        toast.error("Could not create workspace", {
          description: getErrorMessage(error),
        });
      }
    }
  }

  return (
    <Modal isOpen={isOpen} onOpenChange={onOpenChange} size="md">
      {({ close }) => (
        <>
          <ModalHeader
            icon={FolderAddIcon}
            title="New workspace"
            description="Group sources, conversations, and generated study artifacts."
          />
          <ModalBody>
            <form
              id="create-workspace-form"
              onSubmit={handleSubmit}
              className="flex flex-col gap-4"
            >
              <Input
                label="Title"
                placeholder="Distributed systems reading"
                value={title}
                onChange={setTitle}
                maxLength={100}
                autoFocus
                autoComplete="off"
                isRequired
                isInvalid={Boolean(fieldErrors.title)}
                errorMessage={fieldErrors.title}
              />
              <Textarea
                label="Description"
                placeholder="What this collection is for (optional)"
                value={description}
                onChange={setDescription}
                maxLength={500}
                rows={3}
                resize="none"
                isInvalid={Boolean(fieldErrors.description)}
                hint={fieldErrors.description}
              />
            </form>
          </ModalBody>
          <ModalFooter>
            <Button variant="secondary" onClick={close}>
              Cancel
            </Button>
            <Button
              type="submit"
              form="create-workspace-form"
              disabled={createWorkspace.isPending || title.trim().length === 0}
            >
              {createWorkspace.isPending ? "Creating…" : "Create workspace"}
            </Button>
          </ModalFooter>
        </>
      )}
    </Modal>
  );
}
