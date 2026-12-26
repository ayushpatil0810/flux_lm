"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Delete02Icon } from "@/components/foundations/icons";

import { getErrorMessage, getFieldErrors, type Workspace } from "@/lib/api";
import { CHAT_MODEL, CHAT_MODELS, MODEL_LABELS } from "@/lib/constants";
import { useDeleteWorkspace, useUpdateWorkspace } from "@/hooks/use-workspaces";
import { Button } from "@/components/base/buttons/button";
import { Input } from "@/components/base/input/input";
import {
  Modal,
  ModalBody,
  ModalFooter,
  ModalHeader,
} from "@/components/base/modal/modal";
import {
  SegmentedControl,
  SegmentedControlItem,
} from "@/components/base/segmented-control/segmented-control";
import { Textarea } from "@/components/base/textarea/textarea";
import { toast } from "@/components/base/toast/toast";
import { ConfirmDeleteModal } from "@/components/flux/shared/confirm-delete-modal";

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
  return (
    <Modal isOpen={isOpen} onOpenChange={onOpenChange}>
      {({ close }) =>
        workspace && (
          <WorkspaceSettings key={workspace.id} workspace={workspace} close={close} />
        )
      }
    </Modal>
  );
}

function WorkspaceSettings({
  workspace,
  close,
}: {
  workspace: Workspace;
  close: () => void;
}) {
  const router = useRouter();
  const updateWorkspace = useUpdateWorkspace();
  const deleteWorkspace = useDeleteWorkspace();

  const currentWorkspaceModel =
    CHAT_MODELS.find((m) => m === workspace.defaultModel) ?? CHAT_MODEL;

  const [deleteOpen, setDeleteOpen] = React.useState(false);
  const [title, setTitle] = React.useState(workspace.title);
  const [description, setDescription] = React.useState(workspace.description ?? "");
  const [model, setModel] = React.useState(currentWorkspaceModel);
  const [fieldErrors, setFieldErrors] = React.useState<Record<string, string>>(
    {},
  );

  const unchanged =
    title.trim() === workspace.title &&
    description.trim() === (workspace.description || "") &&
    model === currentWorkspaceModel;

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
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
      close();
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
    try {
      await deleteWorkspace.mutateAsync(workspace.id);
      toast.success("Workspace deleted", {
        description: `"${workspace.title}" and its contents were removed.`,
      });
      setDeleteOpen(false);
      close();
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
      <ModalHeader title="Workspace settings" />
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
            rows={2}
            resize="none"
            isInvalid={Boolean(fieldErrors.description)}
            hint={fieldErrors.description}
          />

          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-body-medium text-text-secondary">
              Default model
            </span>
            <SegmentedControl
              aria-label="Default model"
              selectedKeys={[model]}
              onSelectionChange={(keys) => {
                const next = CHAT_MODELS.find((id) => keys.has(id));
                if (next) setModel(next);
              }}
            >
              {CHAT_MODELS.map((id) => (
                <SegmentedControlItem key={id} id={id}>
                  {MODEL_LABELS[id]}
                </SegmentedControlItem>
              ))}
            </SegmentedControl>
          </div>
        </form>
      </ModalBody>
      <ModalFooter className="flex-row items-center justify-between sm:justify-between">
        <Button
          variant="danger"
          size="small"
          aria-label="Delete workspace"
          className="max-[360px]:[&>span]:hidden"
          leadingIcon={Delete02Icon}
          onClick={() => setDeleteOpen(true)}
        >
          Delete
        </Button>
        <div className="flex items-center gap-2">
          <Button variant="secondary" size="small" onClick={close}>
            Cancel
          </Button>
          <Button
            type="submit"
            size="small"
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

      <ConfirmDeleteModal
        isOpen={deleteOpen}
        onOpenChange={setDeleteOpen}
        title={`Delete ${workspace.title}`}
        description="This permanently removes the workspace, its sources, conversations, and artifacts."
        confirmLabel="Delete workspace"
        pendingLabel="Deleting…"
        onConfirm={handleDelete}
      />
    </>
  );
}
