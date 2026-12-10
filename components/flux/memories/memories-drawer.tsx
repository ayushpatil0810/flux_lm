"use client";

import * as React from "react";
import {
  RiAddLine,
  RiBrainLine,
  RiDeleteBinLine,
  RiEditLine,
  RiMoreLine,
} from "@remixicon/react";

import { getErrorMessage, getFieldErrors, type MemoryItem } from "@/lib/api";
import { formatDate } from "@/lib/utils";
import {
  useCreateMemory,
  useDeleteMemory,
  useMemories,
  useUpdateMemory,
} from "@/hooks/use-memories";
import { Button } from "@/components/base/buttons/button";
import {
  Drawer,
  DrawerBody,
  DrawerHeader,
} from "@/components/base/drawer/drawer";
import {
  Dropdown,
  DropdownItem,
  DropdownPopover,
  DropdownTrigger,
} from "@/components/base/dropdown/dropdown";
import {
  Modal,
  ModalBody,
  ModalFooter,
  ModalHeader,
} from "@/components/base/modal/modal";
import { Spinner } from "@/components/base/spinner/spinner";
import { Textarea } from "@/components/base/textarea/textarea";
import { toast } from "@/components/base/toast/toast";
import { ConfirmDeleteModal } from "@/components/flux/shared/confirm-delete-modal";
import {
  EmptyState,
  ErrorState,
  LoadingState,
} from "@/components/flux/shared/state-cards";
import { cx } from "@/utils/cx";

function memoryDateLine(memory: MemoryItem): string | null {
  if (
    memory.updated_at &&
    memory.created_at &&
    memory.updated_at !== memory.created_at
  ) {
    return `Updated ${formatDate(memory.updated_at)}`;
  }
  if (memory.created_at) return `Added ${formatDate(memory.created_at)}`;
  return null;
}

function MemoryFormModal({
  isOpen,
  onOpenChange,
  memory,
}: {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  memory?: MemoryItem;
}) {
  const createMemory = useCreateMemory();
  const updateMemory = useUpdateMemory();

  const [text, setText] = React.useState(memory?.memory ?? "");
  const [fieldError, setFieldError] = React.useState<string | null>(null);

  const isEdit = memory !== undefined;
  const isPending = createMemory.isPending || updateMemory.isPending;

  React.useEffect(() => {
    if (isOpen) {
      setText(memory?.memory ?? "");
      setFieldError(null);
    }
  }, [isOpen, memory]);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFieldError(null);
    const value = text.trim();
    try {
      if (isEdit && memory.id) {
        await updateMemory.mutateAsync({ id: memory.id, text: value });
        toast.success("Memory updated");
      } else {
        await createMemory.mutateAsync(value);
        toast.success("Memory added");
      }
      onOpenChange(false);
    } catch (error) {
      const fields = getFieldErrors(error);
      if (fields.text) {
        setFieldError(fields.text);
      } else {
        toast.error(
          isEdit ? "Could not update memory" : "Could not add memory",
          { description: getErrorMessage(error) },
        );
      }
    }
  }

  return (
    <Modal isOpen={isOpen} onOpenChange={onOpenChange} size="md">
      {({ close }) => (
        <>
          <ModalHeader
            icon={RiBrainLine}
            title={isEdit ? "Edit memory" : "Add memory"}
            description="Preferences and facts Flux carries across conversations."
          />
          <ModalBody>
            <form
              id="flux-memory-form"
              onSubmit={handleSubmit}
              className="flex flex-col gap-3"
            >
              <Textarea
                label="Memory"
                rows={4}
                autoFocus
                value={text}
                onChange={setText}
                maxLength={1000}
                showCount
                resize="none"
                placeholder="e.g. I prefer concise answers with TypeScript examples."
                isInvalid={Boolean(fieldError)}
                hint={fieldError ?? undefined}
              />
            </form>
          </ModalBody>
          <ModalFooter>
            <Button variant="secondary" onClick={close}>
              Cancel
            </Button>
            <Button
              type="submit"
              form="flux-memory-form"
              disabled={isPending || text.trim().length === 0}
            >
              {isPending ? "Saving…" : isEdit ? "Save" : "Add memory"}
            </Button>
          </ModalFooter>
        </>
      )}
    </Modal>
  );
}

