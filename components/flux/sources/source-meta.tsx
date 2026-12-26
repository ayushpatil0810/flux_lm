import * as React from "react";
import {
  Xls01Icon,
  Pdf01Icon,
  File02Icon,
  Doc01Icon,
  Globe02Icon,
  TextSquareIcon,
  Presentation01Icon,
  Note01Icon,
  YoutubeIcon,
} from "@/components/foundations/icons";

import type { Source, SourceType } from "@/lib/api";
import { cx } from "@/utils/cx";

export type SourceFormat =
  | "pdf"
  | "xlsx"
  | "pptx"
  | "docx"
  | "md"
  | "youtube"
  | "website"
  | "text";

export const SOURCE_TYPE_LABELS: Record<SourceType, string> = {
  PDF: "PDF",
  WEBSITE: "Website",
  YOUTUBE: "YouTube",
  TEXT: "Text",
  MARKDOWN: "Markdown",
};

export function displayUrl(url: string): string {
  return url.replace(/^https?:\/\//, "").replace(/\/$/, "");
}

export function getSourceFormat(
  source: (Pick<Source, "type" | "metadata"> & { title?: string }) | null,
): SourceFormat {
  if (!source) return "text";
  if (source.type === "PDF") return "pdf";
  if (source.type === "YOUTUBE") return "youtube";
  if (source.type === "WEBSITE") return "website";

  const originalFilename =
    typeof source.metadata?.originalFilename === "string"
      ? source.metadata.originalFilename.toLowerCase()
      : (source.title || "").toLowerCase();

  if (originalFilename.endsWith(".xlsx") || originalFilename.endsWith(".xls")) {
    return "xlsx";
  }
  if (originalFilename.endsWith(".pptx") || originalFilename.endsWith(".ppt")) {
    return "pptx";
  }
  if (originalFilename.endsWith(".docx") || originalFilename.endsWith(".doc")) {
    return "docx";
  }
  if (source.type === "MARKDOWN" || originalFilename.endsWith(".md")) {
    return "md";
  }
  return "text";
}

export function SourceTypeIcon({
  source,
  className,
}: {
  source: Pick<Source, "type" | "metadata">;
  className?: string;
}) {
  const format = getSourceFormat(source);

  switch (format) {
    case "pdf":
      return (
        <Pdf01Icon
          className={cx("size-4.5 shrink-0 text-text-error-primary", className)}
          aria-hidden
        />
      );
    case "website":
      return (
        <Globe02Icon
          className={cx("size-4.5 shrink-0 text-accent-600", className)}
          aria-hidden
        />
      );
    case "youtube":
      return (
        <YoutubeIcon
          className={cx("size-4.5 shrink-0 text-text-error-primary", className)}
          aria-hidden
        />
      );
    case "docx":
      return (
        <Doc01Icon
          className={cx("size-4.5 shrink-0 text-accent-600", className)}
          aria-hidden
        />
      );
    case "xlsx":
      return (
        <Xls01Icon
          className={cx("size-4.5 shrink-0 text-state-success-text", className)}
          aria-hidden
        />
      );
    case "pptx":
      return (
        <Presentation01Icon
          className={cx("size-4.5 shrink-0 text-chart-4", className)}
          aria-hidden
        />
      );
    case "md":
      return (
        <TextSquareIcon
          className={cx("size-4.5 shrink-0 text-chart-5", className)}
          aria-hidden
        />
      );
    default:
      return (
        <Note01Icon
          className={cx("size-4.5 shrink-0 text-foreground-icon-secondary", className)}
          aria-hidden
        />
      );
  }
}

export { File02Icon };
