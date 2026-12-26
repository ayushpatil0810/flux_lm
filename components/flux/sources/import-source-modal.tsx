"use client";

import { MAX_FILE_BYTES } from "@/lib/constants";
import * as React from "react";
import {
  RiCloseLine,
  RiFileExcel2Line,
  RiFilePdf2Line,
  RiFileWordLine,
  RiGlobalLine,
  RiLink,
  RiMarkdownLine,
  RiSlideshowLine,
  RiStickyNoteLine,
  RiUploadCloud2Line,
  RiYoutubeLine,
} from "@remixicon/react";

import { getErrorMessage, getFieldErrors } from "@/lib/api";
import {
  useImportFileSource,
  useImportTextSource,
  useImportWebsiteSource,
  useImportYoutubeSource,
} from "@/hooks/use-sources";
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
import { cx } from "@/utils/cx";


type FileExtension = "pdf" | "txt" | "md" | "docx" | "pptx" | "xlsx";

interface FileTypeInfo {
  label: string;
  mime: string;
  icon: typeof RiFilePdf2Line;
  colorClass: string;
}

const FILE_TYPE_MAP: Record<FileExtension, FileTypeInfo> = {
  pdf: {
    label: "PDF",
    mime: "application/pdf",
    icon: RiFilePdf2Line,
    colorClass: "text-text-error-primary",
  },
  docx: {
    label: "Word Document",
    mime: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    icon: RiFileWordLine,
    colorClass: "text-accent-600",
  },
  xlsx: {
    label: "Excel Spreadsheet",
    mime: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    icon: RiFileExcel2Line,
    colorClass: "text-state-success-text",
  },
  pptx: {
    label: "PowerPoint Presentation",
    mime: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
    icon: RiSlideshowLine,
    colorClass: "text-chart-4",
  },
  md: {
    label: "Markdown",
    mime: "text/markdown",
    icon: RiMarkdownLine,
    colorClass: "text-chart-5",
  },
  txt: {
    label: "Plain Text",
    mime: "text/plain",
    icon: RiStickyNoteLine,
    colorClass: "text-foreground-icon-secondary",
  },
};

const FORMAT_BADGES = [
  { icon: RiFilePdf2Line, label: "PDF", colorClass: "text-text-error-primary" },
  { icon: RiFileWordLine, label: "Word", colorClass: "text-accent-600" },
  { icon: RiFileExcel2Line, label: "Excel", colorClass: "text-state-success-text" },
  { icon: RiSlideshowLine, label: "PowerPoint", colorClass: "text-chart-4" },
  { icon: RiMarkdownLine, label: "Markdown", colorClass: "text-chart-5" },
  {
    icon: RiStickyNoteLine,
    label: "Text",
    colorClass: "text-foreground-icon-secondary",
  },
];

const ACCEPT_STRING =
  Object.values(FILE_TYPE_MAP)
    .map((t) => t.mime)
    .join(",") + ",.pdf,.txt,.md,.docx,.pptx,.xlsx";

function getFileExtension(filename: string): FileExtension | null {
  const ext = filename.toLowerCase().split(".").pop() ?? "";
  return ext in FILE_TYPE_MAP ? (ext as FileExtension) : null;
}

type UrlClassification =
  | { type: "youtube"; url: string }
  | { type: "website"; url: string }
  | null;