function MemoryRow({
  memory,
  onEdit,
  onDelete,
}: {
  memory: MemoryItem;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const [menuOpen, setMenuOpen] = React.useState(false);
  const dateLine = memoryDateLine(memory);

  return (
    <li
      className={cx(
        "flex items-start justify-between gap-3 rounded-2xl border border-border-button-default bg-background-primary-default p-3.5 transition-colors",
        memory.isOptimistic && "opacity-60",
      )}
    >
      <div className="min-w-0 flex-1">
        <p className="flex items-center gap-2 text-body-regular text-text-primary">
          <span className="break-words">{memory.memory}</span>
          {memory.isOptimistic ? <Spinner size="xs" /> : null}
        </p>
        {dateLine ? (
          <p className="mt-1 text-caption-1-regular text-text-tertiary">
            {dateLine}
          </p>
        ) : null}
      </div>

      {!memory.isOptimistic ? (
        <Dropdown isOpen={menuOpen} onOpenChange={setMenuOpen}>
          <DropdownTrigger
            aria-label="Memory options"
            className="flex size-8 shrink-0 items-center justify-center rounded-lg text-foreground-icon-secondary transition-colors hover:bg-background-secondary-hover hover:text-foreground-icon-primary"
          >
            <RiMoreLine className="size-4" aria-hidden />
          </DropdownTrigger>
          <DropdownPopover
            aria-label="Memory actions"
            placement="bottom end"
            variant="compact"
            className="w-40"
          >
            <DropdownItem
              onSelect={() => {
                setMenuOpen(false);
                onEdit();
              }}
            >
              <RiEditLine
                className="size-4 shrink-0 text-foreground-icon-secondary"
                aria-hidden
              />
              <span>Edit</span>
            </DropdownItem>
            <DropdownItem
              onSelect={() => {
                setMenuOpen(false);
                onDelete();
              }}
              className="text-text-error-primary"
            >
              <RiDeleteBinLine className="size-4 shrink-0" aria-hidden />
              <span>Delete</span>
            </DropdownItem>
          </DropdownPopover>
        </Dropdown>
      ) : null}
    </li>
  );
}

export interface MemoriesDrawerProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
}

export function MemoriesDrawer({ isOpen, onOpenChange }: MemoriesDrawerProps) {
  const { data: memories, isPending, isError, error, refetch } = useMemories();
  const deleteMemory = useDeleteMemory();

  const [addOpen, setAddOpen] = React.useState(false);
  const [editTarget, setEditTarget] = React.useState<MemoryItem | null>(null);
  const [deleteTarget, setDeleteTarget] = React.useState<MemoryItem | null>(
    null,
  );

  async function confirmDelete() {
    if (!deleteTarget?.id) return;
    try {
      await deleteMemory.mutateAsync(deleteTarget.id);
      toast.success("Memory deleted");
      setDeleteTarget(null);
    } catch (deleteError) {
      toast.error("Could not delete memory", {
        description: getErrorMessage(deleteError),
      });
      throw deleteError;
    }
  }

  return (
    <>
      <Drawer isOpen={isOpen} onOpenChange={onOpenChange} placement="end" size="md">
        {() => (
          <>
            <DrawerHeader
              title="Memories"
              description="Context Flux remembers across conversations."
            />
            <DrawerBody>
              {isPending ? (
                <LoadingState label="Loading memories" />
              ) : isError ? (
                <ErrorState
                  title="Could not load memories"
                  message={getErrorMessage(error)}
                  onRetry={() => refetch()}
                />
              ) : memories.length === 0 ? (
                <EmptyState
                  icon={RiBrainLine}
                  title="No memories yet"
                  description="Memories accumulate automatically from chat or can be added manually."
                  action={
                    <Button
                      size="small"
                      leadingIcon={RiAddLine}
                      onClick={() => setAddOpen(true)}
                    >
                      Add memory
                    </Button>
                  }
                />
              ) : (
                <div className="flex flex-col gap-3">
                  <div className="flex items-center justify-between">
                    <span className="text-caption-1-semibold text-text-tertiary">
                      {memories.length}{" "}
                      {memories.length === 1 ? "memory" : "memories"}
                    </span>
                    <Button
                      size="small"
                      leadingIcon={RiAddLine}
                      onClick={() => setAddOpen(true)}
                    >
                      Add memory
                    </Button>
                  </div>
                  <ul className="flex flex-col gap-2">
                    {memories.map((memory, index) => (
                      <MemoryRow
                        key={memory.id ?? index}
                        memory={memory}
                        onEdit={() => setEditTarget(memory)}
                        onDelete={() => setDeleteTarget(memory)}
                      />
                    ))}
                  </ul>
                </div>
              )}
            </DrawerBody>
          </>
        )}
      </Drawer>

      <MemoryFormModal isOpen={addOpen} onOpenChange={setAddOpen} />
      <MemoryFormModal
        key={editTarget?.id ?? "edit-closed"}
        isOpen={editTarget !== null}
        onOpenChange={(open) => {
          if (!open) setEditTarget(null);
        }}
        memory={editTarget ?? undefined}
      />
      <ConfirmDeleteModal
        isOpen={deleteTarget !== null}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
        title="Delete memory"
        confirmLabel="Delete memory"
        pendingLabel="Deleting…"
        onConfirm={confirmDelete}
      />
    </>
  );
}
