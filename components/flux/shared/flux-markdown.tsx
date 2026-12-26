"use client";

import * as React from "react";
import { Tick02Icon, Copy01Icon } from "@/components/foundations/icons";
import type { PrismTheme } from "prism-react-renderer";
import ReactMarkdown, { type Components } from "react-markdown";
import type { Root, Element, ElementContent } from "hast";
import remarkGfm from "remark-gfm";

import { Button } from "@/components/base/buttons/button";
import { toast } from "@/components/base/toast/toast";
import { cx } from "@/utils/cx";

const Highlight = React.lazy(() =>
  import("prism-react-renderer").then(({ Highlight }) => ({ default: Highlight })),
);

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
      style: { color: "var(--color-text-accent)" },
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
    <div className="border-border-button-default bg-background-primary-default my-3 min-w-0 overflow-hidden rounded-2xl border">
      <div className="border-separator-border flex min-h-9 items-center justify-between gap-2 border-b px-3.5 py-1.5">
        <span className="text-caption-1-medium text-text-tertiary truncate font-mono">
          {language}
        </span>
        <Button
          type="button"
          variant="ghost"
          size="xs"
          leadingIcon={copied ? Tick02Icon : Copy01Icon}
          aria-label={copied ? "Code copied" : "Copy code"}
          onClick={() => void handleCopy()}
        >
          {copied ? "Copied" : "Copy"}
        </Button>
      </div>
      <div className="overflow-x-auto p-3.5">
        <React.Suspense
          fallback={<pre className="text-body-2-regular font-mono leading-relaxed">{code}</pre>}
        >
          <Highlight theme={codeTheme} code={code} language={language}>
            {({ className, style, tokens, getLineProps, getTokenProps }) => (
              <pre
                className={cx(
                  "text-body-2-regular font-mono leading-relaxed",
                  className,
                )}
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
        </React.Suspense>
      </div>
    </div>
  );
}

// Transform prose nodes only. Leave code samples, links and fenced blocks intact.
function citationLinks() {
  function walk(parent: Element | Root) {
    parent.children = parent.children.flatMap(
      (node): typeof parent.children => {
        if (
          node.type === "element" &&
          !["pre", "code", "a"].includes(node.tagName)
        )
          walk(node);
        if (node.type !== "text") return [node];
        return node.value
          .split(/(\[W?\d+\])/g)
          .map((value, i): ElementContent =>
            i % 2
              ? {
                  type: "element",
                  tagName: "a",
                  properties: { href: "#cite-" + value.slice(1, -1) },
                  children: [{ type: "text", value }],
                }
              : { type: "text", value },
          );
      },
    );
  }
  return walk;
}

const baseComponents: Components = {
  img: () => null,
  h1: ({ children }) => (
    <h1 className="text-title-3-semibold text-text-primary mt-5 mb-2 first:mt-0">
      {children}
    </h1>
  ),
  h2: ({ children }) => (
    <h2 className="text-headline-semibold text-text-primary mt-4 mb-2 first:mt-0">
      {children}
    </h2>
  ),
  h3: ({ children }) => (
    <h3 className="text-body-semibold text-text-primary mt-3.5 mb-1.5 first:mt-0">
      {children}
    </h3>
  ),
  h4: ({ children }) => (
    <h4 className="text-body-medium text-text-primary mt-3 mb-1 first:mt-0">
      {children}
    </h4>
  ),
  p: ({ children }) => (
    <p className="text-body-regular text-text-primary leading-relaxed [&:not(:last-child)]:mb-3">
      {children}
    </p>
  ),
  ul: ({ children }) => (
    <ul className="text-body-regular text-text-primary mb-3 list-disc space-y-1.5 ps-5 leading-relaxed last:mb-0">
      {children}
    </ul>
  ),
  ol: ({ children }) => (
    <ol className="text-body-regular text-text-primary mb-3 list-decimal space-y-1.5 ps-5 leading-relaxed last:mb-0">
      {children}
    </ol>
  ),
  li: ({ children }) => <li className="ps-0.5">{children}</li>,
  blockquote: ({ children }) => (
    <blockquote className="border-accent-500 text-body-regular text-text-secondary my-3 border-s-2 ps-3.5 italic">
      {children}
    </blockquote>
  ),
  hr: () => <hr className="border-separator-border my-4" />,
  strong: ({ children }) => (
    <strong className="text-text-primary font-semibold">{children}</strong>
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
        className="border-separator-border bg-background-primary-default text-text-primary rounded-md border px-1.5 py-0.5 font-mono text-[0.875em]"
        {...props}
      >
        {children}
      </code>
    );
  },
  table: ({ children }) => (
    <div
      role="region"
      aria-label="Markdown table"
      tabIndex={0}
      className="border-border-table bg-background-primary-default focus-visible:ring-border-focus-ring my-3 max-w-full overflow-x-auto rounded-2xl border focus-visible:ring-2 focus-visible:outline-none"
    >
      <table className="text-body-2-regular text-text-primary w-full border-collapse text-start">
        {children}
      </table>
    </div>
  ),
  thead: ({ children }) => (
    <thead className="border-border-table bg-background-secondary-default text-caption-1-semibold text-text-secondary border-b">
      {children}
    </thead>
  ),
  th: ({ children }) => (
    <th className="px-3 py-2 text-start font-semibold">{children}</th>
  ),
  td: ({ children }) => (
    <td className="border-separator-border border-t px-3 py-2 align-top">
      {children}
    </td>
  ),
};

const codeBlockRenderer: Components["pre"] = ({ node, ...props }) => {
  const code = node?.children[0];
  if (code?.type !== "element" || code.tagName !== "code") {
    return (
      <pre
        className="border-border-button-default bg-background-primary-default text-body-2-regular text-text-primary my-3 overflow-x-auto rounded-2xl border p-3.5 font-mono"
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

interface FluxMarkdownProps {
  content: string;
  className?: string;
  streaming?: boolean;
  externalLinks?: boolean;
  renderCitation?: (label: string) => React.ReactNode;
}

export function FluxMarkdown({
  content,
  className,
  streaming = false,
  externalLinks = false,
  renderCitation,
}: FluxMarkdownProps) {
  return (
    <div className={cx("min-w-0 break-words", className)}>
      <ReactMarkdown
        skipHtml
        remarkPlugins={[remarkGfm]}
        rehypePlugins={renderCitation ? [citationLinks] : []}
        components={{
          ...(streaming ? baseComponents : completedComponents),
          a: ({ href, children }) => {
            const label = href?.match(/^#cite-(W?\d+)$/)?.[1];
            if (label && renderCitation)
              return renderCitation(label) ?? children;
            if (!href || !/^(https?:\/\/|mailto:)/i.test(href)) return children;
            return (
              <a
                href={href}
                target={externalLinks ? "_blank" : undefined}
                rel="noopener noreferrer"
                className="text-text-accent decoration-border-accent-subtle hover:decoration-text-accent underline underline-offset-2"
              >
                {children}
              </a>
            );
          },
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
