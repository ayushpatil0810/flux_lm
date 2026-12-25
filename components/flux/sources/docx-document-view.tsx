"use client";

import * as React from "react";

import type { Source } from "@/lib/api";
import { FluxMarkdown } from "@/components/flux/shared/flux-markdown";

// Preserve document structure without importing attributes, embeds or active HTML.
const tags = new Set(["p", "strong", "em", "b", "i", "u", "s", "br", "h1", "h2", "h3", "h4",
  "ul", "ol", "li", "blockquote", "table", "thead", "tbody", "tr", "th", "td", "sup", "sub", "pre", "code"]);

function documentNodes(node: Node): React.ReactNode {
  return Array.from(node.childNodes, (child, key): React.ReactNode => {
    if (child.nodeType === Node.TEXT_NODE) return child.textContent;
    const tag = child.nodeName.toLowerCase();
    if (tag === "br") return <br key={key} />;
    if (!tags.has(tag)) return tag === "a" ? child.textContent : null;
    return React.createElement(tag, { key }, documentNodes(child));
  });
}

export function DocxDocumentView({ source }: { source: Source }) {
  const docxHtml =
    typeof source.metadata?.docxHtml === "string"
      ? source.metadata.docxHtml
      : null;
  const content = source.content || "";

  const cleanHtml = React.useMemo(() => {
    if (!docxHtml || typeof document === "undefined") return null;
    const template = document.createElement("template");
    template.innerHTML = docxHtml;
    return documentNodes(template.content);
  }, [docxHtml]);

  return (
    <div className="p-3.5 sm:p-4">
      {cleanHtml ? (
        <div
          className="max-w-none space-y-3 text-body-regular leading-relaxed text-text-primary [&_blockquote]:border-s-2 [&_blockquote]:border-accent-500 [&_blockquote]:ps-3 [&_blockquote]:italic [&_h1]:mt-4 [&_h1]:mb-2 [&_h1]:text-title-3-semibold [&_h2]:mt-3.5 [&_h2]:mb-1.5 [&_h2]:text-headline-semibold [&_h3]:mt-3 [&_h3]:mb-1 [&_h3]:text-body-semibold [&_ol]:list-decimal [&_ol]:space-y-1 [&_ol]:ps-5 [&_p]:mb-2.5 [&_table]:w-full [&_table]:border-collapse [&_table]:text-body-2-regular [&_td]:border [&_td]:border-separator-border [&_td]:p-2 [&_th]:border [&_th]:border-border-table [&_th]:bg-background-primary-default [&_th]:p-2 [&_th]:font-semibold [&_ul]:list-disc [&_ul]:space-y-1 [&_ul]:ps-5"
        >{cleanHtml}</div>
      ) : content ? (
        <FluxMarkdown content={content} />
      ) : (
        <p className="text-body-2-regular italic text-text-tertiary">
          No document content available.
        </p>
      )}
    </div>
  );
}
