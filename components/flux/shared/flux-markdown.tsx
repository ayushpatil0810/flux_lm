"use client";

import * as React from "react";
import { RiCheckLine, RiFileCopyLine } from "@remixicon/react";
import { Highlight, type PrismTheme } from "prism-react-renderer";
import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";

import { Button } from "@/components/base/buttons/button";
import { toast } from "@/components/base/toast/toast";
import { cx } from "@/utils/cx";

const codeTheme: PrismTheme = {
  plain: {
    color: "var(--color-text-primary)",
    backgroundColor: "transparent",
  },
  styles: [
    {
      types: ["comment", "prolog", "doctype", "cdata"],
      style: { color: "var(--color-text-tertiary)", fontStyle: "italic" },
    },
    {
      types: ["keyword", "tag", "selector", "boolean", "number"],
      style: { color: "var(--color-accent-600)" },
    },
    {
      types: ["string", "char", "attr-value", "inserted"],
      style: { color: "var(--color-state-success-text)" },
    },
    {
      types: ["function", "class-name", "property", "builtin"],
      style: { color: "var(--color-text-primary)", fontWeight: "600" },
    },
  ],
};

function FluxCodeBlock({
  code,
  language = "text",
}: {
  code: string;
  language?: string;
}) {
  const [copied, setCopied] = React.useState(false);
  const timerRef = React.useRef<ReturnType<typeof setTimeout> | undefined>(
    undefined,
  );

  React.useEffect(() => () => clearTimeout(timerRef.current), []);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => setCopied(false), 1800);
    } catch {
      toast.error("Could not copy code");
    }
  }

  return (
    <div className="my-3 min-w-0 overflow-hidden rounded-2xl border border-border-button-default bg-background-primary-default">
      <div className="flex min-h-9 items-center justify-between gap-2 border-b border-separator-border px-3.5 py-1.5">
        <span className="truncate font-mono text-caption-1-medium text-text-tertiary">
          {language}
        </span>
        <Button
          type="button"
          variant="ghost"
          size="xs"
          leadingIcon={copied ? RiCheckLine : RiFileCopyLine}
          aria-label={copied ? "Code copied" : "Copy code"}
          onClick={() => void handleCopy()}
        >
          {copied ? "Copied" : "Copy"}
        </Button>
      </div>
      <div className="overflow-x-auto p-3.5">
        <Highlight theme={codeTheme} code={code} language={language}>
          {({ className, style, tokens, getLineProps, getTokenProps }) => (
            <pre
              className={cx("font-mono text-body-2-regular leading-relaxed", className)}
              style={style}
            >
              {tokens.map((line, i) => (
                <div key={i} {...getLineProps({ line })}>
                  {line.map((token, key) => (
                    <span key={key} {...getTokenProps({ token })} />
                  ))}
                </div>
              ))}
            </pre>
          )}
        </Highlight>
      </div>
    </div>
  );
}

