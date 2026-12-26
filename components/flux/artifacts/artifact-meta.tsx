import * as React from "react";
import {
  News01Icon,
  CheckmarkCircle02Icon,
  File02Icon,
  WorkflowCircle01Icon,
  BubbleChatQuestionIcon,
  Layers01Icon,
} from "@/components/foundations/icons";

import type { ArtifactType } from "@/lib/api";
import { cx } from "@/utils/cx";

export const ARTIFACT_TYPE_ICONS: Record<
  ArtifactType,
  typeof File02Icon
> = {
  SUMMARY: File02Icon,
  TAKEAWAYS: CheckmarkCircle02Icon,
  FLASHCARDS: Layers01Icon,
  QUIZ: BubbleChatQuestionIcon,
  MINDMAP: WorkflowCircle01Icon,
  REPORT: News01Icon,
};

export const ARTIFACT_TYPE_LABELS: Record<ArtifactType, string> = {
  SUMMARY: "Summary",
  TAKEAWAYS: "Key takeaways",
  FLASHCARDS: "Flashcards",
  QUIZ: "Quiz",
  MINDMAP: "Mind map",
  REPORT: "Report",
};

export const ARTIFACT_TYPE_DESCRIPTIONS: Record<ArtifactType, string> = {
  SUMMARY: "A tight prose overview of the material.",
  TAKEAWAYS: "The main points as a scannable list.",
  FLASHCARDS: "Prompt and answer cards for review.",
  QUIZ: "Multiple-choice questions with explanations.",
  MINDMAP: "A hierarchical outline of the concepts.",
  REPORT: "A longer, structured write-up with sections.",
};

export const ARTIFACT_TYPE_ORDER: ArtifactType[] = [
  "SUMMARY",
  "TAKEAWAYS",
  "FLASHCARDS",
  "QUIZ",
  "MINDMAP",
  "REPORT",
];

export const ARTIFACT_TYPE_COLOR_CLASSES: Record<ArtifactType, string> = {
  SUMMARY: "text-status-blue-text",
  TAKEAWAYS: "text-status-lime-text",
  FLASHCARDS: "text-status-purple-text",
  QUIZ: "text-status-rose-text",
  MINDMAP: "text-status-cyan-text",
  REPORT: "text-status-orange-text",
};

export function cleanArtifactTitle(title: string): string {
  if (!title) return "";
  return title
    .replace(
      /\s*·\s*(\d{1,4}[-/.]\d{1,2}[-/.]\d{1,4}|\d{1,2}[-/.]\d{1,2}[-/.]\d{1,4}|[A-Za-z]{3,9}\s+\d{1,2}(?:st|nd|rd|th)?,?\s*\d{4}|\d{1,2}\s+[A-Za-z]{3,9},?\s*\d{4}).*$/,
      "",
    )
    .replace(/\s*·\s*\d{1,4}[-/.]\d{1,2}.*$/, "")
    .trim();
}

export function ArtifactTypeIcon({
  type,
  className,
}: {
  type: ArtifactType;
  className?: string;
}) {
  const Icon = ARTIFACT_TYPE_ICONS[type];
  return (
    <Icon
      className={cx("size-4.5 shrink-0", ARTIFACT_TYPE_COLOR_CLASSES[type], className)}
      aria-hidden
    />
  );
}
