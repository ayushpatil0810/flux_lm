"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { RiDeleteBinLine, RiSettings3Line } from "@remixicon/react";

import { getErrorMessage, getFieldErrors, type Workspace } from "@/lib/api";
import { CHAT_MODEL, CHAT_MODELS } from "@/lib/constants";
import { useDeleteWorkspace, useUpdateWorkspace } from "@/hooks/use-workspaces";
import { Button } from "@/components/base/buttons/button";
import { Input } from "@/components/base/input/input";
import {
  Modal,
  ModalBody,
  ModalFooter,
  ModalHeader,
} from "@/components/base/modal/modal";
import { RadioGroup } from "@/components/base/radio/radio";
import { RadioCard } from "@/components/base/radio/radio-card";
import { Textarea } from "@/components/base/textarea/textarea";
import { toast } from "@/components/base/toast/toast";
import { ConfirmDeleteModal } from "@/components/flux/shared/confirm-delete-modal";

const MODEL_OPTIONS = [
  {
    value: "gpt-5.4-mini",
    label: "GPT-5.4 mini",
    description: "Fast, great for most questions",
  },
  {
    value: "gpt-5.4-nano",
    label: "GPT-5.4 nano",
    description: "Ultra-fast and lightweight",
  },
] as const;

export interface EditWorkspaceModalProps {
  workspace: Workspace | null;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
}

export function EditWorkspaceModal({
  workspace,
  isOpen,
  onOpenChange,
}: EditWorkspaceModalProps) {
  const router = useRouter();
  const updateWorkspace = useUpdateWorkspace();
  const deleteWorkspace = useDeleteWorkspace();

  const [deleteOpen, setDeleteOpen] = React.useState(false);
  const [title, setTitle] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [model, setModel] = React.useState<string>(CHAT_MODEL);
  const [fieldErrors, setFieldErrors] = React.useState<Record<string, string>>(
    {},
  );

  React.useEffect(() => {
    if (workspace && isOpen) {
      setTitle(workspace.title);
      setDescription(workspace.description || "");
      const resolvedModel =
        CHAT_MODELS.find((m) => m === workspace.defaultModel) ?? CHAT_MODEL;
      setModel(resolvedModel);
      setFieldErrors({});
    }
  }, [workspace, isOpen]);

  const currentWorkspaceModel =
    CHAT_MODELS.find((m) => m === workspace?.defaultModel) ?? CHAT_MODEL;

  const unchanged =
    workspace !== null &&
    title.trim() === workspace.title &&
    description.trim() === (workspace.description || "") &&
    model === currentWorkspaceModel;

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!workspace) return;
    setFieldErrors({});

    try {
      await updateWorkspace.mutateAsync({
        id: workspace.id,
        input: {
          title: title.trim(),
          description: description.trim() || undefined,
          defaultModel: model,
        },
      });
      toast.success("Workspace updated");
      onOpenChange(false);
    } catch (error) {
      const fields = getFieldErrors(error);
      if (Object.keys(fields).length > 0) {
        setFieldErrors(fields);
      } else {
        toast.error("Could not update workspace", {
          description: getErrorMessage(error),
        });
      }
    }
  }

  async function handleDelete() {
    if (!workspace) return;
    try {
      await deleteWorkspace.mutateAsync(workspace.id);
      toast.success("Workspace deleted", {
        description: `"${workspace.title}" and its contents were removed.`,
      });
      setDeleteOpen(false);
      onOpenChange(false);
      router.push("/dashboard");
    } catch (error) {
      toast.error("Could not delete workspace", {
        description: getErrorMessage(error),
      });
      throw error;
    }
  }

  return (
    <>
      <Modal isOpen={isOpen} onOpenChange={onOpenChange} size="md">
        {({ close }) => (
          <>
            <ModalHeader
              icon={RiSettings3Line}
              title="Workspace settings"
              description="Update details or choose the default research model."
            />
            <ModalBody>
              <form
                id="edit-workspace-form"
                onSubmit={handleSubmit}
                className="flex flex-col gap-4"
              >
                <Input
                  label="Name"
                  placeholder="e.g. Distributed systems"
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

                <div className="flex flex-col gap-2">
                  <span className="text-body-medium text-text-secondary">
                    Default model
                  </span>
                  <RadioGroup
                    aria-label="Default model"
                    value={model}
                    onChange={setModel}
                  >
                    {MODEL_OPTIONS.map((option) => (
                      <RadioCard
                        key={option.value}
                        value={option.value}
                        title={option.label}
                        description={option.description}
                      />
                    ))}
                  </RadioGroup>
                </div>
              </form>
            </ModalBody>
            <ModalFooter className="sm:justify-between">
              <Button
                variant="ghost"
                size="small"
                leadingIcon={RiDeleteBinLine}
                onClick={() => setDeleteOpen(true)}
                className="text-text-error-primary"
              >
                Delete workspace
              </Button>
              <div className="flex flex-col-reverse gap-2 sm:flex-row sm:items-center">
                <Button variant="secondary" onClick={close}>
                  Cancel
                </Button>
                <Button
                  type="submit"
                  form="edit-workspace-form"
                  disabled={
                    updateWorkspace.isPending ||
                    title.trim().length === 0 ||
                    unchanged
                  }
                >
                  {updateWorkspace.isPending ? "Saving…" : "Save changes"}
                </Button>
              </div>
            </ModalFooter>
          </>
        )}
      </Modal>

      <ConfirmDeleteModal
        isOpen={deleteOpen}
        onOpenChange={setDeleteOpen}
        title={`Delete ${workspace?.title ?? "workspace"}`}
        description="This permanently removes the workspace, its sources, conversations, and artifacts."
        confirmLabel="Delete workspace"
        pendingLabel="Deleting…"
        onConfirm={handleDelete}
      />
    </>
  );
}