const baseComponents: Components = {
  h1: ({ children }) => (
    <h1 className="mt-5 mb-2 text-title-3-semibold text-text-primary first:mt-0">
      {children}
    </h1>
  ),
  h2: ({ children }) => (
    <h2 className="mt-4 mb-2 text-headline-semibold text-text-primary first:mt-0">
      {children}
    </h2>
  ),
  h3: ({ children }) => (
    <h3 className="mt-3.5 mb-1.5 text-body-semibold text-text-primary first:mt-0">
      {children}
    </h3>
  ),
  h4: ({ children }) => (
    <h4 className="mt-3 mb-1 text-body-medium text-text-primary first:mt-0">
      {children}
    </h4>
  ),
  p: ({ children }) => (
    <p className="text-body-regular leading-relaxed text-text-primary [&:not(:last-child)]:mb-3">
      {children}
    </p>
  ),
  ul: ({ children }) => (
    <ul className="mb-3 list-disc space-y-1.5 ps-5 text-body-regular leading-relaxed text-text-primary last:mb-0">
      {children}
    </ul>
  ),
  ol: ({ children }) => (
    <ol className="mb-3 list-decimal space-y-1.5 ps-5 text-body-regular leading-relaxed text-text-primary last:mb-0">
      {children}
    </ol>
  ),
  li: ({ children }) => <li className="ps-0.5">{children}</li>,
  blockquote: ({ children }) => (
    <blockquote className="my-3 border-s-2 border-accent-500 ps-3.5 text-body-regular italic text-text-secondary">
      {children}
    </blockquote>
  ),
  hr: () => <hr className="my-4 border-separator-border" />,
  strong: ({ children }) => (
    <strong className="font-semibold text-text-primary">{children}</strong>
  ),
  code: ({ className, children, ...props }) => {
    const isBlock = Boolean(className?.includes("language-"));
    if (isBlock) {
      return (
        <code className={className} {...props}>
          {children}
        </code>
      );
    }
    return (
      <code
        className="rounded-md border border-separator-border bg-background-primary-default px-1.5 py-0.5 font-mono text-[0.875em] text-text-primary"
        {...props}
      >
        {children}
      </code>
    );
  },
  table: ({ node: _node, children, ...props }) => (
    <div
      role="region"
      aria-label="Markdown table"
      tabIndex={0}
      className="my-3 max-w-full overflow-x-auto rounded-2xl border border-border-table bg-background-primary-default focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring"
    >
      <table
        className="w-full border-collapse text-start text-body-2-regular text-text-primary"
        {...props}
      >
        {children}
      </table>
    </div>
  ),
  thead: ({ children }) => (
    <thead className="border-b border-border-table bg-background-secondary-default text-caption-1-semibold text-text-secondary">
      {children}
    </thead>
  ),
  th: ({ children }) => (
    <th className="px-3 py-2 text-start font-semibold">{children}</th>
  ),
  td: ({ children }) => (
    <td className="border-t border-separator-border px-3 py-2 align-top">
      {children}
    </td>
  ),
  a: ({ node: _node, children, href, ...props }) => (
    <a
      href={href}
      className="text-accent-600 underline decoration-accent-300 underline-offset-2 transition-colors hover:decoration-accent-600"
      {...props}
    >
      {children}
    </a>
  ),
};

const codeBlockRenderer: Components["pre"] = ({ node, ...props }) => {
  const code = node?.children[0];
  if (code?.type !== "element" || code.tagName !== "code") {
    return (
      <pre
        className="my-3 overflow-x-auto rounded-2xl border border-border-button-default bg-background-primary-default p-3.5 font-mono text-body-2-regular text-text-primary"
        {...props}
      />
    );
  }

  const classes = code.properties.className;
  const language = Array.isArray(classes)
    ? classes.find(
        (value) => typeof value === "string" && value.startsWith("language-"),
      )
    : undefined;
  const content = code.children
    .map((child) => (child.type === "text" ? child.value : ""))
    .join("")
    .replace(/\n$/, "");

  return (
    <FluxCodeBlock
      code={content}
      language={
        typeof language === "string"
          ? language.slice("language-".length)
          : undefined
      }
    />
  );
};

const completedComponents: Components = {
  ...baseComponents,
  pre: codeBlockRenderer,
};

const externalLinkComponents: Components = {
  ...completedComponents,
  a: ({ node: _node, children, href, ...props }) => (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="text-accent-600 underline decoration-accent-300 underline-offset-2 transition-colors hover:decoration-accent-600"
      {...props}
    >
      {children}
    </a>
  ),
};

export interface FluxMarkdownProps {
  content: string;
  className?: string;
  streaming?: boolean;
  externalLinks?: boolean;
}

export function FluxMarkdown({
  content,
  className,
  streaming = false,
  externalLinks = false,
}: FluxMarkdownProps) {
  const components = externalLinks
    ? externalLinkComponents
    : streaming
      ? baseComponents
      : completedComponents;

  return (
    <div className={cx("min-w-0 break-words", className)}>
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
        {content}
      </ReactMarkdown>
    </div>
  );
}
