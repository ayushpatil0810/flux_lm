"use client";

import * as React from "react";
import dynamic from "next/dynamic";
import {
  Task01Icon,
  WorkflowCircle01Icon,
} from "@/components/foundations/icons";

import type { LearningArtifact, LearningArtifactContent } from "@/lib/api";
import {
  SegmentedControl,
  SegmentedControlItem,
} from "@/components/base/segmented-control/segmented-control";
import { Spinner } from "@/components/base/spinner/spinner";
import {
  FlashcardsViewer,
  type Flashcard,
} from "@/components/flux/artifacts/flashcards-viewer";
import {
  QuizViewer,
  type QuizQuestion,
} from "@/components/flux/artifacts/quiz-viewer";
import { FluxMarkdown } from "@/components/flux/shared/flux-markdown";
import { cx } from "@/utils/cx";

const MindmapFlow = dynamic(
  () =>
    import("@/components/flux/artifacts/mindmap-flow").then(
      (mod) => mod.MindmapFlow,
    ),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[340px] w-full items-center justify-center rounded-2xl border border-border-button-default bg-background-primary-default">
        <Spinner size="md" />
      </div>
    ),
  },
);

export function ArtifactViewer({
  artifact,
  isExpanded,
}: {
  artifact: LearningArtifact;
  isExpanded?: boolean;
}) {
  const content = React.useMemo(() => {
    const raw = artifact.content;
    if (!raw) return {};
    if (typeof raw === "string") {
      try {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === "object") return parsed;
      } catch {
        return { markdown: raw, text: raw };
      }
    }
    return raw as LearningArtifactContent;
  }, [artifact.content]);

  switch (artifact.type) {
    case "SUMMARY":
      return (
        <ProseViewer
          text={firstString(
            content.markdown,
            content.summary,
            content.text,
            (content as Record<string, unknown>).content,
          )}
          emptyLabel="This summary has no content."
          isExpanded={isExpanded}
        />
      );
    case "REPORT":
      return <ReportViewer content={content} isExpanded={isExpanded} />;
    case "TAKEAWAYS":
      return <TakeawaysViewer content={content} isExpanded={isExpanded} />;
    case "FLASHCARDS": {
      const cards = normalizeCards(content);
      if (cards.length === 0) {
        return <ViewerFallback label="No flashcards found." />;
      }
      return (
        <FlashcardsViewer
          key={artifact.id}
          cards={cards}
          isExpanded={isExpanded}
        />
      );
    }
    case "QUIZ": {
      const questions = normalizeQuestions(content);
      if (questions.length === 0) {
        return <ViewerFallback label="No questions found." />;
      }
      return (
        <QuizViewer
          key={artifact.id}
          questions={questions}
          artifactId={artifact.id}
          isExpanded={isExpanded}
        />
      );
    }
    case "MINDMAP":
      return <MindmapViewer content={content} isExpanded={isExpanded} />;
    default:
      return <ViewerFallback label="This artifact cannot be displayed." />;
  }
}

function ViewerFallback({ label }: { label: string }) {
  return (
    <div className="rounded-2xl border border-dashed border-border-button-default bg-background-primary-default px-6 py-12 text-center">
      <p className="text-body-2-regular text-text-secondary">{label}</p>
    </div>
  );
}

function asRecord(value: unknown): Record<string, unknown> | null {
  return value !== null && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}

function firstString(...values: unknown[]): string | null {
  for (const value of values) {
    if (typeof value === "string" && value.trim().length > 0) return value;
  }
  return null;
}

function normalizeStringList(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.filter(
    (item): item is string =>
      typeof item === "string" && item.trim().length > 0,
  );
}

function ProseViewer({
  text,
  emptyLabel,
  isExpanded,
}: {
  text: string | null;
  emptyLabel: string;
  isExpanded?: boolean;
}) {
  if (!text) return <ViewerFallback label={emptyLabel} />;
  return (
    <div
      className={cx(
        "mx-auto w-full",
        isExpanded ? "max-w-4xl px-2 py-2 sm:px-6" : "max-w-3xl",
      )}
    >
      <FluxMarkdown content={text} externalLinks />
    </div>
  );
}

interface ReportSection {
  title: string;
  content: string;
}

function normalizeSections(content: LearningArtifactContent): ReportSection[] {
  const raw = (content as Record<string, unknown>).sections;
  if (!Array.isArray(raw)) return [];
  const sections: ReportSection[] = [];
  for (const entry of raw) {
    const record = asRecord(entry);
    if (
      record &&
      typeof record.title === "string" &&
      typeof record.content === "string"
    ) {
      sections.push({ title: record.title, content: record.content });
    }
  }
  return sections;
}

