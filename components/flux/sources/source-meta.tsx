import * as React from "react";
import {
  RiFileExcel2Line,
  RiFilePdf2Line,
  RiFileTextLine,
  RiFileWordLine,
  RiGlobalLine,
  RiMarkdownLine,
  RiSlideshowLine,
  RiStickyNoteLine,
  RiYoutubeLine,
} from "@remixicon/react";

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
        <RiFilePdf2Line
          className={cx("size-4.5 shrink-0 text-text-error-primary", className)}
          aria-hidden
        />
      );
    case "website":
      return (
        <RiGlobalLine
          className={cx("size-4.5 shrink-0 text-accent-600", className)}
          aria-hidden
        />
      );
    case "youtube":
      return (
        <RiYoutubeLine
          className={cx("size-4.5 shrink-0 text-text-error-primary", className)}
          aria-hidden
        />
      );
    case "docx":
      return (
        <RiFileWordLine
          className={cx("size-4.5 shrink-0 text-accent-600", className)}
          aria-hidden
        />
      );
    case "xlsx":
      return (
        <RiFileExcel2Line
          className={cx("size-4.5 shrink-0 text-state-success-text", className)}
          aria-hidden
        />
      );
    case "pptx":
      return (
        <RiSlideshowLine
          className={cx("size-4.5 shrink-0 text-chart-4", className)}
          aria-hidden
        />
      );
    case "md":
      return (
        <RiMarkdownLine
          className={cx("size-4.5 shrink-0 text-chart-5", className)}
          aria-hidden
        />
      );
    default:
      return (
        <RiStickyNoteLine
          className={cx("size-4.5 shrink-0 text-foreground-icon-secondary", className)}
          aria-hidden
        />
      );
  }
}

export { RiFileTextLine };