function detectUrlType(rawUrl: string): UrlClassification {
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;

  const isYoutube =
    /(?:https?:\/\/)?(?:www\.)?(?:youtube\.com\/(?:watch\?.*v=|shorts\/|embed\/)|youtu\.be\/)([\w-]{11})/i.test(
      trimmed,
    ) || /(?:youtube\.com|youtu\.be)/i.test(trimmed);

  if (isYoutube) {
    const normalized =
      trimmed.startsWith("http://") || trimmed.startsWith("https://")
        ? trimmed
        : `https://${trimmed}`;
    return { type: "youtube", url: normalized };
  }

  const isWebUrl =
    /^(https?:\/\/)?([a-zA-Z0-9-]+\.)+[a-zA-Z]{2,}([\/\w\.\-\?\=\&\%#~]*)?$/i.test(
      trimmed,
    ) ||
    trimmed.startsWith("http://") ||
    trimmed.startsWith("https://");

  if (isWebUrl) {
    const normalized =
      trimmed.startsWith("http://") || trimmed.startsWith("https://")
        ? trimmed
        : `https://${trimmed}`;
    return { type: "website", url: normalized };
  }

  return null;
}

function submitInBackground<TInput>(
  mutation: {
    mutate: (
      input: TInput,
      options?: { onError?: (error: unknown) => void },
    ) => void;
  },
  input: TInput,
  errorTitle: string,
  onDone: () => void,
) {
  onDone();
  mutation.mutate(input, {
    onError: (error) => {
      const fields = getFieldErrors(error);
      if (Object.keys(fields).length > 0) return;
      toast.error(errorTitle, { description: getErrorMessage(error) });
    },
  });
}

export interface ImportSourceModalProps {
  workspaceId: string;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onImported?: () => void;
}

export function ImportSourceModal({
  workspaceId,
  isOpen,
  onOpenChange,
  onImported,
}: ImportSourceModalProps) {
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const importFile = useImportFileSource(workspaceId);
  const importWebsite = useImportWebsiteSource(workspaceId);
  const importYoutube = useImportYoutubeSource(workspaceId);
  const importText = useImportTextSource(workspaceId);

  const [stagedFile, setStagedFile] = React.useState<File | null>(null);
  const [fileTitle, setFileTitle] = React.useState("");
  const [fileError, setFileError] = React.useState<string | null>(null);
  const [isDragOver, setIsDragOver] = React.useState(false);

  const [linkInput, setLinkInput] = React.useState("");
  const [linkTitle, setLinkTitle] = React.useState("");

  const [noteOpen, setNoteOpen] = React.useState(false);
  const [noteTitle, setNoteTitle] = React.useState("");
  const [noteContent, setNoteContent] = React.useState("");
  const [noteFormat, setNoteFormat] = React.useState<"TEXT" | "MARKDOWN">(
    "TEXT",
  );

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen) {
      setStagedFile(null);
      setFileTitle("");
      setFileError(null);
      setLinkInput("");
      setLinkTitle("");
      setNoteOpen(false);
      setNoteTitle("");
      setNoteContent("");
      setIsDragOver(false);
    }
    onOpenChange(nextOpen);
  };

  const closeAndComplete = () => {
    handleOpenChange(false);
    onImported?.();
  };

  const stageCandidateFile = React.useCallback((candidate: File) => {
    const ext = getFileExtension(candidate.name);
    if (!ext) {
      setStagedFile(null);
      setFileError(
        "Unsupported file type. Supported: PDF, Word (.docx), Excel (.xlsx), PowerPoint (.pptx), Markdown (.md), plain text (.txt).",
      );
      return;
    }
    if (candidate.size > MAX_FILE_BYTES) {
      setStagedFile(null);
      setFileError("File size must be under 50 MB.");
      return;
    }
    setFileError(null);
    setStagedFile(candidate);
  }, []);

  React.useEffect(() => {
    if (!isOpen) return;

    function handlePaste(e: ClipboardEvent) {
      const activeElement = document.activeElement;
      if (
        activeElement instanceof HTMLInputElement ||
        activeElement instanceof HTMLTextAreaElement
      ) {
        return;
      }

      const files = e.clipboardData?.files;
      if (files && files.length > 0) {
        stageCandidateFile(files[0]);
        return;
      }

      const pastedText = e.clipboardData?.getData("text")?.trim();
      if (
        pastedText &&
        (pastedText.startsWith("http") ||
          pastedText.includes("youtube") ||
          pastedText.includes("youtu.be"))
      ) {
        setLinkInput(pastedText);
      }
    }

    window.addEventListener("paste", handlePaste);
    return () => window.removeEventListener("paste", handlePaste);
  }, [isOpen, stageCandidateFile]);

  const urlClassification = React.useMemo(
    () => detectUrlType(linkInput),
    [linkInput],
  );
  const stagedFileExt = stagedFile ? getFileExtension(stagedFile.name) : null;
  const stagedFileInfo = stagedFileExt ? FILE_TYPE_MAP[stagedFileExt] : null;

  function handleUploadFile(event: React.FormEvent) {
    event.preventDefault();
    if (!stagedFile || !stagedFileExt) return;
    const info = FILE_TYPE_MAP[stagedFileExt];

    toast.success(`${info.label} added`, {
      description: "Flux is processing the document.",
    });

    submitInBackground(
      importFile,
      {
        file: stagedFile,
        title: fileTitle.trim() || undefined,
        extension: stagedFileExt,
      },
      `Could not add ${info.label}`,
      closeAndComplete,
    );
  }

  function handleImportLink(event: React.FormEvent) {
    event.preventDefault();
    if (!urlClassification) return;

    if (urlClassification.type === "youtube") {
      toast.success("Video added", {
        description: "Flux is loading the video transcript.",
      });
      submitInBackground(
        importYoutube,
        {
          url: urlClassification.url,
          title: linkTitle.trim() || undefined,
        },
        "Could not add video",
        closeAndComplete,
      );
    } else {
      toast.success("Website added", {
        description: "Flux is loading the webpage.",
      });
      submitInBackground(
        importWebsite,
        {
          url: urlClassification.url,
          title: linkTitle.trim() || undefined,
        },
        "Could not add website",
        closeAndComplete,
      );
    }
  }

  function handleSaveNote(event: React.FormEvent) {
    event.preventDefault();
    if (!noteTitle.trim() || !noteContent.trim()) return;

    toast.success("Note added", {
      description: "Note saved to your workspace.",
    });

    submitInBackground(
      importText,
      {
        title: noteTitle.trim(),
        content: noteContent,
        type: noteFormat,
      },
      "Could not add note",
      closeAndComplete,
    );
  }

  return (
    <Modal size="lg" isOpen={isOpen} onOpenChange={handleOpenChange}>
      <ModalHeader
        title="Add sources"
        description="Import documents, web links, YouTube videos, or raw notes."
      />

      <ModalBody className="flex flex-col gap-5">
        {/* 1. File Upload */}
        {stagedFile && stagedFileInfo ? (
          <form
            onSubmit={handleUploadFile}
            className="flex flex-col gap-3 rounded-2xl bg-background-secondary-default p-4"
          >
            <div className="flex items-center justify-between gap-3 rounded-xl bg-background-primary-default p-3 shadow-2xs">
              <div className="flex min-w-0 items-center gap-3">
                <stagedFileInfo.icon
                  className={cx("size-6 shrink-0", stagedFileInfo.colorClass)}
                  aria-hidden
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-body-2-medium text-text-primary">
                    {stagedFile.name}
                  </p>
                  <p className="font-mono text-caption-1-regular text-text-tertiary">
                    {stagedFileInfo.label} ·{" "}
                    {(stagedFile.size / (1024 * 1024)).toFixed(1)} MB
                  </p>
                </div>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="xs"
                iconOnly
                leadingIcon={RiCloseLine}
                aria-label="Remove staged file"
                onClick={() => {
                  setStagedFile(null);
                  setFileTitle("");
                  setFileError(null);
                }}
              />
            </div>

            <Input
              size="small"
              label="Custom title"
              placeholder="Optional display title"
              value={fileTitle}
              onChange={setFileTitle}
              maxLength={200}
            />

            <div className="flex items-center justify-between pt-1">
              <Button
                type="button"
                variant="ghost"
                size="small"
                onClick={() => fileInputRef.current?.click()}
              >
                Change file
              </Button>
              <Button
                type="submit"
                size="small"
                disabled={importFile.isPending}
              >
                Upload {stagedFileInfo.label}
              </Button>
            </div>
          </form>
        ) : (
          <div>
            <div
              role="button"
              tabIndex={0}
              aria-label="Upload document dropzone"
              onClick={() => fileInputRef.current?.click()}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  fileInputRef.current?.click();
                }
              }}
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragOver(true);
              }}
              onDragLeave={() => setIsDragOver(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsDragOver(false);
                const file = e.dataTransfer.files?.[0];
                if (file) {
                  stageCandidateFile(file);
                  return;
                }
                const droppedText = e.dataTransfer.getData("text")?.trim();
                if (
                  droppedText &&
                  (droppedText.startsWith("http") ||
                    droppedText.includes("youtu"))
                ) {
                  setLinkInput(droppedText);
                }
              }}
              className={cx(
                "group flex cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed px-4 py-7 text-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring",
                isDragOver
                  ? "border-foreground-icon-secondary bg-background-secondary-hover"
                  : "border-border-button-default bg-background-secondary-default hover:border-border-button-hover hover:bg-background-secondary-hover",
              )}
            >
              <span className="mb-2.5 flex size-10 items-center justify-center rounded-xl bg-file-upload-icon-background text-file-upload-icon-foreground shadow-2xs transition-colors group-hover:text-file-upload-icon-foreground-hover">
                <RiUploadCloud2Line className="size-5" aria-hidden />
              </span>
              <p className="text-body-2-medium text-text-primary">
                Drop file to upload, or{" "}
                <span className="underline underline-offset-2">browse</span>
              </p>
              <p className="mt-0.5 text-caption-1-regular text-text-tertiary">
                PDF, Word, Excel, PowerPoint, Markdown, or text up to 50 MB
              </p>

              <div className="mt-4 flex items-center justify-center gap-3">
                {FORMAT_BADGES.map(({ icon: Icon, label, colorClass }) => (
                  <span
                    key={label}
                    title={label}
                    className="flex size-7 items-center justify-center rounded-lg bg-background-primary-default shadow-2xs"
                  >
                    <Icon className={cx("size-4", colorClass)} aria-hidden />
                  </span>
                ))}
              </div>
            </div>

            {fileError ? (
              <p
                role="alert"
                className="mt-2 px-1 text-caption-1-medium text-text-error-primary"
              >
                {fileError}
              </p>
            ) : null}
          </div>
        )}

        <input
          ref={fileInputRef}
          type="file"
          accept={ACCEPT_STRING}
          className="sr-only"
          aria-label="Upload document"
          onChange={(e) => {
            const picked = e.target.files?.[0];
            if (picked) stageCandidateFile(picked);
            e.target.value = "";
          }}
        />

        {/* 2. Link Input */}
        <form onSubmit={handleImportLink} className="flex flex-col gap-2.5">
          <div className="flex items-end gap-2">
            <div className="min-w-0 flex-1">
              <Input
                label="Web page or YouTube link"
                leadingIcon={
                  urlClassification?.type === "youtube"
                    ? RiYoutubeLine
                    : urlClassification?.type === "website"
                      ? RiGlobalLine
                      : RiLink
                }
                placeholder="https://..."
                value={linkInput}
                onChange={setLinkInput}
              />
            </div>
            <Button
              type="submit"
              variant="secondary"
              size="medium"
              disabled={!urlClassification || importWebsite.isPending || importYoutube.isPending}
            >
              Import
            </Button>
          </div>

          {urlClassification ? (
            <Input
              size="small"
              placeholder="Custom title (optional)"
              aria-label="Custom link title"
              value={linkTitle}
              onChange={setLinkTitle}
              maxLength={200}
            />
          ) : null}
        </form>

        {/* 3. Raw Text / Markdown Note */}
        {!noteOpen ? (
          <div className="flex justify-center border-t border-separator-border pt-3">
            <Button
              type="button"
              variant="ghost"
              size="small"
              leadingIcon={RiStickyNoteLine}
              onClick={() => setNoteOpen(true)}
            >
              Paste text or Markdown
            </Button>
          </div>
        ) : (
          <form
            onSubmit={handleSaveNote}
            className="flex flex-col gap-3 rounded-2xl bg-background-secondary-default p-4"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-body-2-semibold text-text-primary">
                Raw text note
              </span>
              <SegmentedControl
                aria-label="Note format"
                selectedKeys={[noteFormat]}
                onSelectionChange={(keys) => {
                  const next = [...(keys as Set<string>)][0];
                  if (next === "TEXT" || next === "MARKDOWN") {
                    setNoteFormat(next);
                  }
                }}
              >
                <SegmentedControlItem id="TEXT">Plain text</SegmentedControlItem>
                <SegmentedControlItem id="MARKDOWN">
                  Markdown
                </SegmentedControlItem>
              </SegmentedControl>
            </div>

            <Input
              size="small"
              label="Title"
              placeholder="Meeting notes, excerpt, or summary..."
              isRequired
              value={noteTitle}
              onChange={setNoteTitle}
              maxLength={200}
            />

            <Textarea
              label="Content"
              placeholder="Type or paste Markdown or plain text..."
              rows={4}
              value={noteContent}
              onChange={setNoteContent}
            />

            <div className="flex items-center justify-end gap-2">
              <Button
                type="button"
                variant="ghost"
                size="small"
                onClick={() => setNoteOpen(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                size="small"
                disabled={importText.isPending || !noteTitle.trim() || !noteContent.trim()}
              >
                Save note
              </Button>
            </div>
          </form>
        )}
      </ModalBody>

      <ModalFooter>
        <Button
          type="button"
          variant="ghost"
          size="small"
          onClick={() => handleOpenChange(false)}
        >
          Close
        </Button>
      </ModalFooter>
    </Modal>
  );
}