function ReportViewer({
  content,
  isExpanded,
}: {
  content: LearningArtifactContent;
  isExpanded?: boolean;
}) {
  const sections = normalizeSections(content);
  const fullMarkdown = firstString(
    content.markdown,
    content.text,
    (content as Record<string, unknown>).content,
  );

  if (sections.length === 0) {
    return (
      <ProseViewer
        text={fullMarkdown}
        emptyLabel="This report has no content."
        isExpanded={isExpanded}
      />
    );
  }

  return (
    <div
      className={cx(
        "mx-auto flex w-full flex-col gap-6",
        isExpanded ? "max-w-4xl gap-9 px-2 py-2 sm:px-6" : "max-w-3xl",
      )}
    >
      {sections.map((section, index) => (
        <section key={index} className="space-y-3">
          <h2 className="border-b border-separator-border pb-2 text-headline-semibold text-text-primary">
            {section.title}
          </h2>
          <FluxMarkdown content={section.content} externalLinks />
        </section>
      ))}
    </div>
  );
}

function TakeawaysViewer({
  content,
  isExpanded,
}: {
  content: LearningArtifactContent;
  isExpanded?: boolean;
}) {
  const items = normalizeStringList(content.takeaways ?? content.items);
  if (items.length === 0) {
    return <ViewerFallback label="No takeaways found." />;
  }
  return (
    <ol
      className={cx(
        "mx-auto w-full space-y-4",
        isExpanded ? "max-w-3xl space-y-5 px-2 py-2 sm:px-6" : "max-w-2xl",
      )}
    >
      {items.map((item, index) => (
        <li
          key={index}
          className="flex items-start gap-3.5 rounded-2xl bg-background-primary-default p-3.5 shadow-2xs"
        >
          <span
            aria-hidden
            className="mt-0.5 shrink-0 font-mono text-caption-1-semibold text-text-accent"
          >
            {String(index + 1).padStart(2, "0")}
          </span>
          <div className="min-w-0 flex-1">
            <FluxMarkdown content={item} externalLinks />
          </div>
        </li>
      ))}
    </ol>
  );
}

function normalizeCards(content: LearningArtifactContent): Flashcard[] {
  const raw = Array.isArray(content.cards)
    ? content.cards
    : Array.isArray(content.flashcards)
      ? content.flashcards
      : [];
  const cards: Flashcard[] = [];
  for (const entry of raw) {
    const record = asRecord(entry);
    if (!record) continue;
    const front = firstString(record.front, record.question);
    const back = firstString(record.back, record.answer);
    if (front && back) cards.push({ front, back });
  }
  return cards;
}

function normalizeQuestions(content: LearningArtifactContent): QuizQuestion[] {
  const raw = Array.isArray(content.questions)
    ? content.questions
    : Array.isArray(content.quiz)
      ? content.quiz
      : [];
  const questions: QuizQuestion[] = [];
  for (const entry of raw) {
    const record = asRecord(entry);
    if (!record || typeof record.question !== "string") continue;
    const options = Array.isArray(record.options)
      ? record.options.filter(
          (option): option is string => typeof option === "string",
        )
      : [];
    const correctIndex =
      typeof record.correctIndex === "number"
        ? record.correctIndex
        : typeof record.answerIndex === "number"
          ? record.answerIndex
          : null;
    if (
      options.length < 2 ||
      correctIndex === null ||
      correctIndex < 0 ||
      correctIndex >= options.length
    ) {
      continue;
    }
    questions.push({
      question: record.question,
      options,
      correctIndex,
      explanation:
        typeof record.explanation === "string" ? record.explanation : undefined,
    });
  }
  return questions;
}

interface MindmapNodeItem {
  id: string;
  label: string;
}

interface MindmapEdgeItem {
  source: string;
  target: string;
}

interface MindmapTreeNode extends MindmapNodeItem {
  children: MindmapTreeNode[];
}

function normalizeMindmap(content: LearningArtifactContent): {
  nodes: MindmapNodeItem[];
  edges: MindmapEdgeItem[];
} {
  const rawNodes = Array.isArray(content.nodes) ? content.nodes : [];
  const rawEdges = Array.isArray(content.edges) ? content.edges : [];
  const nodes: MindmapNodeItem[] = [];
  const edges: MindmapEdgeItem[] = [];
  for (const entry of rawNodes) {
    const record = asRecord(entry);
    if (
      record &&
      typeof record.id === "string" &&
      typeof record.label === "string"
    ) {
      nodes.push({ id: record.id, label: record.label });
    }
  }
  for (const entry of rawEdges) {
    const record = asRecord(entry);
    if (
      record &&
      typeof record.source === "string" &&
      typeof record.target === "string"
    ) {
      edges.push({ source: record.source, target: record.target });
    }
  }
  return { nodes, edges };
}

function buildTree(
  nodes: MindmapNodeItem[],
  edges: MindmapEdgeItem[],
): MindmapTreeNode[] {
  const byId = new Map<string, MindmapTreeNode>(
    nodes.map((node) => [node.id, { ...node, children: [] }]),
  );
  const hasParent = new Set<string>();
  for (const edge of edges) {
    if (edge.source === edge.target) continue;
    const parent = byId.get(edge.source);
    const child = byId.get(edge.target);
    if (parent && child && !hasParent.has(edge.target)) {
      parent.children.push(child);
      hasParent.add(edge.target);
    }
  }
  const roots: MindmapTreeNode[] = [];
  for (const node of byId.values()) {
    if (!hasParent.has(node.id)) roots.push(node);
  }
  if (roots.length === 0 && byId.size > 0) {
    roots.push(byId.values().next().value as MindmapTreeNode);
  }
  return roots;
}

function MindmapBranch({
  node,
  ancestry,
  isRoot,
  branchIndex = 0,
}: {
  node: MindmapTreeNode;
  ancestry: ReadonlySet<string>;
  isRoot?: boolean;
  branchIndex?: number;
}) {
  const next = new Set(ancestry).add(node.id);
  const children = node.children.filter((child) => !next.has(child.id));

  if (isRoot) {
    return (
      <li className="space-y-4">
        <span className="font-display block text-title-3-semibold text-text-primary">
          {node.label}
        </span>
        {children.length > 0 ? (
          <ul className="grid gap-3 sm:grid-cols-2">
            {children.map((child, idx) => (
              <MindmapBranch
                key={child.id}
                node={child}
                ancestry={next}
                branchIndex={idx % 6}
              />
            ))}
          </ul>
        ) : null}
      </li>
    );
  }

  const isLevel1 = ancestry.size === 1;

  if (isLevel1) {
    return (
      <li
        className={cx(
          `flux-fc-theme-${branchIndex}`,
          "rounded-2xl border border-[var(--fc-border)] bg-[var(--fc-bg)] p-4",
        )}
      >
        <div className="flex items-center gap-2">
          <span
            aria-hidden="true"
            className="size-2 shrink-0 rounded-full bg-[var(--fc-accent)]"
          />
          <span className="text-body-2-semibold text-text-primary">
            {node.label}
          </span>
        </div>
        {children.length > 0 ? (
          <ul className="mt-3 ms-1 space-y-2 border-s-2 border-[var(--fc-accent)]/35 ps-3.5">
            {children.map((child) => (
              <MindmapBranch
                key={child.id}
                node={child}
                ancestry={next}
                branchIndex={branchIndex}
              />
            ))}
          </ul>
        ) : null}
      </li>
    );
  }

  return (
    <li>
      <span className="text-body-2-regular text-text-primary">
        {node.label}
      </span>
      {children.length > 0 ? (
        <ul className="mt-1.5 ms-2 space-y-1.5 border-s border-[var(--fc-accent)]/30 ps-3">
          {children.map((child) => (
            <MindmapBranch
              key={child.id}
              node={child}
              ancestry={next}
              branchIndex={branchIndex}
            />
          ))}
        </ul>
      ) : null}
    </li>
  );
}

function MindmapViewer({
  content,
  isExpanded,
}: {
  content: LearningArtifactContent;
  isExpanded?: boolean;
}) {
  const { nodes, edges } = React.useMemo(
    () => normalizeMindmap(content),
    [content],
  );
  const roots = React.useMemo(() => buildTree(nodes, edges), [nodes, edges]);
  const [viewMode, setViewMode] = React.useState<"flow" | "tree">("flow");

  if (nodes.length === 0 && roots.length === 0) {
    return <ViewerFallback label="This mind map has no content." />;
  }

  return (
    <div
      className={cx(
        "mx-auto flex w-full flex-col gap-4",
        isExpanded ? "h-full max-w-none" : "max-w-5xl",
      )}
    >
      <div className="flex flex-col gap-2 px-1 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-caption-1-medium text-text-secondary">
          {nodes.length} concepts · {edges.length} connections
        </p>

        <SegmentedControl
          aria-label="Mind map view"
          selectedKeys={[viewMode]}
          onSelectionChange={(keys) => {
            const next = [...(keys as Set<string>)][0];
            if (next === "flow" || next === "tree") setViewMode(next);
          }}
        >
          <SegmentedControlItem id="flow" className="gap-1.5">
            <WorkflowCircle01Icon className="size-3.5" aria-hidden />
            <span>Diagram</span>
          </SegmentedControlItem>
          <SegmentedControlItem id="tree" className="gap-1.5">
            <Task01Icon className="size-3.5" aria-hidden />
            <span>Outline</span>
          </SegmentedControlItem>
        </SegmentedControl>
      </div>

      {viewMode === "flow" ? (
        <MindmapFlow
          nodes={nodes}
          edges={edges}
          className={
            isExpanded
              ? "h-[calc(100dvh-210px)] min-h-[540px] md:min-h-[620px]"
              : undefined
          }
        />
      ) : (
        <div className="rounded-2xl bg-background-primary-default p-5 shadow-2xs">
          <ul className="space-y-2">
            {roots.map((node) => (
              <MindmapBranch
                key={node.id}
                node={node}
                ancestry={new Set()}
                isRoot
              />
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
